import { createHash } from "node:crypto";
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { verifyPackageInstall } from "../../scripts/framework.mjs";
import {
  isReleaseUpdatePath,
  mergeReleasePull,
  matchesReleasePull,
} from "../../scripts/sync/deliver-npm-release.mjs";
import { newerStable } from "../../scripts/documents.mjs";
import { correctsVersion } from "../../scripts/sync/registry-release.mjs";
import {
  readPublication,
  readPublicationEvent,
  verifyPublication,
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

test("the tagged release and successful exact publish job bind every npm package", async () => {
  const authenticated = await verifyPublication(
    readPublicationEvent(dispatch()),
    fetchReads(observations()),
  );
  expect(authenticated.receipt).toEqual(receipt());
});

test("the published receipt reaches artifact verification without copying tag API fields", async () => {
  const { receipt: publication, receiptJson } = await verifyPublication(
    readPublicationEvent(dispatch()),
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
  expect(() => readPublicationEvent(dispatch(partial))).toThrow(/every Abgin package/);
});

test("a release may bring new packages", () => {
  const add = (name) => {
    const records = receipt();
    records.packages.push({ ...records.packages[0], name });
    const [entry] = records.packages.slice(-1);
    entry.tarball = `https://registry.npmjs.org/${name}/-/${name.split("/")[1]}-${version}.tgz`;
    return () => readPublicationEvent(dispatch(records)).receipt.packages.map(({ name }) => name);
  };
  expect(add("@abgin/widgets")()).toContain("@abgin/widgets");
  for (const name of ["@abgin/core", "@other/widgets", "@abgin/../x"])
    expect(add(name), name).toThrow(/every Abgin package/);
});

test("failing publication, another tag and different registry bytes stop preparation", async () => {
  const failed = observations();
  failed.get(attempt + "/jobs?per_page=100").jobs[0].conclusion = "failure";
  await expect(
    verifyPublication(readPublicationEvent(dispatch()), fetchReads(failed)),
  ).rejects.toThrow(/has not succeeded/);

  const tagged = (change) => {
    const read = observations();
    change(
      read.get(`${coreApi}/git/ref/tags/${tag}`),
      read.get(`${coreApi}/git/tags/${tagObject}`),
    );
    return verifyPublication(readPublicationEvent(dispatch()), fetchReads(read));
  };
  await expect(
    tagged((_, named) => {
      named.verification = { verified: false, reason: "unsigned" };
    }),
  ).resolves.toBeTruthy();
  await expect(
    tagged((ref) => {
      ref.object = { type: "commit", sha: commit };
    }),
  ).resolves.toBeTruthy();
  await expect(
    tagged((_, named) => {
      named.verification = { verified: false, reason: "bad_email" };
    }),
  ).rejects.toThrow(/signature/);
  await expect(
    tagged((ref) => {
      ref.object = { type: "commit", sha: tree };
    }),
  ).rejects.toThrow(/different commit/);

  const different = observations();
  different.get(`https://registry.npmjs.org/@abgin%2fcore/${version}`).dist.integrity =
    "unexpected";
  await expect(
    verifyPublication(readPublicationEvent(dispatch()), fetchReads(different)),
  ).rejects.toThrow(/registry metadata differs/);
});

test("a correction takes the place of its version, and a new version keeps the older one", () => {
  expect(correctsVersion("0.5.1", "0.5.0")).toBe(true);
  expect(correctsVersion("0.6.0", "0.5.1")).toBe(false);
  expect(correctsVersion("1.5.0", "0.5.0")).toBe(false);
});

test("repeat versions stay in place and delivery protects the change scope", () => {
  expect(newerStable("1.2.10", "1.2.9")).toBe(true);
  expect(newerStable("1.2.9", "1.2.9")).toBe(false);
  expect(newerStable("0.9.9", "1.0.0")).toBe(false);
  for (const path of [
    "documentation-contexts/v1-2-2/framework.lock.json",
    "documents/pages/card/1.3.0.json",
    "documents/pages/card/1.3.0.demo.js",
    "documents/pictures/tulips.jpg",
    "documents/releases/1.3.0.json",
    "documents/changelog/1.3.0.json",
  ])
    expect(isReleaseUpdatePath(path), path).toBe(true);
  // The texts of an older version come from its commit again, so they are never stored twice.
  expect(
    isReleaseUpdatePath("documentation-contexts/v1-2-2/content-snapshot/installation.md"),
  ).toBe(false);
  expect(isReleaseUpdatePath("documents/pages/card/next.json")).toBe(false);
  expect(isReleaseUpdatePath("documents/changelog/next.json")).toBe(false);
  expect(isReleaseUpdatePath("documents/../package.json")).toBe(false);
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

test("a release pull request is merged when GitHub allows it", async () => {
  const waits = [];
  const merge = (answers, attempts = 5) => {
    const asked = [];
    const send = async (path, { merge_method: method, sha }) => {
      asked.push(`${path} ${method} ${sha}`);
      return answers.shift() ?? { status: 405, message: "Required status check is expected." };
    };
    const wait = async () => waits.push(1);
    return { asked, done: mergeReleasePull(send, 42, commit, { wait, attempts }) };
  };
  const pending = { status: 405, message: "Required status check is expected." };
  const checks = merge([pending, pending, { status: 200 }]);
  await checks.done;
  expect(checks.asked).toEqual(Array(3).fill(`/pulls/42/merge squash ${commit}`));
  expect(waits).toHaveLength(2);

  const other = merge([
    { status: 405, message: "Squash merges are not allowed on this repository." },
    { status: 200 },
  ]);
  await other.done;
  expect(other.asked.at(-1)).toContain(" merge ");
  await expect(merge([{ status: 409, message: "Head branch was modified." }]).done).rejects.toThrow(
    /did not merge/,
  );
  await expect(merge([], 2).done).rejects.toThrow(/by hand/);
});

test("a release is found without its message, and then checked like one", async () => {
  const read = observations();
  const names = receipt().packages.map(({ name }) => name);
  const runs = `${coreApi}/actions/workflows/439709868/runs?event=release&branch=${tag}&per_page=10`;
  read.set(`${coreApi}/releases/latest`, read.get(`${coreApi}/releases/99`));
  // The second attempt sent the message again after publishing had worked in the first.
  read.set(runs, { workflow_runs: [{ id: runId, run_attempt: runAttempt + 1 }] });
  read.set(`${coreApi}/actions/runs/${runId}/attempts/${runAttempt + 1}/jobs?per_page=100`, {
    jobs: [{ name: "notify-website", conclusion: "failure" }],
  });
  for (const name of names)
    read.set(`https://registry.npmjs.org/-/package/${name.replace("/", "%2f")}/dist-tags`, {
      latest: version,
    });
  const list = names.map((name) => `  { directory: "x", name: "${name}" },`).join("\n");
  const fetcher = async (url) =>
    url ===
    `https://raw.githubusercontent.com/${core.full_name}/${commit}/tools/release-packages.ts`
      ? new Response(list)
      : fetchReads(read)(url);

  const found = await readPublication({}, fetcher);
  expect(found.receipt).toEqual(receipt());
  expect((await verifyPublication(found, fetcher)).receipt).toEqual(receipt());

  read.get(attempt + "/jobs?per_page=100").jobs[0].conclusion = "failure";
  read.set(`${coreApi}/actions/runs/${runId}/attempts/1/jobs?per_page=100`, { jobs: [] });
  read.set(`${coreApi}/actions/runs/${runId}/attempts/2/jobs?per_page=100`, { jobs: [] });
  expect(await readPublication({}, fetcher)).toBeUndefined();
});
