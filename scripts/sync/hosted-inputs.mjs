import { deepStrictEqual } from "node:assert/strict";
import { lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readFrameworkLock } from "../framework.mjs";
import { mintInstallationToken } from "./github-app-auth.mjs";
import { readPrivateArtifact, validateArtifactReference } from "./private-artifacts.mjs";
import { validatePrivateDispatchPayload, verifyPrivateHandoffRun } from "./private-dispatch.mjs";
import { requireSync, sha256 } from "./proposal.mjs";

const digest = /^[a-f0-9]{64}$/;

export function readProtectedRecord(bytes, expected) {
  requireSync(
    Buffer.isBuffer(bytes) &&
      bytes.length <= 64 * 1024 &&
      typeof expected === "string" &&
      digest.test(expected) &&
      sha256(bytes) === expected,
    "The protected input bytes differ from the independently configured SHA-256.",
  );
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

export function validatePrivateTrust(record) {
  const { schemaVersion, payload, publicationSha256, ...other } = record ?? {};
  requireSync(
    schemaVersion === 2 &&
      Object.keys(other).length === 0 &&
      (publicationSha256 === undefined ||
        (typeof publicationSha256 === "string" && digest.test(publicationSha256))),
    "The protected private handoff record has an invalid format.",
  );
  return {
    schemaVersion,
    payload: validatePrivateDispatchPayload(payload),
    ...(publicationSha256 !== undefined && { publicationSha256 }),
  };
}

export function projectPrivateHandoff(payload) {
  return {
    schemaVersion: 1,
    handoffId: payload.handoffId,
    mode: payload.mode,
    sourceRepository: payload.provenance.sourceRepository,
    sourceRunId: payload.provenance.sourceRunId,
    manifestDigest: payload.manifestDigest,
    artifactReference: {
      id: String(payload.artifactReference.assetId),
      sha256: payload.artifactReference.sha256,
    },
    frameworkVersion: payload.frameworkVersion,
    packageRevision: payload.packageRevision,
    documentationRevision: payload.documentationRevision,
  };
}

export async function receivePrivateHandoff({
  input,
  trust,
  approvalBytes,
  coreToken,
  artifactToken,
  fetcher = globalThis.fetch,
}) {
  const payload = validatePrivateDispatchPayload(input);
  const authorized = validatePrivateTrust(trust);
  deepStrictEqual(
    payload,
    authorized.payload,
    "The dispatch differs from the protected private handoff record.",
  );
  requireSync(
    payload.mode === "documentation" &&
      Buffer.isBuffer(approvalBytes) &&
      approvalBytes.length <= 64 * 1024 &&
      sha256(approvalBytes) === payload.provenance.approvalSha256,
    "The protected Core documentation approval differs from the dispatch.",
  );
  const approval = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(approvalBytes));
  requireSync(
    approval.mode === "documentation" &&
      approval.sourceRepository === "abginlabs/abgin" &&
      approval.targetRepository === "abginlabs/website" &&
      approval.intendedVersionContext === payload.artifactReference.contextId &&
      approval.approvalReference &&
      (approval.releaseStatus === "candidate"
        ? !authorized.publicationSha256
        : ["stable", "prerelease"].includes(approval.releaseStatus) &&
          Boolean(authorized.publicationSha256) &&
          approval.originalPublication?.sha256 === authorized.publicationSha256),
    "The approved documentation context or retained publication differs from the private handoff.",
  );
  const observed = await verifyPrivateHandoffRun(payload.artifactReference, coreToken, fetcher);
  deepStrictEqual(
    {
      ...observed,
      approvalId: payload.provenance.approvalId,
      approvalSha256: payload.provenance.approvalSha256,
    },
    payload.provenance,
    "The completed Core workflow differs from the protected record.",
  );
  return {
    bytes: await readPrivateArtifact({
      token: artifactToken,
      reference: payload.artifactReference,
      fetcher,
    }),
    source: {
      repository: observed.sourceRepository,
      repositoryId: String(observed.sourceRepositoryId),
      runId: observed.sourceRunId,
      runAttempt: observed.sourceRunAttempt,
      workflowRevision: observed.workflowRevision,
      artifactId: String(payload.artifactReference.assetId),
    },
  };
}

export async function downloadCandidate({ root, reference, token, fetcher }) {
  const lock = readFrameworkLock(join(root, "framework.lock.json"));
  const artifact = validateArtifactReference(reference);
  requireSync(
    lock.candidatePurpose === "official" &&
      artifact.kind === "candidate" &&
      artifact.contextId === "candidate" &&
      artifact.sha256 === lock.handoffArchive.sha256,
    "Use the independently accepted official candidate storage reference.",
  );
  return readPrivateArtifact({ token, reference: artifact, fetcher });
}

export async function downloadRetained({ root, references, token, fetcher }) {
  const { versions } = JSON.parse(readFileSync(join(root, "documentation-versions.json"), "utf8"));
  const retained = new Map();
  for (const context of versions) {
    if (!context.release) continue;
    requireSync(
      /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(context.id) &&
        (context.root === "." || context.root === "documentation-contexts/" + context.id),
      "The retained documentation context root is invalid.",
    );
    const lock = readFrameworkLock(join(root, context.root, "framework.lock.json"), [
      "stable",
      "prerelease",
    ]);
    const expected = lock.retainedPublication?.artifactSha256;
    if (!expected) continue;
    const artifact = validateArtifactReference(references?.[expected]);
    requireSync(
      artifact.kind === "retained-publication" &&
        artifact.contextId === context.id &&
        artifact.sha256 === expected &&
        artifact.sha256 === lock.handoffArchive.sha256,
      "The private retained publication reference differs from its verified context lock.",
    );
    requireSync(
      !retained.has(expected),
      "A retained publication has conflicting context references.",
    );
    retained.set(expected, await readPrivateArtifact({ token, reference: artifact, fetcher }));
  }
  return retained;
}

export function readStagedRetained(root, directory) {
  const { versions } = JSON.parse(readFileSync(join(root, "documentation-versions.json"), "utf8"));
  const bundles = new Map();
  for (const { id, root: contextRoot, release } of versions) {
    if (!release) continue;
    requireSync(
      /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) &&
        (contextRoot === "." || contextRoot === "documentation-contexts/" + id),
      "The retained documentation context root is invalid.",
    );
    const lock = readFrameworkLock(join(root, contextRoot, "framework.lock.json"), [
      "stable",
      "prerelease",
    ]);
    const expected = lock.retainedPublication?.artifactSha256;
    if (!expected) continue;
    requireSync(
      typeof expected === "string" && digest.test(expected),
      "The retained publication digest is invalid.",
    );
    const path = join(directory, expected + ".zip");
    const stat = lstatSync(path);
    requireSync(
      stat.isFile() && stat.size <= 256 * 1024 * 1024,
      "The staged retained archive is not a bounded regular file.",
    );
    const bytes = readFileSync(path);
    requireSync(
      sha256(bytes) === expected,
      "The staged retained archive digest differs from its lock.",
    );
    bundles.set(id, bytes);
  }
  return bundles;
}

export function readAppToken(purpose, env = process.env, fetcher) {
  return mintInstallationToken({
    purpose,
    privateKey: env.ABGIN_ARTIFACT_READER_PRIVATE_KEY,
    fetcher,
  });
}
