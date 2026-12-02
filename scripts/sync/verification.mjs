import { deepStrictEqual } from "node:assert";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { serialize } from "node:v8";
import Ajv from "ajv";

export const coreVerifierRevision = "0f463a9464c7c1343d0f7a6ad4c251dd78904851";
const coreRepositoryUrl = /^https:\/\/github\.com\/mrezdev\/abgin(?:\.git)?$/;
const coreRepository = "mrezdev/abgin";
const schemaPath = "docs/website-handoff/handoff-schema.json";
const maxArtifactBytes = 96 * 1024 * 1024;
const digestPattern = /^[a-f0-9]{64}$/;
const verifierModules = "tools/website-handoff";
const receiverRoot = fileURLToPath(new URL("../../", import.meta.url));
const verifiedHandoffs = new WeakMap();

// Each digest covers the exact committed bytes. The local Core worktree and the handoff supply no executable input.
const verifierFiles = {
  [schemaPath]: "d776d9283638277783b7c72f2148a172fba55eac1ae1fd57e2914641899a9487",
  "tools/documentation-inventory.ts":
    "a0ad65319d16b7788ea91f59edd66fed79fd3961cef586b25ddb9ce2f8ba761a",
  "tools/package-tarball.ts": "3ec2e98d89a1de25c8dbbb549bd65f294472c7cab316738e482e673751be4bc5",
  "tools/website-handoff/approval.ts":
    "2909aec5000aac9c8d317a25255427d17505a100c62073e2310c7a4f39313ca7",
  "tools/website-handoff/artifact.ts":
    "e406f8d10fe9a67214e4de30b735e25832fcacadbae1a4614823617b73d0ab29",
  "tools/website-handoff/contract.ts":
    "b1fd501e8bbf4ad206e1995ff66974258b602e3042a14e3cabb2c34e1e1b797d",
  "tools/website-handoff/dispatch.ts":
    "c01285f6f58be8e0ad3938d7cd56886d95cc7946776262ab5c406c35256b6e9d",
  "tools/website-handoff/maintenance-scope.ts":
    "78d7e75cbdaf1106713234b21385d7317074c47a1e3c991921c2a3954ee69928",
  "tools/website-handoff/packages.ts":
    "b51c71d63c3992cba9f292af156f0863b414e73192162a1f11e62d179ad5a9ba",
  "tools/website-handoff/release.ts":
    "205460748d19353cd5ba181f31b3c0317cf3cde58219addaf81fc2f90ceb00c8",
  "tools/website-handoff/retained-publication.ts":
    "36097f629d2fae291a00fce279627fead8afc8141fa60ee0a1d79d79a970eb1c",
  "tools/website-handoff/source.ts":
    "a9a44ab74f7569b4996cd28fce09e0bedcd6ca2903c649afc589d9ef992917b6",
  "tools/website-handoff/source-compatibility.ts":
    "8f7d85ecbad7004b45967481b3566a6d73c5fcb3b5bc9232666085b3cec957e5",
  "tools/website-handoff/source-proof.ts":
    "fc0a177fcdced8bec7cefcda234f8740427ea2323447c2eab83ff1bb81ae0f5e",
};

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

function pinnedGitReader(repository) {
  const systemNames =
    /^(?:PATH|PATHEXT|SYSTEMROOT|WINDIR|TMP|TEMP|TMPDIR|LANG|LC_ALL|HOME|USERPROFILE)$/i;
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => systemNames.test(name)),
  );
  env.GIT_NO_LAZY_FETCH = "1";
  env.GIT_TERMINAL_PROMPT = "0";
  return (args) => {
    try {
      return execFileSync(
        "git",
        ["--no-optional-locks", "--no-replace-objects", "-C", repository, ...args],
        {
          env,
          windowsHide: true,
          timeout: 15_000,
          maxBuffer: 1024 * 1024,
          stdio: ["ignore", "pipe", "ignore"],
        },
      );
    } catch {
      throw new Error(
        "Cannot read the reviewed Core verifier revision from the supplied Git repository.",
      );
    }
  };
}

async function withPinnedVerifier(repository, work) {
  const git = pinnedGitReader(resolve(repository));
  if (
    !coreRepositoryUrl.test(
      git(["config", "--local", "--get", "remote.origin.url"]).toString("utf8").trim(),
    )
  ) {
    throw new Error("The Core verifier repository has an unexpected origin.");
  }
  const commit = git(["cat-file", "commit", coreVerifierRevision]);
  const commitId = createHash("sha1")
    .update(`commit ${commit.length}\0`)
    .update(commit)
    .digest("hex");
  if (commitId !== coreVerifierRevision)
    throw new Error("The Core verifier commit identity is invalid.");
  const files = Object.entries(verifierFiles).map(([path, expected]) => {
    const bytes = git(["cat-file", "blob", `${coreVerifierRevision}:${path}`]);
    if (digest(bytes) !== expected)
      throw new Error(`The reviewed Core verifier input changed at ${path}.`);
    return [path, bytes];
  });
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

async function verify(options, releaseReader) {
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
  return withPinnedVerifier(options.coreRepository, async (verifier) => {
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
          ? verifier.packages.readCandidateArchives(candidate, approval.record)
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
      coreVerifierRevision,
      source: source && { ...source },
      synthetic: Boolean(releaseReader),
    };
    freezeVerified(verified);
    verifiedHandoffs.set(verified, digest(serialize(verified)));
    return verified;
  });
}

export function verifyIncomingHandoff(options) {
  return verify(options);
}

export function assertVerifiedHandoff(result) {
  const expected = verifiedHandoffs.get(result);
  if (!expected || digest(serialize(result)) !== expected) {
    throw new Error("The Website proposal requires unchanged evidence from handoff verification.");
  }
  return result;
}

// The receiver CLI never calls this entry point. Its results cannot be sent by a delivery adapter.
export function verifySyntheticReleaseFixture(options, releaseReader) {
  if (options.payload?.mode !== "release" || options.source !== undefined || !releaseReader) {
    throw new Error(
      "A synthetic release rehearsal requires a release payload and injected offline evidence.",
    );
  }
  return verify(options, releaseReader);
}
