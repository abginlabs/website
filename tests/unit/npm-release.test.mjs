import { createHash } from "node:crypto";
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { verifyPackageInstall } from "../../scripts/framework.mjs";
import {
  isReleaseUpdatePath,
  matchesReleasePull,
} from "../../scripts/sync/deliver-npm-release.mjs";
import { newerStable } from "../../scripts/sync/registry-release.mjs";
import {
  readPublicationEvent,
  verifyPublicationEvent,
} from "../../scripts/sync/verify-npm-publication.mjs";

const core = { id: 1480513076, full_name: "abginlabs/abgin", private: false };
const coreApi = "https://api.github.com/repos/abginlabs/abgin";
const names = ["abgin", "core", "create", "css", "glass", "icons", "styles", "tailwind", "ui"];
const version = "1.2.3";
const tag = "v" + version;
const commit = "1".repeat(40);
const tree = "2".repeat(40);
const tagObject = "3".repeat(40);
const runId = 12;
const runAttempt = 3;
const date = "2026-12-03T19:30:53Z";
const attempt = `${coreApi}/actions/runs/${runId}/attempts/${runAttempt}`;

function receipt() {
  return {
    schemaVersion: 1,
    repository: core.full_name,
    repositoryId: core.id,
    tag,
    version,
    commit,
    tree,
    releaseId: 99,
    publishedAt: date,
    run: { id: runId, attempt: runAttempt, workflowId: 439709868, conclusion: "success" },
    packages: names.map((name) => ({
      name: "@abgin/" + name,
      version,
      latest: version,
      integrity: "sha512-" + createHash("sha512").update(name).digest("base64"),
      tarball: `https://registry.npmjs.org/@abgin/${name}/-/${name}-${version}.tgz`,
    })),
  };
}

function dispatch(records = receipt()) {
  const receiptJson = JSON.stringify(records) + "\n";
  return {
    action: "abgin-npm-release",
    sender: { type: "Bot", login: "abgin-dispatcher[bot]" },
    client_payload: {
      schemaVersion: 1,
      runId,
      runAttempt,
      receiptJson,
      sha256: createHash("sha256").update(receiptJson).digest("hex"),
    },
  };
}

function observations() {
  const read = new Map([
    [
      attempt,
      {
        id: runId,
        run_attempt: runAttempt,
        workflow_id: 439709868,
        event: "release",
        path: ".github/workflows/npm-release.yml",
        head_branch: tag,
        head_sha: commit,
        repository: core,
        head_repository: core,
      },
    ],
    [
      attempt + "/jobs?per_page=100",
      {
        jobs: [
          {
            name: "publish",
            run_id: runId,
            head_sha: commit,
            status: "completed",
            conclusion: "success",
          },
        ],
      },
    ],
    [
      `${coreApi}/releases/99`,
      {
        id: 99,
        tag_name: tag,
        published_at: date,
        draft: false,
        prerelease: false,
        html_url: `https://github.com/${core.full_name}/releases/tag/${tag}`,
      },
    ],
    [
      `${coreApi}/git/ref/tags/${tag}`,
      { ref: `refs/tags/${tag}`, object: { type: "tag", sha: tagObject } },
    ],
    [
      `${coreApi}/git/tags/${tagObject}`,
      {
        tag,
        sha: tagObject,
        object: { type: "commit", sha: commit },
        verification: {
          verified: true,
          reason: "valid",
          payload: `object ${commit}\ntype commit\ntag ${tag}\n`,
        },
      },
    ],
    [`${coreApi}/git/commits/${commit}`, { sha: commit, tree: { sha: tree } }],
  ]);
  for (const { name, integrity, tarball } of receipt().packages) {
    read.set(`https://registry.npmjs.org/${name.replace("/", "%2f")}/${version}`, {
      name,
      version,
      dist: { integrity, tarball },
    });
  }
  return read;
}

function fetchReads(read) {
  return async (url) =>
    new Response(JSON.stringify(read.get(url)), { status: read.has(url) ? 200 : 404 });
}

test("the signed release and successful exact publish job bind every npm package", async () => {
  const authenticated = await verifyPublicationEvent(dispatch(), fetchReads(observations()));
  expect(authenticated.receipt).toEqual(receipt());
});

test("the published receipt reaches artifact verification without copying tag API fields", async () => {
  const { receipt: publication, receiptJson } = await verifyPublicationEvent(
    dispatch(),
    fetchReads(observations()),
  );
  const sourceRepository = `https://github.com/${core.full_name}.git`;
  const lock = {
    frameworkVersion: version,
    releaseStatus: "stable",
    sourceRepository,
    sourceRepositoryId: core.id,
    frameworkRef: `${sourceRepository}#${commit}`,
    commitSha: commit,
    sourceTree: tree,
    documentationRevision: commit,
    documentationSourceTree: tree,
    generatedAt: date,
    registryPublication: {
      schemaVersion: 1,
      tag,
      receiptSha256: createHash("sha256").update(receiptJson).digest("hex"),
    },
    packageTarballs: Object.fromEntries(
      names.map((name) => [`@abgin/${name}`, `package-candidates/abgin-${name}-${version}.tgz`]),
    ),
    packageHashes: Object.fromEntries(
      publication.packages.map(({ name, integrity }) => [
        name,
        {
          sha256: createHash("sha256").update(name).digest("hex"),
          sha512: Buffer.from(integrity.slice("sha512-".length), "base64").toString("hex"),
          integrity,
        },
      ]),
    ),
    packages: Object.fromEntries(
      publication.packages.map(({ name }) => [name, { version, private: false }]),
    ),
  };
  const directory = mkdtempSync(join(tmpdir(), "abgin-publication-receipt-"));
  const receiptPath = join(directory, "registry-publication.json");
  try {
    writeFileSync(receiptPath, receiptJson, { flag: "wx" });
    expect(() => verifyPackageInstall(directory, lock)).toThrow(/Missing package artifact/);
  } finally {
    unlinkSync(receiptPath);
    rmdirSync(directory);
  }
});

test("a modified dispatch, unknown sender or incomplete package set is rejected", () => {
  const modified = dispatch();
  modified.client_payload.receiptJson += " ";
  expect(() => readPublicationEvent(modified)).toThrow(/digest differs/);
  const unknown = dispatch();
  unknown.sender.login = "another-bot";
  expect(() => readPublicationEvent(unknown)).toThrow(/Unofficial/);
  const partial = receipt();
  partial.packages.pop();
  expect(() => readPublicationEvent(dispatch(partial))).toThrow();
});

test("failing publication, lightweight tag and different registry bytes stop preparation", async () => {
  const failed = observations();
  failed.get(attempt + "/jobs?per_page=100").jobs[0].conclusion = "failure";
  await expect(verifyPublicationEvent(dispatch(), fetchReads(failed))).rejects.toThrow(
    /has not succeeded/,
  );

  const lightweight = observations();
  lightweight.get(`${coreApi}/git/ref/tags/${tag}`).object.type = "commit";
  await expect(verifyPublicationEvent(dispatch(), fetchReads(lightweight))).rejects.toThrow(
    /annotated/,
  );

  const different = observations();
  different.get(`https://registry.npmjs.org/@abgin%2fcore/${version}`).dist.integrity =
    "unexpected";
  await expect(verifyPublicationEvent(dispatch(), fetchReads(different))).rejects.toThrow(
    /registry metadata differs/,
  );
});

test("repeat versions stay in place and delivery protects the change scope", () => {
  expect(newerStable("1.2.10", "1.2.9")).toBe(true);
  expect(newerStable("1.2.9", "1.2.9")).toBe(false);
  expect(newerStable("0.9.9", "1.0.0")).toBe(false);
  expect(
    isReleaseUpdatePath("documentation-contexts/v1-2-2/content-snapshot/installation.md"),
  ).toBe(true);
  expect(isReleaseUpdatePath(".github/workflows/npm-release.yml")).toBe(false);
  expect(isReleaseUpdatePath("content-snapshot/../.npmrc")).toBe(false);
  expect(isReleaseUpdatePath("documentation-contexts/candidate/content-snapshot/local.pem")).toBe(
    false,
  );
  const branch = "release/abgin-" + tag;
  const pull = {
    number: 42,
    title: `Update Website to Abgin ${version}`,
    body: `Core commit: \`${commit}\``,
    head: { ref: branch, repo: { id: 1480514377 } },
    base: { ref: "main", repo: { id: 1480514377 } },
    user: { login: "abgin-website-bot[bot]" },
  };
  expect(matchesReleasePull(pull, branch, version, commit)).toBe(true);
  expect(matchesReleasePull(pull, branch, version, "4".repeat(40))).toBe(false);
});
