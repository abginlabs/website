import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import { previewDelivery, rehearseDelivery } from "../../scripts/sync/delivery.mjs";
import {
  commandEnv,
  createProposal,
  gitText,
  privateSyncPath,
  publishProposal,
  validateProposalChanges,
} from "../../scripts/sync/proposal.mjs";

const scratch = [];
const pin = (value) => value.repeat(40);
const digest = (value) => value.repeat(64);

vi.setConfig({ testTimeout: 45_000 });

function fixture() {
  const parent = mkdtempSync(join(tmpdir(), "abgin-proposal-unit-"));
  scratch.push(parent);
  const root = join(parent, "checkout");
  mkdirSync(root);
  gitText(root, "init", "-q");
  writeFileSync(join(root, "framework.lock.json"), "{}\n");
  gitText(root, "add", "framework.lock.json");
  gitText(
    root,
    "-c",
    "user.name=Website Fixture",
    "-c",
    "user.email=fixture@example.invalid",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-qm",
    "Smoke fixture",
  );
  const base = gitText(root, "rev-parse", "HEAD");
  const baseTree = gitText(root, "rev-parse", "HEAD^{tree}");
  writeFileSync(join(root, "framework.lock.json"), '{"documentation":"updated"}\n');
  const verified = {
    manifestDigest: digest("a"),
    source: { runId: "1000", runAttempt: 1 },
    manifest: {
      handoffId: digest("b"),
      mode: "documentation",
      frameworkVersion: "0.1.0",
      packageSource: { revision: pin("c") },
      documentation: {
        previous: { revision: pin("d") },
        proposed: { revision: pin("e") },
        changedPaths: ["docs/components/button.md"],
      },
    },
  };
  return { root, parent, base, baseTree, verified };
}

afterEach(() => {
  for (const root of scratch.splice(0)) rmSync(root, { recursive: true, force: true });
});

test("keeps synchronization output outside public paths, including linked parents", () => {
  const { root, parent } = fixture();
  const review = join(root, ".review");
  const publicRoot = join(root, "public");
  const outside = join(parent, "storage");
  mkdirSync(review);
  mkdirSync(publicRoot);
  mkdirSync(outside);
  symlinkSync(outside, join(publicRoot, "outside"), "junction");
  symlinkSync(publicRoot, join(review, "public-link"), "junction");
  expect(privateSyncPath(root, join(review, "proposal"))).toMatch(/[\\/]\.review[\\/]proposal$/);
  expect(privateSyncPath(root, join(parent, "proposal"))).toMatch(/[\\/]proposal$/);
  expect(() => privateSyncPath(root, join(publicRoot, "outside", "proposal"))).toThrow(
    /outside public Website paths/,
  );
  expect(() => privateSyncPath(root, join(review, "public-link", "proposal"))).toThrow(
    /outside public Website paths/,
  );
});

test("forms a deterministic isolated patch and reuses an equivalent proposal", () => {
  const { root, parent, base, verified } = fixture();
  const one = createProposal(root, base, "candidate", verified, ["verify", "search:verify"]);
  const two = createProposal(root, base, "candidate", verified, ["verify", "search:verify"]);
  expect(two).toEqual(one);
  const out = join(parent, "proposal");
  expect(publishProposal(out, one).reused).toBe(false);
  expect(publishProposal(out, two).reused).toBe(true);
  expect(readFileSync(join(out, "changes.patch"), "utf8")).toContain("framework.lock.json");
  expect(previewDelivery(two)).toMatchObject({
    delivered: false,
    branch: "sync/candidate/" + digest("b"),
    pullRequest: {
      method: "POST",
      url: "https://api.github.com/repos/abginlabs/website/pulls",
    },
  });
  writeFileSync(join(out, "changes.patch"), "different");
  expect(() => publishProposal(out, two)).toThrow(/destination contains a different update/);
});

test("rejects unexpected executable source and changes to an unrelated version", () => {
  const { root, base } = fixture();
  writeFileSync(join(root, "unrelated.mjs"), "export {};\n");
  expect(() => validateProposalChanges(root, base, "candidate", "documentation")).toThrow(
    /unrelated.mjs/,
  );
  rmSync(join(root, "unrelated.mjs"));
  mkdirSync(join(root, "documentation-contexts/archived"), { recursive: true });
  writeFileSync(join(root, "documentation-contexts/archived/framework.lock.json"), "{}");
  expect(() => validateProposalChanges(root, base, "candidate", "documentation")).toThrow(
    /archived\/framework/,
  );
});

function mockDelivery(proposal, baseTree, scenario = {}) {
  const requests = [];
  let branch = scenario.unrelatedBranch ? pin("f") : null;
  let pull = null;
  let commit = null;
  let baseCalls = 0;
  let rejectPull = scenario.rejectPull;
  const readyTree = proposal.tree;
  async function transport(item) {
    requests.push(item);
    const url = new URL(item.url);
    const path = url.pathname.replace("/repos/abginlabs/website", "");
    const status = (status, body) => ({ status, body });
    if (item.method === "GET") {
      if (path === "/git/ref/heads/main") {
        baseCalls++;
        return status(200, {
          object: { sha: baseCalls > 1 && scenario.stale ? pin("f") : proposal.base },
        });
      }
      if (path === "/git/ref/heads/" + proposal.branch)
        return branch ? status(200, { object: { sha: branch } }) : status(404);
      if (path === "/git/commits/" + proposal.base) return status(200, { tree: { sha: baseTree } });
      if (path === "/git/commits/" + branch) return status(200, commit);
      if (path === "/pulls") return status(200, pull ? [pull] : []);
    }
    if (path === "/git/blobs") {
      const bytes = Buffer.from(item.body.content, "base64");
      const sha = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
      return status(201, { sha });
    }
    if (path === "/git/trees") return status(201, { sha: scenario.badTree ? pin("f") : readyTree });
    if (path === "/git/commits") {
      commit = {
        message: item.body.message,
        tree: { sha: item.body.tree },
        parents: [{ sha: item.body.parents[0] }],
      };
      return status(201, { sha: pin("a") });
    }
    if (path === "/git/refs") {
      branch = item.body.sha;
      return status(201);
    }
    if (path === "/pulls") {
      if (rejectPull) {
        rejectPull = false;
        return status(403);
      }
      pull = {
        body: item.body.body,
        head: { ref: item.body.head, sha: branch },
        base: { ref: item.body.base },
      };
      return status(201, pull);
    }
    throw new Error("Unexpected request " + path);
  }
  return { requests, transport };
}

test("constructs exact mock Git and pull requests, then reuses the owned branch and draft", async () => {
  const { root, base, baseTree, verified } = fixture();
  const proposal = createProposal(root, base, "candidate", verified, ["verify"]);
  const mock = mockDelivery(proposal, baseTree);
  await expect(rehearseDelivery(proposal, mock.transport)).resolves.toMatchObject({
    reused: false,
    delivered: false,
  });
  await expect(rehearseDelivery(proposal, mock.transport)).resolves.toMatchObject({
    reused: true,
    delivered: false,
  });
  const posts = mock.requests
    .filter(({ method }) => method === "POST")
    .map(({ url }) => new URL(url).pathname.split("/").at(-1));
  expect(posts).toEqual(["blobs", "trees", "commits", "refs", "pulls"]);
  const pullLookup = mock.requests
    .map(({ url }) => new URL(url))
    .find(({ pathname, search }) => pathname.endsWith("/pulls") && search);
  expect(pullLookup.searchParams.get("head")).toBe("abginlabs:" + proposal.branch);
  await expect(rehearseDelivery({ ...proposal }, mock.transport)).rejects.toThrow(
    /verified during this run/,
  );
});

test("contains a denied pull request and retries without replacing the branch", async () => {
  const { root, base, baseTree, verified } = fixture();
  const proposal = createProposal(root, base, "candidate", verified, ["verify"]);
  const mock = mockDelivery(proposal, baseTree, { rejectPull: true });
  await expect(rehearseDelivery(proposal, mock.transport)).rejects.toThrow(/HTTP 403/);
  await expect(rehearseDelivery(proposal, mock.transport)).resolves.toMatchObject({
    reused: false,
  });
  expect(
    mock.requests.filter(({ method, url }) => method === "POST" && url.endsWith("/git/refs")),
  ).toHaveLength(1);
});

test.each([
  [{ stale: true }, /base changed/],
  [{ unrelatedBranch: true }, /different proposal/],
  [{ badTree: true }, /tree differs/],
])(
  "blocks branch and pull request creation when the verification state changes %#",
  async (scenario, reason) => {
    const { root, base, baseTree, verified } = fixture();
    const proposal = createProposal(root, base, "candidate", verified, ["verify"]);
    const mock = mockDelivery(proposal, baseTree, scenario);
    await expect(rehearseDelivery(proposal, mock.transport)).rejects.toThrow(reason);
    expect(
      mock.requests.filter(({ method, url }) => method === "POST" && /\/(refs|pulls)$/.test(url)),
    ).toHaveLength(0);
  },
);

test("passes only approved environment keys to build commands", () => {
  const key = "ABGIN_SYNC_CORE_READ_TOKEN";
  const previous = process.env[key];
  process.env[key] = "fixture-secret";
  try {
    expect(commandEnv()).not.toHaveProperty(key);
    expect(commandEnv()).not.toHaveProperty("NODE_OPTIONS");
    expect(commandEnv()).toHaveProperty("ASTRO_TELEMETRY_DISABLED", "1");
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
});
