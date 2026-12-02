import { createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import {
  boundedRequest,
  discardResponse,
  githubApi,
  githubHeaders,
  readBoundedBody,
  readGitHubJson,
} from "./github-rest.mjs";
import { readZipDirectory, readZipEntry } from "./zip.mjs";

const storageRepository = "abginlabs/artifacts";
const storageRepositoryId = 1480541331;
const organizationId = 361495394;
const repositoryApi = `${githubApi}/repos/${storageRepository}`;
const uploadApi = `https://uploads.github.com/repos/${storageRepository}`;
const core = { name: "abginlabs/abgin", id: 1480513076 };
const website = { name: "abginlabs/website", id: 1480514377 };
const kinds = {
  candidate: { repository: core, limit: 64 * 1024 * 1024 },
  handoff: { repository: core, limit: 100 * 1024 * 1024 },
  proposal: { repository: website, limit: 100 * 1024 * 1024 },
  "retained-publication": { repository: core, limit: 256 * 1024 * 1024 },
};
const scopeFields = [
  "kind",
  "sourceRepository",
  "sourceRepositoryId",
  "runId",
  "runAttempt",
  "contextId",
];
const referenceFields = [
  ...scopeFields,
  "schemaVersion",
  "sha256",
  "bytes",
  "storageRepository",
  "storageRepositoryId",
  "releaseId",
  "assetId",
];
const sha256Pattern = /^[a-f0-9]{64}$/;
const runIdPattern = /^[1-9][0-9]{0,19}$/;
const contextPattern = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const downloadHosts = new Set([
  "release-assets.githubusercontent.com",
  "objects.githubusercontent.com",
]);
const attempts = 3;
const maxBackoff = 2_000;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function fields(record, keys) {
  return (
    record &&
    typeof record === "object" &&
    !Array.isArray(record) &&
    Object.keys(record).length === keys.length &&
    keys.every((key) => Object.hasOwn(record, key))
  );
}

function integer(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function validateStorageIds(releaseId, assetId) {
  assert(
    integer(releaseId) && (assetId === undefined || integer(assetId)),
    "Invalid private release or asset ID.",
  );
}

function validateScope(value) {
  assert(
    fields(value, scopeFields) && Object.hasOwn(kinds, value.kind),
    "Invalid private artifact scope.",
  );
  const { kind, sourceRepository, sourceRepositoryId, runId, runAttempt, contextId } = value;
  const expected = kinds[kind].repository;
  assert(
    sourceRepository === expected.name && sourceRepositoryId === expected.id,
    "The artifact source differs from the official repository identity.",
  );
  assert(
    (kind === "candidate" && runId === null && runAttempt === null) ||
      (typeof runId === "string" && runIdPattern.test(runId) && integer(runAttempt)),
    "The artifact needs an exact source workflow run and attempt.",
  );
  assert(
    typeof contextId === "string" && contextId.length <= 96 && contextPattern.test(contextId),
    "Invalid private artifact context ID.",
  );
  return { kind, sourceRepository, sourceRepositoryId, runId, runAttempt, contextId };
}

export function validateArtifactReference(value) {
  assert(
    fields(value, referenceFields) &&
      value.schemaVersion === 1 &&
      value.storageRepository === storageRepository &&
      value.storageRepositoryId === storageRepositoryId,
    "Invalid reference to the private artifact repository.",
  );
  const scope = validateScope(
    Object.fromEntries(scopeFields.map((field) => [field, value[field]])),
  );
  const { releaseId, assetId, sha256, bytes } = value;
  validateStorageIds(releaseId, assetId);
  assert(
    integer(assetId) &&
      typeof sha256 === "string" &&
      sha256Pattern.test(sha256) &&
      integer(bytes) &&
      bytes <= kinds[scope.kind].limit,
    "The private asset needs an exact size, digest and numeric identity.",
  );
  return {
    schemaVersion: 1,
    ...scope,
    sha256,
    bytes,
    storageRepository,
    storageRepositoryId,
    releaseId,
    assetId,
  };
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function labelFor(scope) {
  return `abgin-v1:${scope.kind}:${scope.sourceRepositoryId}:${scope.runId ?? "local"}:${scope.runAttempt ?? 0}:${scope.contextId}`;
}

function nameFor(scope, digest) {
  const suffix = sha256(labelFor(scope));
  return `abgin-${scope.kind}-${suffix}-${digest}.zip`;
}

function scopeFromLabel(label) {
  assert(
    typeof label === "string" && label.length < 200,
    "The private asset has no valid provenance label.",
  );
  const [prefix, kind, sourceId, run, attempt, contextId, ...extra] = label.split(":");
  assert(
    extra.length === 0 && prefix === "abgin-v1" && Object.hasOwn(kinds, kind),
    "The private asset has no valid provenance label.",
  );
  const scope = validateScope({
    kind,
    sourceRepository: kinds[kind].repository.name,
    sourceRepositoryId: Number(sourceId),
    runId: run === "local" ? null : run,
    runAttempt: run === "local" ? null : Number(attempt),
    contextId,
  });
  assert(labelFor(scope) === label, "The private asset provenance label is not canonical.");
  return scope;
}

function referenceFromAsset(asset, releaseId) {
  assert(
    asset?.state === "uploaded",
    "The private asset upload is incomplete. Review the release before retrying.",
  );
  assert(
    typeof asset.digest === "string" && asset.digest.startsWith("sha256:"),
    "GitHub did not report a private asset SHA-256.",
  );
  const scope = scopeFromLabel(asset.label);
  const reference = validateArtifactReference({
    schemaVersion: 1,
    ...scope,
    sha256: asset.digest.slice("sha256:".length),
    bytes: asset.size,
    storageRepository,
    storageRepositoryId,
    releaseId,
    assetId: asset.id,
  });
  assert(
    asset.name === nameFor(reference, reference.sha256) &&
      asset.url === `${repositoryApi}/releases/assets/${reference.assetId}`,
    "GitHub's asset metadata differs from the private storage identity.",
  );
  return reference;
}

function assertSameArtifact(actual, expected) {
  assert(
    referenceFields.every((field) => actual[field] === expected[field]),
    "GitHub's private asset metadata differs from the approved digest, identity, size or provenance.",
  );
}

function validateZip(bytes, kind) {
  for (const entry of readZipDirectory(bytes, kinds[kind].limit).values()) readZipEntry(entry);
}

function retryDelay(response, attempt) {
  if (!response) return 150 * 2 ** attempt;
  const status = response.status;
  const hinted = response.headers.get("retry-after");
  const rateLimited = status === 429 || (status === 403 && hinted !== null);
  if (!rateLimited && status !== 408 && status < 500) return null;
  if (!hinted) return rateLimited ? null : 150 * 2 ** attempt;
  const delay = /^\d+$/.test(hinted) ? Number(hinted) * 1000 : Date.parse(hinted) - Date.now();
  return Number.isFinite(delay) && delay <= maxBackoff ? Math.max(0, delay) : null;
}

async function getJson(fetcher, url, token, operation) {
  const headers = githubHeaders(token);
  for (let attempt = 0; attempt < attempts; attempt++) {
    const response = await boundedRequest(fetcher, url, { method: "GET", headers });
    if (response?.status === 200) return readGitHubJson(response);
    const delay = retryDelay(response, attempt);
    await discardResponse(response);
    if (delay === null || attempt + 1 === attempts) {
      throw new Error(`${operation} failed (${response?.status ?? "network error"}).`);
    }
    await sleep(delay);
  }
}

async function verifyPrivateRepository(fetcher, token) {
  const repository = await getJson(
    fetcher,
    repositoryApi,
    token,
    "Verify private artifact repository",
  );
  assert(
    repository?.id === storageRepositoryId &&
      repository.full_name === storageRepository &&
      repository.private === true &&
      repository.visibility === "private" &&
      repository.owner?.id === organizationId,
    "The artifact repository is not the expected private repository.",
  );
}

async function findAsset(fetcher, token, releaseId, matches) {
  let match;
  // Follow only fixed API paths. A full storage release must be rotated by a maintainer.
  for (let page = 1; page <= 11; page++) {
    const assets = await getJson(
      fetcher,
      `${repositoryApi}/releases/${releaseId}/assets?per_page=100&page=${page}`,
      token,
      "List private release assets",
    );
    assert(
      Array.isArray(assets) && assets.length <= 100,
      "GitHub returned an invalid release asset list.",
    );
    for (const asset of assets) {
      if (!matches(asset)) continue;
      assert(!match, "The private release has conflicting asset identities.");
      match = asset;
    }
    if (assets.length < 100) return match;
  }
  throw new Error(
    "The private release has too many assets. Select a new approved storage release.",
  );
}

function redirectedUrl(response) {
  let target;
  try {
    target = new URL(response.headers.get("location") ?? "");
  } catch {
    throw new Error("GitHub returned an invalid private asset download redirect.");
  }
  assert(
    target.protocol === "https:" &&
      downloadHosts.has(target.hostname) &&
      !target.port &&
      !target.username &&
      !target.password &&
      !target.hash,
    "GitHub returned an unsupported private asset download host.",
  );
  return target.href;
}

async function download(fetcher, token, reference) {
  const url = `${repositoryApi}/releases/assets/${reference.assetId}`;
  const headers = githubHeaders(token, "application/octet-stream");
  for (let attempt = 0; attempt < attempts; attempt++) {
    let response = await boundedRequest(fetcher, url, { method: "GET", headers }, 90_000);
    let signed = false;
    if (response?.status === 302) {
      await discardResponse(response);
      signed = true;
      response = await boundedRequest(
        fetcher,
        redirectedUrl(response),
        {
          method: "GET",
          headers: { "Accept-Encoding": "identity" },
        },
        90_000,
      );
    }
    if (response?.status === 200) {
      let bytes;
      try {
        bytes = await readBoundedBody(response, reference.bytes, reference.bytes);
      } catch {
        if (attempt + 1 === attempts)
          throw new Error("The private asset download did not deliver the expected size.");
        await sleep(150 * 2 ** attempt);
        continue;
      }
      assert(
        sha256(bytes) === reference.sha256,
        "The downloaded private asset SHA-256 differs from approval.",
      );
      validateZip(bytes, reference.kind);
      return bytes;
    }
    // A cached redirect may have expired. Request a fresh redirect from GitHub without forwarding credentials.
    const delay =
      signed && [403, 404, 410].includes(response?.status)
        ? 150 * 2 ** attempt
        : retryDelay(response, attempt);
    await discardResponse(response);
    if (delay === null || attempt + 1 === attempts) {
      throw new Error(
        `The private asset download failed (${response?.status ?? "network error"}).`,
      );
    }
    await sleep(delay);
  }
}

/** Observed metadata is an input to independent approval. It cannot authorize itself. */
export async function describePrivateArtifact({ token, releaseId, assetId, fetcher = fetch }) {
  validateStorageIds(releaseId, assetId);
  assert(integer(assetId), "A numeric private asset ID is required.");
  await verifyPrivateRepository(fetcher, token);
  const asset = await findAsset(fetcher, token, releaseId, (item) => item?.id === assetId);
  assert(asset, "The referenced private asset is missing from its approved release.");
  return referenceFromAsset(asset, releaseId);
}

export async function readPrivateArtifact({ token, reference, fetcher = fetch }) {
  const approved = validateArtifactReference(reference);
  const observed = await describePrivateArtifact({
    token,
    releaseId: approved.releaseId,
    assetId: approved.assetId,
    fetcher,
  });
  assertSameArtifact(observed, approved);
  return download(fetcher, token, approved);
}

export async function storePrivateArtifact({ token, releaseId, scope, bytes, fetcher = fetch }) {
  validateStorageIds(releaseId);
  const approvedScope = validateScope(scope);
  assert(
    Buffer.isBuffer(bytes) && bytes.length > 0 && bytes.length <= kinds[approvedScope.kind].limit,
    "Private artifact bytes exceed the allowed size or are missing.",
  );
  const archive = Buffer.from(bytes);
  validateZip(archive, approvedScope.kind);
  const digest = sha256(archive);
  const name = nameFor(approvedScope, digest);
  const label = labelFor(approvedScope);
  await verifyPrivateRepository(fetcher, token);

  const verified = async (asset) => {
    const reference = referenceFromAsset(asset, releaseId);
    const expected = validateArtifactReference({
      schemaVersion: 1,
      ...approvedScope,
      sha256: digest,
      bytes: archive.length,
      storageRepository,
      storageRepositoryId,
      releaseId,
      assetId: asset.id,
    });
    assertSameArtifact(reference, expected);
    await download(fetcher, token, reference);
    return reference;
  };
  const url = `${uploadApi}/releases/${releaseId}/assets?${new URLSearchParams({ name, label })}`;
  const headers = {
    ...githubHeaders(token),
    "Content-Type": "application/zip",
    "Content-Length": String(archive.length),
  };
  for (let attempt = 0; attempt < attempts; attempt++) {
    const existing = await findAsset(fetcher, token, releaseId, (item) => item?.name === name);
    if (existing) return verified(existing);

    const response = await boundedRequest(
      fetcher,
      url,
      { method: "POST", headers, body: archive },
      120_000,
    );
    if (response?.status === 201) {
      const asset = await readGitHubJson(response).catch(() => undefined);
      if (asset !== undefined) return verified(asset);
      // Reconcile a lost response body before attempting another POST.
      if (attempt + 1 < attempts) await sleep(150 * 2 ** attempt);
      continue;
    }
    const delay = response?.status === 422 ? 150 * 2 ** attempt : retryDelay(response, attempt);
    await discardResponse(response);
    if (delay === null)
      throw new Error(`The private asset upload failed (${response?.status ?? "network error"}).`);
    if (attempt + 1 < attempts) await sleep(delay);
  }
  // The last response may have been lost after GitHub accepted the upload.
  const existing = await findAsset(fetcher, token, releaseId, (item) => item?.name === name);
  if (existing) return verified(existing);
  throw new Error(
    "The private asset upload could not be reconciled. Retry the same approved archive.",
  );
}
