import { createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { coreRepository, coreRepositoryId } from "../repository-identity.mjs";

export { coreRepository, websiteRepository } from "../repository-identity.mjs";
export const handoffEvent = "abgin-website-handoff";
export const coreWorkflowPath = ".github/workflows/website-handoff.yml";
export const handoffDownloadLimit = 100 * 1024 * 1024;
export const retainedDownloadLimit = 256 * 1024 * 1024;

const api = `https://api.github.com/repos/${coreRepository}/actions`;
const githubId = /^[1-9][0-9]{0,19}$/;
const sha256 = /^[a-f0-9]{64}$/;
const gitCommit = /^[a-f0-9]{40}$/;
const approvalId = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const version =
  /^(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const payloadFields = [
  "schemaVersion",
  "handoffId",
  "mode",
  "sourceRepository",
  "sourceRunId",
  "manifestDigest",
  "artifactReference",
  "frameworkVersion",
  "packageRevision",
  "documentationRevision",
];
const trustFields = [
  "repositoryId",
  "workflowId",
  "workflowRevision",
  "runId",
  "runAttempt",
  "artifactId",
  "artifactSha256",
  "manifestDigest",
  "approvalId",
  "approvalSha256",
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function object(value, label) {
  assert(
    typeof value === "object" && value !== null && !Array.isArray(value),
    `${label} must be a JSON object.`,
  );
  return value;
}

function record(value, fields, label) {
  const entry = object(value, label);
  assert(
    Object.keys(entry).length === fields.length &&
      fields.every((field) => Object.hasOwn(entry, field)),
    `${label} has missing or unexpected fields.`,
  );
  return entry;
}

function identifier(value, pattern, label, maxLength = 80) {
  assert(
    typeof value === "string" &&
      value.length <= maxLength &&
      pattern.test(value) &&
      value.trim() === value,
    `${label} is invalid.`,
  );
  return value;
}

// Keep this projection compatible with Core's v1 dispatch envelope.
export function validateDispatchPayload(value) {
  const payload = record(value, payloadFields, "Dispatch payload");
  assert(payload.schemaVersion === 1, "Unsupported dispatch schema version.");
  assert(
    payload.mode === "documentation" || payload.mode === "release",
    "Unsupported handoff mode.",
  );
  assert(
    payload.sourceRepository === coreRepository,
    "The dispatch must originate from the Abgin Core repository.",
  );
  const artifact = record(payload.artifactReference, ["id", "sha256"], "Artifact reference");
  const frameworkVersion = identifier(payload.frameworkVersion, version, "Framework version");
  if (frameworkVersion.includes("-")) {
    const prerelease = frameworkVersion.slice(frameworkVersion.indexOf("-") + 1);
    assert(
      !prerelease.split(".").some((part) => /^0[0-9]+$/.test(part)),
      "Framework version is invalid.",
    );
  }
  return {
    schemaVersion: 1,
    handoffId: identifier(payload.handoffId, sha256, "Handoff ID"),
    mode: payload.mode,
    sourceRepository: coreRepository,
    sourceRunId: identifier(payload.sourceRunId, githubId, "Source run ID"),
    manifestDigest: identifier(payload.manifestDigest, sha256, "Manifest digest"),
    artifactReference: {
      id: identifier(artifact.id, githubId, "Artifact ID"),
      sha256: identifier(artifact.sha256, sha256, "Artifact digest"),
    },
    frameworkVersion,
    packageRevision: identifier(payload.packageRevision, gitCommit, "Package revision"),
    documentationRevision: identifier(
      payload.documentationRevision,
      gitCommit,
      "Documentation revision",
    ),
  };
}

// The caller authenticates these protected record bytes before parsing them.
export function validateHostedTrust(value) {
  const hasPublication = Object.hasOwn(object(value, "Hosted trust record"), "publicationSha256");
  const trust = record(
    value,
    hasPublication ? [...trustFields, "publicationSha256"] : trustFields,
    "Hosted trust record",
  );
  assert(
    Number.isSafeInteger(trust.runAttempt) && trust.runAttempt > 0,
    "Trusted run attempt is invalid.",
  );
  assert(trust.repositoryId === String(coreRepositoryId), "Trusted Core repository ID differs.");
  return {
    repositoryId: identifier(trust.repositoryId, githubId, "Trusted repository ID"),
    workflowId: identifier(trust.workflowId, githubId, "Trusted workflow ID"),
    workflowRevision: identifier(trust.workflowRevision, gitCommit, "Trusted workflow revision"),
    runId: identifier(trust.runId, githubId, "Trusted run ID"),
    runAttempt: trust.runAttempt,
    artifactId: identifier(trust.artifactId, githubId, "Trusted artifact ID"),
    artifactSha256: identifier(trust.artifactSha256, sha256, "Trusted artifact digest"),
    manifestDigest: identifier(trust.manifestDigest, sha256, "Trusted manifest digest"),
    approvalId: identifier(trust.approvalId, approvalId, "Trusted approval ID", 96),
    approvalSha256: identifier(trust.approvalSha256, sha256, "Trusted approval digest"),
    ...(hasPublication
      ? {
          publicationSha256: identifier(
            trust.publicationSha256,
            sha256,
            "Trusted publication digest",
          ),
        }
      : {}),
  };
}

class InterruptedResponse extends Error {}

async function cancelBody(body) {
  if (body && !body.locked) await body.cancel().catch(() => undefined);
}

async function readBytes(response, limit, exactSize) {
  const length = response.headers.get("content-length");
  const encoding = response.headers.get("content-encoding");
  if (length !== null) {
    assert(
      /^(?:0|[1-9][0-9]*)$/.test(length) && Number(length) <= limit,
      "Artifact response exceeds the size limit.",
    );
  }
  assert(
    !exactSize || !encoding || encoding === "identity",
    "The archive response uses unexpected transfer encoding.",
  );
  assert(response.body, "The response body is missing.");
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const read = await reader.read().catch(() => {
        throw new InterruptedResponse("The response body was interrupted.");
      });
      if (read.done) break;
      total += read.value.byteLength;
      assert(total <= limit, "Artifact response exceeds the size limit.");
      chunks.push(Buffer.from(read.value));
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
  if (
    (exactSize !== undefined && total !== exactSize) ||
    (length !== null && (!encoding || encoding === "identity") && total !== Number(length))
  ) {
    throw new InterruptedResponse("The response length differs from the expected size.");
  }
  return Buffer.concat(chunks, total);
}

const totalAttempts = 3;
const maxRetryWait = 2_000;

function retryDelay(response, attempt) {
  const status = response.status;
  const retryAfter = response.headers.get("retry-after");
  const remaining = response.headers.get("x-ratelimit-remaining");
  const rateLimited =
    status === 429 || (status === 403 && (retryAfter !== null || remaining === "0"));
  if (!rateLimited && status !== 408 && status < 500) return null;
  if (retryAfter !== null) {
    return /^\d+$/.test(retryAfter)
      ? Number(retryAfter) * 1_000
      : Date.parse(retryAfter) - Date.now();
  }
  if (rateLimited) {
    const reset = response.headers.get("x-ratelimit-reset");
    const deadline = reset && /^\d+$/.test(reset) ? Number(reset) * 1_000 : Number.NaN;
    return deadline - Date.now();
  }
  return 200 * 2 ** attempt;
}

async function get(url, label, consume, { fetcher, headers, timeout = 15_000 }) {
  for (let attempt = 0; attempt < totalAttempts; attempt++) {
    let response;
    try {
      response = await fetcher(url, {
        method: "GET",
        headers: { "Accept-Encoding": "identity", ...headers },
        redirect: "manual",
        credentials: "omit",
        signal: AbortSignal.timeout(timeout),
      });
    } catch {
      if (attempt + 1 === totalAttempts) throw new Error(`${label} could not be reached.`);
      await sleep(200 * 2 ** attempt);
      continue;
    }
    try {
      const delay = retryDelay(response, attempt);
      if (
        delay !== null &&
        attempt + 1 < totalAttempts &&
        Number.isFinite(delay) &&
        delay <= maxRetryWait
      ) {
        await cancelBody(response.body);
        await sleep(Math.max(0, delay));
        continue;
      }
      return await consume(response);
    } catch (error) {
      if (!(error instanceof InterruptedResponse)) throw error;
      if (attempt + 1 === totalAttempts)
        throw new Error(`${label} could not be downloaded completely.`, { cause: error });
      await sleep(200 * 2 ** attempt);
    } finally {
      await cancelBody(response.body);
    }
  }
  throw new Error(`${label} could not be retrieved.`);
}

function successful(response, label) {
  assert(response.status === 200, `${label} request failed with HTTP ${response.status}.`);
}

async function json(response, label) {
  successful(response, label);
  const bytes = await readBytes(response, 1024 * 1024);
  try {
    return object(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)), label);
  } catch {
    throw new Error(`${label} response is invalid JSON.`);
  }
}

function sameId(value, expected) {
  return Number.isSafeInteger(value) && value > 0 && String(value) === expected;
}

function sameRepository(repository, expected) {
  return (
    repository?.full_name === coreRepository &&
    sameId(repository.id, expected) &&
    repository.private === true
  );
}

function verifyRun(run, trust) {
  assert(
    sameRepository(run.repository, trust.repositoryId) &&
      sameRepository(run.head_repository, trust.repositoryId),
    "Core run repository identity differs from the protected record.",
  );
  assert(
    sameId(run.id, trust.runId) && run.run_attempt === trust.runAttempt,
    "Core run or attempt differs from the protected record.",
  );
  assert(
    sameId(run.workflow_id, trust.workflowId) &&
      [
        coreWorkflowPath,
        coreWorkflowPath + "@main",
        coreWorkflowPath + "@refs/heads/main",
      ].includes(run.path) &&
      run.name === "Prepare Website handoff" &&
      run.head_sha === trust.workflowRevision &&
      run.event === "workflow_dispatch" &&
      run.head_branch === "main",
    "Core workflow identity, revision or event is unauthorized.",
  );
  assert(
    run.status === "completed" && run.conclusion === "success",
    "Core workflow attempt did not finish successfully.",
  );
}

function verifyArtifact(artifact, trust, name, now) {
  assert(artifact && typeof artifact === "object", "Core artifact metadata is missing.");
  const run = artifact.workflow_run;
  assert(
    sameId(artifact.id, trust.artifactId) &&
      artifact.name === name &&
      sameId(run?.id, trust.runId) &&
      sameId(run?.repository_id, trust.repositoryId) &&
      sameId(run?.head_repository_id, trust.repositoryId) &&
      run.head_branch === "main" &&
      run.head_sha === trust.workflowRevision,
    "Core artifact does not belong to the approved run and attempt.",
  );
  const expiry =
    typeof artifact.expires_at === "string" ? Date.parse(artifact.expires_at) : Number.NaN;
  assert(
    artifact.expired === false && Number.isFinite(expiry) && expiry > now,
    "The Core artifact is expired or unavailable.",
  );
  assert(
    artifact.digest === "sha256:" + trust.artifactSha256,
    "Core artifact digest differs from the protected record.",
  );
  assert(
    Number.isSafeInteger(artifact.size_in_bytes) &&
      artifact.size_in_bytes > 0 &&
      artifact.size_in_bytes <= handoffDownloadLimit,
    "Core artifact size is outside the download limit.",
  );
  return artifact.size_in_bytes;
}

function httpsUrl(value, label) {
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      !url.hash &&
      url.hostname
    ) {
      return url;
    }
  } catch {
    // Exclude the supplied URL from error text.
  }
  throw new Error(`${label} must use an approved HTTPS URL.`);
}

function storageRedirect(response) {
  const url = httpsUrl(response.headers.get("location"), "Artifact redirect");
  assert(
    url.hostname === "results-receiver.actions.githubusercontent.com" ||
      /^[a-z0-9]{3,24}\.blob\.core\.windows\.net$/.test(url.hostname),
    "Artifact redirect is outside the approved GitHub storage hosts.",
  );
  return url.href;
}

function verifyDigest(bytes, expected) {
  assert(
    createHash("sha256").update(bytes).digest("hex") === expected,
    "Downloaded archive SHA-256 differs from approval.",
  );
  return bytes;
}

// A caller selects this URL from independent storage configuration, never an incoming payload.
export async function downloadTrustedArchive(
  url,
  artifactSha256,
  { fetcher = fetch, limit = retainedDownloadLimit } = {},
) {
  const target = httpsUrl(url, "Retained storage");
  const digest = identifier(artifactSha256, sha256, "Approved archive digest");
  assert(
    Number.isSafeInteger(limit) && limit > 0 && limit <= retainedDownloadLimit,
    "Invalid archive download limit.",
  );
  const bytes = await get(
    target.href,
    "Retained archive",
    async (response) => {
      successful(response, "Retained archive");
      return readBytes(response, limit);
    },
    { fetcher, timeout: 45_000 },
  );
  return verifyDigest(bytes, digest);
}

export async function retrieveHandoffArtifact({
  payload: input,
  trust: record,
  token,
  fetcher = fetch,
  now = Date.now,
}) {
  const payload = validateDispatchPayload(input);
  const trust = validateHostedTrust(record);
  assert(
    payload.mode === "documentation",
    "Hosted release handoffs require independently verified live publication evidence.",
  );
  assert(
    payload.sourceRunId === trust.runId &&
      payload.artifactReference.id === trust.artifactId &&
      payload.artifactReference.sha256 === trust.artifactSha256 &&
      payload.manifestDigest === trust.manifestDigest,
    "The dispatch does not match the protected run and artifact record.",
  );
  const credential = identifier(token, /^[A-Za-z0-9._-]+$/, "Core Actions read credential", 2_048);
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${credential}`,
    "X-GitHub-Api-Version": "2026-03-10",
  };
  const authenticated = { fetcher, headers };
  const runUrl = `${api}/runs/${trust.runId}`;
  const run = await get(
    `${runUrl}/attempts/${trust.runAttempt}`,
    "Core workflow attempt",
    (response) => json(response, "Core workflow attempt"),
    authenticated,
  );
  verifyRun(run, trust);

  const name = `website-handoff-${trust.runId}-${trust.runAttempt}`;
  const listing = await get(
    `${runUrl}/artifacts?name=${name}&per_page=2`,
    "Core artifact list",
    (response) => json(response, "Core artifact list"),
    authenticated,
  );
  assert(
    listing.total_count === 1 && Array.isArray(listing.artifacts) && listing.artifacts.length === 1,
    "The approved Core run does not have one matching attempt artifact.",
  );
  const listedSize = verifyArtifact(listing.artifacts[0], trust, name, now());
  const artifactUrl = `${api}/artifacts/${trust.artifactId}`;
  const artifact = await get(
    artifactUrl,
    "Core artifact metadata",
    (response) => json(response, "Core artifact metadata"),
    authenticated,
  );
  const size = verifyArtifact(artifact, trust, name, now());
  assert(size === listedSize, "Core artifact size differs between the run and repository records.");

  const location = await get(
    `${artifactUrl}/zip`,
    "Core archive download",
    (response) => {
      assert(
        response.status === 302,
        `Core archive authorization failed with HTTP ${response.status}.`,
      );
      return storageRedirect(response);
    },
    authenticated,
  );
  // The download URL is temporary. Repository credentials must stay on the API origin.
  const bytes = await get(
    location,
    "Core archive storage",
    async (response) => {
      successful(response, "Core archive storage");
      return readBytes(response, handoffDownloadLimit, size);
    },
    { fetcher, timeout: 45_000 },
  );
  return {
    bytes: verifyDigest(bytes, trust.artifactSha256),
    source: {
      repository: coreRepository,
      repositoryId: trust.repositoryId,
      runId: trust.runId,
      runAttempt: trust.runAttempt,
      artifactId: trust.artifactId,
      workflowRevision: trust.workflowRevision,
    },
  };
}
