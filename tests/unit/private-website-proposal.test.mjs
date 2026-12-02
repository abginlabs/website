import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import { deliverPrivateProposal } from "../../scripts/sync/delivery.mjs";
import {
  archivePreparedProposal,
  authorizePrivateProposal,
  inspectProposalArchive,
} from "../../scripts/sync/proposal-archive.mjs";
import {
  commandEnv,
  createProposal,
  gitText,
  publishProposal,
  reconstructProposal,
  sha256,
} from "../../scripts/sync/proposal.mjs";

const scratch = [];
const digest = (value) => value.repeat(64);
const oid = (value) => value.repeat(40);
const api = "https://api.github.com/repos";
const store = api + "/abginlabs/artifacts";
const site = api + "/abginlabs/website";
const repository = { id: 1480514377, full_name: "abginlabs/website", private: false };

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "abgin-private-proposal-"));
  scratch.push(root);
  gitText(root, "init", "-q");
  writeFileSync(join(root, "framework.lock.json"), "{}\n");
  writeFileSync(
    join(root, "documentation-versions.json"),
    '{"versions":[{"id":"candidate","root":"."}]}\n',
  );
  gitText(root, "add", ".");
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
  const proposal = createProposal(
    root,
    base,
    "candidate",
    {
      manifestDigest: digest("a"),
      source: { runId: "1000", runAttempt: 1 },
      manifest: {
        handoffId: digest("b"),
        mode: "documentation",
        frameworkVersion: "0.1.0",
        packageSource: { revision: oid("c") },
        documentation: {
          previous: { revision: oid("d") },
          proposed: { revision: oid("e") },
          changedPaths: ["docs/components/button.md"],
        },
      },
    },
    ["verify"],
  );
  const directory = join(root, "exported");
  publishProposal(directory, proposal);
  const scope = { runId: "1001", runAttempt: 2, workflowRevision: base };
  const { bytes } = archivePreparedProposal(root, directory, scope);
  const reference = {
    schemaVersion: 1,
    kind: "proposal",
    sourceRepository: "abginlabs/website",
    sourceRepositoryId: 1480514377,
    runId: scope.runId,
    runAttempt: scope.runAttempt,
    contextId: "candidate",
    sha256: sha256(bytes),
    bytes: bytes.length,
    storageRepository: "abginlabs/artifacts",
    storageRepositoryId: 1480541331,
    releaseId: 77,
    assetId: 88,
  };
  const approvalBytes = Buffer.from(
    JSON.stringify({
      schemaVersion: 1,
      proposalDigest: proposal.proposalDigest,
      artifactReference: reference,
      workflowRevision: base,
    }),
  );
  return { root, directory, base, baseTree, proposal, bytes, reference, approvalBytes, scope };
}

afterEach(() => {
  for (const root of scratch.splice(0)) rmSync(root, { recursive: true, force: true });
  vi.unstubAllEnvs();
});

function mockRead({ bytes, reference, base }, overrides = {}) {
  const label = "abgin-v1:proposal:1480514377:1001:2:candidate";
  const url = store + "/releases/assets/88";
  const metadata = {
    id: 88,
    state: "uploaded",
    label,
    size: bytes.length,
    url,
    digest: "sha256:" + reference.sha256,
    name: "abgin-proposal-" + sha256(label) + "-" + reference.sha256 + ".zip",
  };
  return vi.fn(async (endpoint, options) => {
    if (endpoint === store)
      return Response.json({
        id: 1480541331,
        full_name: "abginlabs/artifacts",
        private: true,
        visibility: "private",
        owner: { id: 361495394 },
      });
    if (endpoint === store + "/releases/77/assets?per_page=100&page=1")
      return Response.json([metadata]);
    if (endpoint === url && options.headers.Accept === "application/octet-stream")
      return new Response(bytes);
    if (endpoint === url) return Response.json(metadata);
    if (endpoint === site + "/actions/runs/1001/attempts/2")
      return Response.json({
        id: 1001,
        run_attempt: 2,
        workflow_id: 438123875,
        head_sha: base,
        head_branch: "main",
        path: ".github/workflows/website-sync.yml",
        event: "repository_dispatch",
        status: "completed",
        conclusion: "success",
        repository,
        head_repository: repository,
        ...overrides,
      });
    throw new Error("Unexpected production fetch in mock fixture.");
  });
}

function mockDelivery({ proposal, base, baseTree }) {
  let branch = null;
  let commit = null;
  let pull = null;
  return vi.fn(async (endpoint, options) => {
    const url = new URL(endpoint);
    const path = url.pathname.slice("/repos/abginlabs/website".length);
    const body = options.body && JSON.parse(options.body);
    if (options.method === "GET") {
      if (path === "") return Response.json(repository);
      if (path === "/git/ref/heads/main") return Response.json({ object: { sha: base } });
      if (path === "/git/ref/heads/" + proposal.branch) {
        return branch
          ? Response.json({ object: { sha: branch } })
          : new Response(null, { status: 404 });
      }
      if (path === "/git/commits/" + base) return Response.json({ tree: { sha: baseTree } });
      if (path === "/git/commits/" + branch) return Response.json(commit);
      if (path === "/pulls") return Response.json(pull ? [pull] : []);
    }
    if (options.method === "POST") {
      const created = (data) => Response.json(data, { status: 201 });
      if (path === "/git/blobs") {
        const content = Buffer.from(body.content, "base64");
        return created({
          sha: createHash("sha1").update(`blob ${content.length}\0`).update(content).digest("hex"),
        });
      }
      if (path === "/git/trees") return created({ sha: proposal.tree });
      if (path === "/git/commits") {
        commit = {
          message: body.message,
          tree: { sha: body.tree },
          parents: [{ sha: body.parents[0] }],
        };
        return created({ sha: oid("f") });
      }
      if (path === "/git/refs") {
        expect(body.ref).toBe("refs/heads/" + proposal.branch);
        branch = body.sha;
        throw new Error("Response lost after branch creation");
      }
      if (path === "/pulls") {
        pull = {
          ...body,
          number: 7,
          state: "open",
          user: { login: "abgin-website-bot[bot]" },
          head: { ref: body.head, sha: branch, repo: repository },
          base: { ref: body.base, sha: base, repo: repository },
        };
        throw new Error("Response lost after draft creation");
      }
    }
    throw new Error("Unexpected Website operation in mock fixture.");
  });
}

test("reconstructs the exact serialized tree and rejects corrupt and unauthorized paths", () => {
  const { root, proposal, bytes, reference, directory, scope } = fixture();
  expect(archivePreparedProposal(root, directory, scope).bytes.equals(bytes)).toBe(true);
  expect(inspectProposalArchive(root, bytes, reference).proposal).toEqual(proposal);
  const damaged = Buffer.from(bytes);
  damaged[0] ^= 1;
  expect(() => inspectProposalArchive(root, damaged, reference)).toThrow(/size or digest/);
  const patch = readFileSync(join(directory, "changes.patch"));
  const changed = {
    ...proposal,
    changes: [{ ...proposal.changes[0], path: ".github/workflows/verify.yml" }],
  };
  delete changed.proposalDigest;
  changed.proposalDigest = sha256(JSON.stringify(changed));
  expect(() => reconstructProposal(root, changed, patch)).toThrow(/unauthorized Website path/);
}, 45_000);

test("reconstructs only authorized production preparations and reuses an ambiguous draft", async () => {
  const made = fixture();
  const { root, approvalBytes } = made;
  const fetcher = mockRead(made);
  const input = {
    root,
    approvalBytes,
    approvalSha256: sha256(approvalBytes),
    artifactToken: "fixture-artifact-reader",
    websiteReadToken: "fixture-website-reader",
    fetcher,
  };
  await expect(authorizePrivateProposal({ ...input, approvalSha256: digest("0") })).rejects.toThrow(
    /configured SHA-256/,
  );
  expect(fetcher).not.toHaveBeenCalled();
  await expect(
    authorizePrivateProposal({ ...input, fetcher: mockRead(made, { conclusion: "failure" }) }),
  ).rejects.toThrow(/successful reviewed preparation/);
  const approved = await authorizePrivateProposal(input);
  const transport = mockDelivery(made);
  const delivery = { token: "fixture-website-bot", fetcher: transport };
  await expect(deliverPrivateProposal({ ...approved }, delivery)).rejects.toThrow(
    /independently approved/,
  );
  for (let attempt = 0; attempt < 2; attempt++) {
    await expect(deliverPrivateProposal(approved, delivery)).resolves.toMatchObject({
      reused: true,
      delivered: true,
      pullRequestNumber: 7,
    });
  }
  const posted = transport.mock.calls
    .filter(([, options]) => options.method === "POST")
    .map(([url]) => url);
  expect(posted.filter((url) => url.endsWith("/pulls"))).toHaveLength(1);
  expect(posted.filter((url) => url.endsWith("/git/refs"))).toHaveLength(1);
  expect(
    transport.mock.calls.some(([, options]) => ["PATCH", "DELETE"].includes(options.method)),
  ).toBe(false);
}, 45_000);

test("excludes all synchronization credentials from the build environment", () => {
  for (const key of [
    "ABGIN_ARTIFACT_READER_PRIVATE_KEY",
    "ABGIN_ARTIFACT_WRITER_PRIVATE_KEY",
    "ABGIN_WEBSITE_BOT_PRIVATE_KEY",
  ]) {
    vi.stubEnv(key, "test-fixture-only");
    expect(commandEnv()).not.toHaveProperty(key);
  }
});
