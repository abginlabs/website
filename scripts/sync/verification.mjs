import { deepStrictEqual } from "node:assert";
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { serialize } from "node:v8";
import Ajv from "ajv";
import { coreRepository, coreRepositoryId } from "../repository-identity.mjs";
import {
  readPinnedVerifierFiles,
  readProductionVerifierPin,
  validateVerifierPin,
} from "./verifier-pin.mjs";

const schemaPath = "docs/website-handoff/handoff-schema.json";
const maxArtifactBytes = 96 * 1024 * 1024;
const digestPattern = /^[a-f0-9]{64}$/;
const verifierModules = "tools/website-handoff";
const receiverRoot = fileURLToPath(new URL("../../", import.meta.url));
const verifiedHandoffs = new WeakMap();

function digest(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function freezeVerified(value) {
  if (!value || typeof value !== "object") return;
  if (Buffer.isBuffer(value)) {
    Object.preventExtensions(value);
    return;
  }
  for (const child of value instanceof Map ? value.values() : Object.values(value)) {
    freezeVerified(child);
  }
  Object.freeze(value);
}

function json(bytes) {
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

async function withPinnedVerifier(repository, pin, work) {
  const files = readPinnedVerifierFiles(repository, pin);
  const parent = join(receiverRoot, ".review");
  mkdirSync(parent, { recursive: true, mode: 0o700 });
  if (!lstatSync(parent).isDirectory())
    throw new Error("The verifier scratch path must be a regular directory.");
  const scratch = mkdtempSync(join(parent, "sync-core-verifier-"));
  try {
    for (const [path, bytes] of files) {
      const target = join(scratch, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, bytes, { flag: "wx" });
    }
    const importVerifier = (name) =>
      import(pathToFileURL(join(scratch, verifierModules, name + ".ts")).href);
    const [approval, artifact, dispatch, packages, retainedPublication] = await Promise.all([
      importVerifier("approval"),
      importVerifier("artifact"),
      importVerifier("dispatch"),
      importVerifier("packages"),
      importVerifier("retained-publication"),
    ]);
    const schema = json(readFileSync(join(scratch, schemaPath)));
    const validate = new Ajv({ allErrors: false, format: "full" }).compile(schema);
    return await work({
      approve: approval.approveBytes,
      artifact,
      dispatch,
      packages,
      retainedPublication,
      validate,
    });
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function readArtifactFile(directory, path) {
  let current = directory;
  const segments = path.split("/");
  if (segments.some((part) => !/^[\w+-][\w+.-]*$/.test(part) || part.endsWith("."))) {
    throw new Error("The handoff contains an invalid evidence path.");
  }
  for (const part of segments.slice(0, -1)) {
    current = join(current, part);
    if (!lstatSync(current).isDirectory())
      throw new Error("The handoff evidence directory is invalid.");
  }
  const file = join(current, segments.at(-1));
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.nlink !== 1 || stat.size > maxArtifactBytes) {
    throw new Error("The handoff evidence must be a bounded regular file.");
  }
  return readFileSync(file);
}

function matchSource(source, payload) {
  if (
    source !== undefined &&
    (!source ||
      typeof source !== "object" ||
      source.repository !== coreRepository ||
      source.repositoryId !== String(coreRepositoryId) ||
      source.runId !== payload.sourceRunId ||
      source.artifactId !== payload.artifactReference.id ||
      !Number.isSafeInteger(source.runAttempt) ||
      source.runAttempt <= 0 ||
      typeof source.workflowRevision !== "string" ||
      !/^[a-f0-9]{40}$/.test(source.workflowRevision))
  ) {
    throw new Error("The handoff dispatch does not match the authenticated source run.");
  }
}

function verifiedReader(directory, manifest) {
  const files = new Map(manifest.files.map((file) => [file.path, file]));
  return (path) => {
    const expected = files.get(path);
    if (!expected) throw new Error("The handoff manifest is missing verified evidence.");
    const bytes = readArtifactFile(directory, path);
    if (bytes.length !== expected.bytes || digest(bytes) !== expected.sha256) {
      throw new Error("The handoff evidence changed after verification.");
    }
    return bytes;
  };
}

async function verify(options, { releaseReader, rehearsalPin } = {}) {
  const { directory, payload: incoming, authorization, candidate, retained, source } = options;
  if (
    !authorization ||
    !Buffer.isBuffer(authorization.approvalBytes) ||
    typeof authorization.approvalSha256 !== "string" ||
    !digestPattern.test(authorization.approvalSha256) ||
    typeof authorization.manifestDigest !== "string" ||
    !digestPattern.test(authorization.manifestDigest)
  ) {
    throw new Error("An independently reviewed approval and manifest digest are required.");
  }
  if (!lstatSync(directory).isDirectory())
    throw new Error("The handoff must be an isolated regular directory.");
  const manifestBytes = readArtifactFile(directory, "website-handoff.json");
  const manifestDigest = digest(manifestBytes);
  if (
    manifestDigest !== authorization.manifestDigest ||
    manifestDigest !== incoming?.manifestDigest
  ) {
    throw new Error("The manifest digest does not match the trusted authorization and dispatch.");
  }
  if (typeof options.coreRepository !== "string" || !options.coreRepository) {
    throw new Error("Supply the local Git repository containing the pinned Core verifier.");
  }
  const pin = rehearsalPin
    ? validateVerifierPin(rehearsalPin, "rehearsal")
    : readProductionVerifierPin();
  const candidatePurpose = rehearsalPin ? "rehearsal" : "official";
  return withPinnedVerifier(options.coreRepository, pin, async (verifier) => {
    const payload = verifier.dispatch.validateDispatchPayload(incoming);
    matchSource(source, payload);
    const manifest = json(manifestBytes);
    if (!verifier.validate(manifest))
      throw new Error("The handoff manifest does not match the reviewed Core schema.");
    const projected = verifier.dispatch.buildDispatchPayload(manifest, manifestDigest, {
      sourceRunId: payload.sourceRunId,
      id: payload.artifactReference.id,
      sha256: payload.artifactReference.sha256,
    });
    deepStrictEqual(
      payload,
      projected,
      "The handoff manifest and dispatch identify different updates.",
    );
    const approval = verifier.approve(
      authorization.approvalId,
      authorization.approvalBytes,
      authorization.approvalSha256,
    );
    if (
      manifest.approval.id !== approval.id ||
      manifest.approval.digest !== approval.digest ||
      manifest.mode !== approval.record.mode
    ) {
      throw new Error("The manifest does not identify the independently approved Core handoff.");
    }
    if (manifest.mode === "release" && !releaseReader) {
      throw new Error(
        "Hosted release synchronization requires a separately approved publication evidence adapter.",
      );
    }
    const result = await verifier.artifact.verifyHandoff(directory, {
      approval,
      candidate,
      retained,
      publicationDigest: authorization.publicationSha256,
      releaseReader,
      ...(rehearsalPin ? { candidatePurpose } : {}),
    });
    if (manifestDigest !== result.manifestDigest)
      throw new Error("The manifest changed during verification.");
    deepStrictEqual(
      manifest,
      result.manifest,
      "The received manifest differs from the independently verified manifest.",
    );
    const read = verifiedReader(directory, manifest);
    const sourceInventory = json(read("source-inventory.json"));
    const proof = json(read("source-tree.json"));
    const packageProofs = json(read("package-hashes.json"));
    const sourceFiles = new Map(
      sourceInventory.files.map(({ path }) => [path, read("source/" + path)]),
    );
    const packageInputs =
      manifest.mode === "release"
        ? new Map(
            manifest.packageArtifactReference.packages.map(({ name, path }) => [name, read(path)]),
          )
        : manifest.releaseStatus === "candidate"
          ? verifier.packages.readCandidateArchives(candidate, approval.record, candidatePurpose)
          : verifier.retainedPublication.readRetainedPublication(
              retained,
              approval.record,
              authorization.publicationSha256,
            ).archives;
    const verified = {
      manifest,
      manifestDigest,
      approval: approval.record,
      directory,
      sourceInventory,
      sourceFiles,
      proof,
      packageProofs,
      packageInputs,
      coreVerifierRevision: pin.revision,
      source: source && { ...source },
      synthetic: Boolean(releaseReader || rehearsalPin),
    };
    freezeVerified(verified);
    verifiedHandoffs.set(verified, digest(serialize(verified)));
    return verified;
  });
}

export function verifyIncomingHandoff(options) {
  return verify(options);
}

export function verifyRehearsalHandoff(options, pin) {
  if (process.env.GITHUB_ACTIONS || options.source !== undefined || !pin) {
    throw new Error("An offline handoff rehearsal requires an explicit rehearsal verifier pin.");
  }
  return verify(options, { rehearsalPin: pin });
}

export function assertVerifiedHandoff(result) {
  const expected = verifiedHandoffs.get(result);
  if (!expected || digest(serialize(result)) !== expected) {
    throw new Error("The Website proposal requires unchanged evidence from handoff verification.");
  }
  return result;
}

// The receiver CLI never calls this entry point. Its results cannot be sent by a delivery adapter.
export function verifySyntheticReleaseFixture(options, releaseReader, pin) {
  if (options.payload?.mode !== "release" || options.source !== undefined || !releaseReader) {
    throw new Error(
      "A synthetic release rehearsal requires a release payload and injected offline evidence.",
    );
  }
  if (!pin || process.env.GITHUB_ACTIONS) {
    throw new Error("An offline release fixture requires an explicit rehearsal verifier pin.");
  }
  return verify(options, { releaseReader, rehearsalPin: pin });
}
