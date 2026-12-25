import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { newerStable } from "../documents.mjs";
import { coreRepository, coreRepositoryId, releasedPackages } from "../repository-identity.mjs";
import { findPublication } from "./find-publication.mjs";
import {
  coreApi,
  npmRegistry,
  readPublic,
  releaseWorkflowId as workflowId,
} from "./public-sources.mjs";

const workflowPath = ".github/workflows/npm-release.yml";
const oid = /^[a-f0-9]{40}$/;
const integer = (value) => Number.isSafeInteger(value) && value > 0;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const official = (repository) =>
  repository?.full_name === coreRepository &&
  repository.id === coreRepositoryId &&
  repository.private === false;

export function readPublicationEvent(event) {
  assert.equal(event?.action, "abgin-npm-release");
  assert.equal(event.sender?.login, "abgin-dispatcher[bot]", "Unofficial release dispatcher");
  assert.equal(event.sender.type, "Bot");
  const {
    schemaVersion,
    runId,
    runAttempt,
    sha256: digest,
    receiptJson,
  } = event.client_payload ?? {};
  assert(schemaVersion === 1 && integer(runId) && integer(runAttempt));
  assert(typeof receiptJson === "string" && Buffer.byteLength(receiptJson) <= 16_384);
  assert.equal(sha256(receiptJson), digest, "The receipt digest differs from the dispatch");
  const receipt = readReceipt(receiptJson);
  assert.deepEqual([receipt.run.id, receipt.run.attempt], [runId, runAttempt]);
  return { receipt, receiptJson };
}

function readReceipt(receiptJson) {
  const receipt = JSON.parse(receiptJson);
  const { version, tag, commit, tree, releaseId, publishedAt, run } = receipt;
  assert(
    receipt.schemaVersion === 1 &&
      receipt.repository === coreRepository &&
      receipt.repositoryId === coreRepositoryId,
  );
  assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
  assert.equal(tag, `v${version}`);
  assert(oid.test(commit) && oid.test(tree) && integer(releaseId));
  assert(typeof publishedAt === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(publishedAt));
  assert.equal(new Date(publishedAt).toISOString(), publishedAt.replace(/Z$/, ".000Z"));
  assert(integer(run?.id) && integer(run.attempt));
  assert.deepEqual(run, { id: run.id, attempt: run.attempt, workflowId, conclusion: "success" });
  releasedPackages(receipt.packages.map(({ name }) => name));
  for (const item of receipt.packages) {
    assert.equal(item.version, version);
    assert.equal(item.latest, version);
    assert.match(item.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
    const name = item.name.slice("@abgin/".length);
    assert.equal(item.tarball, `${npmRegistry}/${item.name}/-/${name}-${version}.tgz`);
  }
  return receipt;
}

/**
 * The release that a run of the workflow is about: the one in the message of the framework, or the newest one when the
 * run began by itself or by hand. Nothing, when that release isn't on npm yet.
 */
export async function readPublication(event, fetcher = fetch) {
  if (event.client_payload) return readPublicationEvent(event);
  const receiptJson = await findPublication(event.inputs?.version, fetcher);
  return receiptJson && { receipt: readReceipt(receiptJson), receiptJson };
}

export async function verifyPublication({ receipt, receiptJson }, fetcher = fetch) {
  const { run, releaseId, tag, commit, tree, version } = receipt;
  const attempt = `${coreApi}/actions/runs/${run.id}/attempts/${run.attempt}`;
  const [observed, jobs, release, ref, gitCommit] = await Promise.all([
    readPublic(attempt, fetcher),
    readPublic(attempt + "/jobs?per_page=100", fetcher),
    readPublic(`${coreApi}/releases/${releaseId}`, fetcher),
    readPublic(`${coreApi}/git/ref/tags/${tag}`, fetcher),
    readPublic(`${coreApi}/git/commits/${commit}`, fetcher),
  ]);
  assert(
    observed.id === run.id &&
      observed.run_attempt === run.attempt &&
      observed.workflow_id === workflowId &&
      [workflowPath, `${workflowPath}@${tag}`, `${workflowPath}@refs/tags/${tag}`].includes(
        observed.path,
      ) &&
      observed.event === "release" &&
      observed.head_branch === tag &&
      observed.head_sha === commit &&
      official(observed.repository) &&
      official(observed.head_repository),
    "The dispatch does not identify the official release workflow attempt",
  );
  const publicationJobs = jobs.jobs.filter(({ name }) => name === "publish");
  assert(
    publicationJobs.length === 1 &&
      publicationJobs[0].status === "completed" &&
      publicationJobs[0].conclusion === "success" &&
      publicationJobs[0].run_id === run.id &&
      publicationJobs[0].head_sha === commit,
    "The exact npm publish job has not succeeded",
  );
  assert(
    release.id === releaseId &&
      release.tag_name === tag &&
      release.html_url === `https://github.com/${coreRepository}/releases/tag/${tag}` &&
      release.published_at === receipt.publishedAt &&
      release.draft === false &&
      release.prerelease === false,
    "The receipt does not match the official stable GitHub Release",
  );
  assert(
    ref.ref === `refs/tags/${tag}` && ref.object?.type === "tag" && oid.test(ref.object.sha),
    "A signed annotated release tag is required",
  );
  const signedTag = await readPublic(`${coreApi}/git/tags/${ref.object.sha}`, fetcher);
  assert(
    signedTag.sha === ref.object.sha &&
      signedTag.tag === tag &&
      signedTag.object?.sha === commit &&
      signedTag.object.type === "commit" &&
      signedTag.verification?.verified === true &&
      signedTag.verification.reason === "valid" &&
      signedTag.verification.payload?.startsWith(`object ${commit}\ntype commit\ntag ${tag}\n`),
    "GitHub could not verify the signed tag for the release commit",
  );
  assert(
    gitCommit.sha === commit && gitCommit.tree?.sha === tree,
    "The official Core tree differs",
  );
  await Promise.all(
    receipt.packages.map(async (item) => {
      const observed = await readPublic(
        `${npmRegistry}/${item.name.replace("/", "%2f")}/${version}`,
        fetcher,
      );
      assert.deepEqual(
        [observed.name, observed.version, observed.dist?.integrity, observed.dist?.tarball],
        [item.name, version, item.integrity, item.tarball],
        `npm registry metadata differs for ${item.name}`,
      );
    }),
  );
  return { receipt, receiptJson };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [eventPath, receiptPath, ...extra] = process.argv.slice(2);
  assert(eventPath && receiptPath && !extra.length, "Pass <GitHub event file> <new receipt file>.");
  const publication = await readPublication(JSON.parse(readFileSync(eventPath, "utf8")));
  const { frameworkVersion } = JSON.parse(readFileSync("framework.lock.json", "utf8"));
  const version = publication?.receipt.version;
  const isNew = Boolean(version) && newerStable(version, frameworkVersion);
  if (isNew) {
    const { receiptJson } = await verifyPublication(publication);
    writeFileSync(receiptPath, receiptJson, { flag: "wx" });
  }
  console.log(
    isNew
      ? `Abgin ${version} is new.`
      : `Nothing new: this website has Abgin ${frameworkVersion}, and the newest on npm is ${version ?? "not out yet"}.`,
  );
  if (process.env.GITHUB_OUTPUT)
    writeFileSync(process.env.GITHUB_OUTPUT, `new=${isNew}\n`, { flag: "a" });
}
