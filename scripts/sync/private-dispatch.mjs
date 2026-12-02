import { createHash } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import {
  boundedRequest,
  discardResponse,
  githubApi as api,
  githubHeaders,
  readGitHubJson,
} from "./github-rest.mjs";
import { validateArtifactReference } from "./private-artifacts.mjs";

const core = "abginlabs/abgin";
const coreId = 1480513076;
const workflow = ".github/workflows/website-handoff.yml";
const workflowId = 438123880;
const dispatchUrl = api + "/repos/abginlabs/website/dispatches";
const sha256 = /^[a-f0-9]{64}$/;
const revision = /^[a-f0-9]{40}$/;
const runId = /^[1-9][0-9]{0,19}$/;
const approvalId = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const version =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*)?$/;
const payloadFields = [
  "schemaVersion",
  "handoffId",
  "mode",
  "provenance",
  "manifestDigest",
  "artifactReference",
  "frameworkVersion",
  "packageRevision",
  "documentationRevision",
];
const provenanceFields = [
  "sourceRepository",
  "sourceRepositoryId",
  "sourceRunId",
  "sourceRunAttempt",
  "workflowId",
  "workflowRevision",
  "approvalId",
  "approvalSha256",
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function exact(value, fields, label) {
  assert(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length === fields.length &&
      fields.every((field) => Object.hasOwn(value, field)),
    label + " has missing or unexpected fields.",
  );
}

function matches(value, pattern, limit = 80) {
  return typeof value === "string" && value.length <= limit && pattern.test(value);
}

export function validatePrivateDispatchPayload(value) {
  exact(value, payloadFields, "Private handoff dispatch");
  assert(
    value.schemaVersion === 2 && value.mode === "documentation",
    "Only documentation handoffs can use private dispatch.",
  );
  assert(
    matches(value.handoffId, sha256) &&
      matches(value.manifestDigest, sha256) &&
      matches(value.frameworkVersion, version) &&
      matches(value.packageRevision, revision) &&
      matches(value.documentationRevision, revision),
    "Private handoff identity is invalid.",
  );
  const source = value.provenance;
  exact(source, provenanceFields, "Handoff provenance");
  assert(
    source.sourceRepository === core &&
      source.sourceRepositoryId === coreId &&
      source.workflowId === workflowId &&
      matches(source.sourceRunId, runId) &&
      Number.isSafeInteger(source.sourceRunAttempt) &&
      source.sourceRunAttempt > 0 &&
      matches(source.workflowRevision, revision) &&
      matches(source.approvalId, approvalId, 96) &&
      matches(source.approvalSha256, sha256),
    "Handoff does not identify the official Core preparation workflow and approval.",
  );
  const ref = validateArtifactReference(value.artifactReference);
  assert(
    ref.kind === "handoff" &&
      ref.sourceRepository === core &&
      ref.sourceRepositoryId === coreId &&
      ref.runId === source.sourceRunId &&
      ref.runAttempt === source.sourceRunAttempt,
    "Private handoff storage disagrees with the verified Core run attempt.",
  );
  return { ...value, provenance: { ...source }, artifactReference: ref };
}

async function getRunAttempt(reference, token, fetcher) {
  const endpoint =
    api + `/repos/${core}/actions/runs/${reference.runId}/attempts/${reference.runAttempt}`;
  const headers = githubHeaders(token);
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await boundedRequest(fetcher, endpoint, { headers });
    if (response?.ok) return readGitHubJson(response);
    await discardResponse(response);
    if (response && ((response.status < 500 && response.status !== 429) || attempt === 2)) {
      throw new Error(`Cannot verify the Core workflow attempt (HTTP ${response.status}).`);
    }
    await wait(250 * (attempt + 1));
  }
  throw new Error("Cannot verify the Core workflow attempt.");
}

export async function verifyPrivateHandoffRun(reference, token, fetcher = globalThis.fetch) {
  const ref = validateArtifactReference(reference);
  assert(ref.kind === "handoff", "The private asset is not a Core handoff.");
  const run = await getRunAttempt(ref, token, fetcher);
  assert(
    String(run.id) === ref.runId &&
      run.run_attempt === ref.runAttempt &&
      run.workflow_id === workflowId &&
      [workflow, workflow + "@main", workflow + "@refs/heads/main"].includes(run.path) &&
      run.repository?.id === coreId &&
      run.repository?.full_name === core &&
      run.head_repository?.id === coreId &&
      run.head_repository?.full_name === core &&
      run.head_branch === "main" &&
      run.event === "workflow_dispatch" &&
      run.status === "completed" &&
      run.conclusion === "success" &&
      matches(run.head_sha, revision),
    "The referenced Core workflow attempt is not an authorized successful preparation.",
  );
  return {
    sourceRepository: core,
    sourceRepositoryId: coreId,
    sourceRunId: ref.runId,
    sourceRunAttempt: ref.runAttempt,
    workflowId,
    workflowRevision: run.head_sha,
  };
}

export function readProtectedDispatch(bytes, expectedDigest) {
  assert(
    typeof bytes === "string" &&
      bytes.length <= 16_384 &&
      matches(expectedDigest, sha256) &&
      createHash("sha256").update(bytes).digest("hex") === expectedDigest,
    "The dispatch input does not match the independently configured SHA-256.",
  );
  return validatePrivateDispatchPayload(JSON.parse(bytes));
}

export function createPrivateDispatchRequest(value) {
  return {
    url: dispatchUrl,
    body: {
      event_type: "abgin-website-handoff",
      client_payload: validatePrivateDispatchPayload(value),
    },
  };
}

// Retry explicit throttling only. Network and 5xx outcomes may already have queued the event.
export async function sendPrivateDispatch(value, token, fetcher = globalThis.fetch) {
  const { url, body } = createPrivateDispatchRequest(value);
  const credentials = githubHeaders(token);
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await boundedRequest(fetcher, url, {
      method: "POST",
      headers: { ...credentials, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response) {
      throw new Error(
        "Dispatch result is unknown. Check the Website run before retrying this exact handoff.",
      );
    }
    const retryAfter = response.headers.get("retry-after");
    await discardResponse(response);
    if (response.status === 204) return;
    if (response.status === 429 && attempt < 2 && /^[1-5]$/.test(retryAfter ?? "")) {
      await wait(Number(retryAfter) * 1_000);
      continue;
    }
    throw new Error(
      response.status >= 500
        ? `Dispatch result is unknown (HTTP ${response.status}). Check the Website run before retrying.`
        : `GitHub rejected the Website dispatch (HTTP ${response.status}).`,
    );
  }
}
