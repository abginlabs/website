import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  coreRepository,
  websiteOwner,
  websiteRepository,
  websiteRepositoryId,
} from "../repository-identity.mjs";
import { mintInstallationToken } from "./github-app-auth.mjs";
import {
  boundedRequest,
  discardResponse,
  githubApi,
  githubHeaders,
  readGitHubJson,
} from "./github-rest.mjs";
import { readPublication } from "./verify-npm-publication.mjs";

const websiteApi = `${githubApi}/repos/${websiteRepository}`;
const remote = `https://github.com/${websiteRepository}.git`;
const oid = /^[a-f0-9]{40}$/;
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const packageFiles = [
  "package.json",
  "package-lock.json",
  "framework.lock.json",
  "registry-publication.json",
  "documentation-versions.json",
  "src/scripts/site.ts",
  "src/styles/site.css",
];
const changedRoots = [...packageFiles, "content-snapshot", "documentation-contexts", "documents"];
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const git = (args, options = {}) =>
  execFileSync("git", ["--no-replace-objects", "-c", "core.hooksPath=/dev/null", ...args], {
    maxBuffer: 32 * 1024 * 1024,
    ...options,
  });
const gitText = (args, options) => git(args, options).toString("utf8").trim();

export function isReleaseUpdatePath(path) {
  if (packageFiles.includes(path)) return true;
  return (
    !path.split("/").some((part) => !part || part.startsWith(".")) &&
    !/\.(?:tgz|zip|pem|key)$/i.test(path) &&
    /^(?:content-snapshot\/[\w./-]+|documentation-contexts\/[a-z][a-z0-9-]*\/(?:framework\.lock\.json|registry-publication\.json|package(?:-lock)?\.json)|documents\/(?:pages\/[a-z][a-z0-9-]*\/\d+\.\d+\.\d+(?:\.demo\.js|\.json)|pictures\/[a-z0-9-]+\.jpg|(?:changelog|releases)\/\d+\.\d+\.\d+\.json))$/.test(
      path,
    )
  );
}

function assertStagedUpdate() {
  const paths = git(["diff", "--cached", "--no-renames", "--name-only", "-z"])
    .toString()
    .split("\0")
    .filter(Boolean);
  assert(
    paths.length && paths.every(isReleaseUpdatePath),
    "The release update contains unexpected paths",
  );
  const entries = gitText(["diff", "--cached", "--raw", "--no-renames"]);
  assert(
    entries.split("\n").every((line) => /^:(?:000000|100644) (?:000000|100644) /.test(line)),
    "Release update files must remain ordinary non-executable files",
  );
  git(["diff", "--cached", "--check"]);
}

function validate(metadata) {
  assert.equal(metadata.schemaVersion, 1);
  assert(oid.test(metadata.base) && oid.test(metadata.tree) && oid.test(metadata.coreCommit));
  assert(stable.test(metadata.version));
  assert.equal(metadata.tag, `v${metadata.version}`);
  assert(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(metadata.publishedAt));
  assert(
    [metadata.coreRunId, metadata.coreRunAttempt].every((id) => Number.isSafeInteger(id) && id > 0),
  );
  assert(
    [metadata.patchSha256, metadata.indexSourceDigest, metadata.receiptSha256].every((digest) =>
      /^[a-f0-9]{64}$/.test(digest),
    ),
  );
  return metadata;
}

function prepare(receiptPath, directory) {
  const receipt = json(receiptPath);
  assert.equal(receipt.repository, coreRepository);
  assert.equal(receipt.run.conclusion, "success");
  const receiptBytes = readFileSync(receiptPath);
  assert(receiptBytes.equals(readFileSync("registry-publication.json")));
  const index = json("dist/pagefind/integrity.json");
  // Git refuses a folder that doesn't exist, such as the older versions before there are any.
  const known = (path) => existsSync(path) || gitText(["ls-files", "--", path]) !== "";
  git(["add", "-A", "--", ...changedRoots.filter(known)]);
  assertStagedUpdate();
  const patch = git([
    "diff",
    "--cached",
    "--binary",
    "--full-index",
    "--no-ext-diff",
    "--no-renames",
  ]);
  const metadata = validate({
    schemaVersion: 1,
    base: gitText(["rev-parse", "HEAD"]),
    tree: gitText(["write-tree"]),
    version: receipt.version,
    tag: receipt.tag,
    coreCommit: receipt.commit,
    coreRunId: receipt.run.id,
    coreRunAttempt: receipt.run.attempt,
    publishedAt: receipt.publishedAt,
    receiptSha256: sha256(receiptBytes),
    indexSourceDigest: index.sourceDigest,
    patchSha256: sha256(patch),
  });
  writeFileSync(join(directory, "proposal.patch"), patch, { flag: "wx" });
  writeFileSync(join(directory, "proposal.json"), JSON.stringify(metadata, null, 2) + "\n", {
    flag: "wx",
  });
}

const proposalTitle = (version) => `Update Website to Abgin ${version}`;

export function matchesReleasePull(pull, branch, version, coreCommit) {
  return (
    pull?.title === proposalTitle(version) &&
    pull.user?.login === "abgin-website-bot[bot]" &&
    pull.head?.ref === branch &&
    pull.base?.ref === "main" &&
    pull.head.repo?.id === websiteRepositoryId &&
    pull.base.repo?.id === websiteRepositoryId &&
    typeof pull.body === "string" &&
    pull.body.split("\n").includes(`Core commit: \`${coreCommit}\``) &&
    Number.isSafeInteger(pull.number) &&
    pull.number > 0
  );
}

const mergeMethods = ["squash", "merge", "rebase"];

/**
 * Merges the pull request of a release. Its exact files were built and tested before it was opened, so nobody has to
 * look at it. GitHub answers 405 while a required check still runs, and for a way of merging that the repository
 * doesn't allow. `send` resolves to the status and the message of the answer.
 */
export async function mergeReleasePull(send, number, sha, { wait, attempts = 20 }) {
  const methods = [...mergeMethods];
  for (let attempt = 0; attempt < attempts;) {
    const { status, message = "" } = await send(`/pulls/${number}/merge`, {
      sha,
      merge_method: methods[0],
    });
    if (status === 200) return;
    assert.equal(status, 405, `GitHub did not merge PR #${number} (HTTP ${status}).`);
    if (/not allowed/i.test(message) && methods.length > 1) methods.shift();
    else {
      attempt++;
      await wait();
    }
  }
  throw new Error(`PR #${number} is ready, but its checks did not end in time. Merge it by hand.`);
}

async function deliver(directory) {
  assert(
    process.env.GITHUB_ACTIONS === "true" &&
      process.env.GITHUB_REPOSITORY === websiteRepository &&
      process.env.GITHUB_REPOSITORY_ID === String(websiteRepositoryId) &&
      process.env.GITHUB_REF === "refs/heads/main" &&
      ["repository_dispatch", "schedule", "workflow_dispatch"].includes(
        process.env.GITHUB_EVENT_NAME,
      ),
    "Release PR delivery is restricted to the official Website workflow",
  );
  const metadata = validate(json(join(directory, "proposal.json")));
  const { receipt, receiptJson } = await readPublication(json(process.env.GITHUB_EVENT_PATH));
  assert.deepEqual(
    [
      metadata.coreCommit,
      metadata.version,
      metadata.coreRunId,
      metadata.coreRunAttempt,
      metadata.receiptSha256,
    ],
    [receipt.commit, receipt.version, receipt.run.id, receipt.run.attempt, sha256(receiptJson)],
    "The built Website proposal differs from its authenticated dispatch",
  );
  const patch = readFileSync(join(directory, "proposal.patch"));
  assert.equal(sha256(patch), metadata.patchSha256);
  assert.equal(gitText(["rev-parse", "HEAD"]), metadata.base, "The prepared Website base differs");
  git(["apply", "--index", "--binary", "-"], { input: patch });
  assertStagedUpdate();
  assert.equal(
    gitText(["write-tree"]),
    metadata.tree,
    "The staged tree differs from the built Website",
  );
  assert.equal(sha256(git(["show", ":registry-publication.json"])), metadata.receiptSha256);
  const { token } = await mintInstallationToken({
    purpose: "websiteDelivery",
    privateKey: process.env.ABGIN_WEBSITE_BOT_PRIVATE_KEY,
  });
  async function github(path, { method = "GET", data, status = 200, allowMissing = false } = {}) {
    const response = await boundedRequest(fetch, websiteApi + path, {
      method,
      headers: { ...githubHeaders(token), "Content-Type": "application/json" },
      ...(data && { body: JSON.stringify(data) }),
    });
    if (allowMissing && response?.status === 404) {
      await discardResponse(response);
      return null;
    }
    if (response?.status !== status) {
      await discardResponse(response);
      throw new Error(
        `The GitHub PR operation returned HTTP ${response?.status ?? "unavailable"}.`,
      );
    }
    return readGitHubJson(response);
  }
  async function sendMerge(path, data) {
    const response = await boundedRequest(fetch, websiteApi + path, {
      method: "PUT",
      headers: { ...githubHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    assert(response, "GitHub is unavailable.");
    const { message } = await readGitHubJson(response);
    return { status: response.status, message };
  }
  const merge = async (number, sha) => {
    await mergeReleasePull(sendMerge, number, sha, {
      wait: () => new Promise((done) => setTimeout(done, 15_000)),
    });
    console.log(`Merged Website PR #${number} for ${metadata.tag}.`);
  };
  const repo = await github("");
  assert(
    repo.id === websiteRepositoryId &&
      repo.full_name === websiteRepository &&
      repo.default_branch === "main",
  );
  const title = proposalTitle(metadata.version);
  const commit = gitText(["commit-tree", metadata.tree, "-p", metadata.base, "-m", title], {
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Abgin Website Bot",
      GIT_COMMITTER_NAME: "Abgin Website Bot",
      GIT_AUTHOR_EMAIL: "abgin-website-bot[bot]@users.noreply.github.com",
      GIT_COMMITTER_EMAIL: "abgin-website-bot[bot]@users.noreply.github.com",
      GIT_AUTHOR_DATE: metadata.publishedAt,
      GIT_COMMITTER_DATE: metadata.publishedAt,
    },
  });
  assert(oid.test(commit));
  const branch = `release/abgin-${metadata.tag}`;
  const query = new URLSearchParams({
    state: "all",
    head: `${websiteOwner}:${branch}`,
    base: "main",
  });
  const existing = await github("/pulls?" + query);
  assert(
    Array.isArray(existing) && existing.length <= 1,
    "Multiple pull requests already exist for this release",
  );
  if (existing.length) {
    assert(
      matchesReleasePull(existing[0], branch, metadata.version, metadata.coreCommit),
      "The release branch belongs to a different PR",
    );
    const [{ number, state, head }] = existing;
    console.log(`Reused Website PR #${number} for ${metadata.tag}.`);
    // An earlier run opened it, and stopped before it was merged.
    if (state === "open" && head.sha === commit) await merge(number, commit);
    return;
  }

  const base = await github("/git/ref/heads/main");
  assert.equal(base.object?.sha, metadata.base, "Website main advanced during verification");
  const ref = await github("/git/ref/heads/" + branch, { allowMissing: true });
  if (ref) {
    assert.equal(ref.object?.sha, commit, "The release branch already points to different changes");
  } else {
    try {
      git(
        [
          "push",
          `--force-with-lease=refs/heads/${branch}:`,
          remote,
          `${commit}:refs/heads/${branch}`,
        ],
        {
          stdio: "pipe",
          env: {
            ...process.env,
            GIT_CONFIG_COUNT: "1",
            GIT_CONFIG_KEY_0: "http.https://github.com/.extraheader",
            GIT_CONFIG_VALUE_0:
              "AUTHORIZATION: Basic " + Buffer.from("x-access-token:" + token).toString("base64"),
            GIT_TERMINAL_PROMPT: "0",
            GIT_TRACE: "0",
            GIT_TRACE_CURL: "0",
          },
        },
      );
    } catch {
      throw new Error("The scoped Website Bot could not create the release branch.");
    }
  }
  const body = [
    `Verified npm packages and tagged documentation for Abgin ${metadata.version}.`,
    "",
    `Core commit: \`${metadata.coreCommit}\``,
    `Publication: https://github.com/${coreRepository}/actions/runs/${metadata.coreRunId}/attempts/${metadata.coreRunAttempt}`,
    `Verified Website tree: \`${metadata.tree}\``,
    `Rebuilt Pagefind source digest: \`${metadata.indexSourceDigest}\``,
    `Website verification: https://github.com/${websiteRepository}/actions/runs/${process.env.GITHUB_RUN_ID}`,
  ].join("\n");
  const pull = await github("/pulls", {
    method: "POST",
    status: 201,
    data: { title, body, head: branch, base: "main", maintainer_can_modify: false },
  });
  assert(
    matchesReleasePull(pull, branch, metadata.version, metadata.coreCommit),
    "GitHub returned an unrelated PR",
  );
  assert.equal(pull.head.sha, commit);
  console.log(`Opened Website PR #${pull.number} for ${metadata.tag}.`);
  await merge(pull.number, commit);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, input, output, ...extra] = process.argv.slice(2);
  assert(
    input && !extra.length,
    "Pass prepare <receipt> <proposal directory> or deliver <proposal directory>.",
  );
  if (action === "prepare" && output) prepare(input, output);
  else if (action === "deliver" && !output) await deliver(input);
  else throw new Error("Unknown release update operation");
}
