import { deepStrictEqual } from "node:assert/strict";
import { lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { crc32 } from "node:zlib";
import { websiteRepository, websiteRepositoryId } from "../repository-identity.mjs";
import {
  boundedRequest,
  discardResponse,
  githubApi,
  githubHeaders,
  readGitHubJson,
} from "./github-rest.mjs";
import { readProtectedRecord } from "./hosted-inputs.mjs";
import { readPrivateArtifact, validateArtifactReference } from "./private-artifacts.mjs";
import { reconstructProposal, requireSync, sha256 } from "./proposal.mjs";
import { readZipDirectory, readZipEntry } from "./zip.mjs";

const workflowId = 438123875;
const workflow = ".github/workflows/website-sync.yml";
const oid = /^[a-f0-9]{40}$/;
const digest = /^[a-f0-9]{64}$/;
const maxPatch = 60 * 1024 * 1024;
const maxMetadata = 1024 * 1024;
const maxArchive = 64 * 1024 * 1024;
const authorized = new WeakMap();
const json = (value) => Buffer.from(JSON.stringify(value, null, 2) + "\n");

function readRegular(directory, file, maximum) {
  const path = join(directory, file);
  const stat = lstatSync(path);
  requireSync(
    stat.isFile() && stat.nlink === 1 && stat.size <= maximum,
    "The proposal input is not a bounded regular file.",
  );
  return readFileSync(path);
}

// Store fixed filenames and metadata so retrying the same preparation gives the same archive.
function writeZip(entries) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const [file, bytes] of entries) {
    const name = Buffer.from(file);
    const checksum = crc32(bytes);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(33, 12);
    header.writeUInt32LE(checksum, 14);
    header.writeUInt32LE(bytes.length, 18);
    header.writeUInt32LE(bytes.length, 22);
    header.writeUInt16LE(name.length, 26);
    local.push(header, name, bytes);

    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0);
    record.writeUInt16LE(0x0314, 4);
    header.copy(record, 6, 4, 28);
    record.writeUInt32LE(0x81a40000, 38);
    record.writeUInt32LE(offset, 42);
    central.push(record, name);
    offset += header.length + name.length + bytes.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(
    central.reduce((size, bytes) => size + bytes.length, 0),
    12,
  );
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...central, end]);
}

function prepareRecord(proposal, record) {
  const { runId, runAttempt, workflowRevision } = record ?? {};
  requireSync(
    typeof runId === "string" &&
      /^[1-9][0-9]{0,19}$/.test(runId) &&
      Number.isSafeInteger(runAttempt) &&
      runAttempt > 0 &&
      typeof workflowRevision === "string" &&
      oid.test(workflowRevision) &&
      workflowRevision === proposal.base,
    "The Website proposal must identify its exact preparation workflow and base.",
  );
  return {
    schemaVersion: 1,
    sourceRepository: websiteRepository,
    sourceRepositoryId: websiteRepositoryId,
    workflowId,
    runId,
    runAttempt,
    workflowRevision,
    contextId: proposal.context,
    proposalDigest: proposal.proposalDigest,
    manifestDigest: proposal.manifestDigest,
  };
}

export function archivePreparedProposal(root, directory, scope) {
  const proposal = JSON.parse(readRegular(directory, "proposal.json", maxMetadata));
  const patch = readRegular(directory, "changes.patch", maxPatch);
  reconstructProposal(root, proposal, patch);
  requireSync(
    !proposal.synthetic,
    "A rehearsal or release proposal cannot be retained for hosted delivery.",
  );
  const preparation = prepareRecord(proposal, scope);
  return {
    bytes: writeZip([
      ["proposal.json", json(proposal)],
      ["changes.patch", patch],
      ["preparation.json", json(preparation)],
    ]),
    preparation,
  };
}

export function validateDeliveryApproval(record) {
  const { schemaVersion, proposalDigest, artifactReference, workflowRevision, ...other } =
    record ?? {};
  requireSync(
    schemaVersion === 1 &&
      Object.keys(other).length === 0 &&
      typeof proposalDigest === "string" &&
      digest.test(proposalDigest) &&
      typeof workflowRevision === "string" &&
      oid.test(workflowRevision),
    "The protected Website delivery record has an invalid format.",
  );
  const reference = validateArtifactReference(artifactReference);
  requireSync(reference.kind === "proposal", "The protected artifact is not a Website proposal.");
  return { schemaVersion, proposalDigest, artifactReference: reference, workflowRevision };
}

export function inspectProposalArchive(root, bytes, reference) {
  const artifact = validateArtifactReference(reference);
  requireSync(
    artifact.kind === "proposal" &&
      bytes.length <= maxArchive &&
      bytes.length === artifact.bytes &&
      sha256(bytes) === artifact.sha256,
    "The private proposal archive differs from its referenced size or digest.",
  );
  const entries = readZipDirectory(bytes, maxArchive);
  const paths = ["proposal.json", "changes.patch", "preparation.json"];
  requireSync(
    entries.size === paths.length && paths.every((name) => entries.has(name)),
    "The private proposal archive has unexpected files.",
  );
  for (const path of paths) {
    requireSync(
      entries.get(path).size <= (path === "changes.patch" ? maxPatch : maxMetadata),
      "The private proposal entry exceeds its limit.",
    );
  }
  const proposal = JSON.parse(readZipEntry(entries.get("proposal.json")));
  const patch = Buffer.from(readZipEntry(entries.get("changes.patch")));
  const preparation = JSON.parse(readZipEntry(entries.get("preparation.json")));
  deepStrictEqual(
    preparation,
    prepareRecord(proposal, preparation),
    "The proposal preparation metadata differs.",
  );
  requireSync(
    !proposal.synthetic &&
      artifact.contextId === preparation.contextId &&
      artifact.runId === preparation.runId &&
      artifact.runAttempt === preparation.runAttempt,
    "The proposal archive cannot authorize this Website delivery.",
  );
  return { proposal: reconstructProposal(root, proposal, patch), preparation };
}

async function verifyPreparation(preparation, token, fetcher) {
  const { runId, runAttempt, workflowRevision } = preparation;
  const url = `${githubApi}/repos/${websiteRepository}/actions/runs/${runId}/attempts/${runAttempt}`;
  const response = await boundedRequest(fetcher, url, {
    method: "GET",
    headers: token
      ? githubHeaders(token)
      : {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2026-03-10",
        },
  });
  if (response?.status !== 200) {
    await discardResponse(response);
    throw new Error("The Website preparation attempt is unavailable.");
  }
  const run = await readGitHubJson(response);
  const ofWebsite = (repo) =>
    repo?.id === websiteRepositoryId &&
    repo.full_name === websiteRepository &&
    repo.private === false;
  requireSync(
    Number.isSafeInteger(run.id) &&
      String(run.id) === runId &&
      run.run_attempt === runAttempt &&
      run.workflow_id === workflowId &&
      [workflow, workflow + "@main", workflow + "@refs/heads/main"].includes(run.path) &&
      ofWebsite(run.repository) &&
      ofWebsite(run.head_repository) &&
      run.head_sha === workflowRevision &&
      run.head_branch === "main" &&
      ["repository_dispatch", "workflow_dispatch"].includes(run.event) &&
      run.status === "completed" &&
      run.conclusion === "success",
    "The Website proposal does not identify a successful reviewed preparation attempt.",
  );
}

export async function inspectPrivateProposal({
  root,
  reference,
  artifactToken,
  websiteReadToken,
  fetcher = globalThis.fetch,
}) {
  const bytes = await readPrivateArtifact({ reference, token: artifactToken, fetcher });
  const { proposal, preparation } = inspectProposalArchive(root, bytes, reference);
  await verifyPreparation(preparation, websiteReadToken, fetcher);
  return { proposal, preparation };
}

export async function authorizePrivateProposal({
  root,
  approvalBytes,
  approvalSha256,
  artifactToken,
  websiteReadToken,
  fetcher,
}) {
  const approval = validateDeliveryApproval(readProtectedRecord(approvalBytes, approvalSha256));
  const { proposal, preparation } = await inspectPrivateProposal({
    root,
    reference: approval.artifactReference,
    artifactToken,
    websiteReadToken,
    fetcher,
  });
  requireSync(
    proposal.proposalDigest === approval.proposalDigest &&
      preparation.workflowRevision === approval.workflowRevision,
    "The verified Website proposal differs from its independent delivery approval.",
  );
  authorized.set(proposal, proposal.proposalDigest);
  return proposal;
}

export function isAuthorizedPrivateProposal(proposal) {
  return authorized.has(proposal) && authorized.get(proposal) === proposal.proposalDigest;
}
