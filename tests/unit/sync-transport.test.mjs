import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { coreRepositoryId } from "../../scripts/repository-identity.mjs";
import {
  coreRepository,
  coreWorkflowPath,
  downloadTrustedArchive,
  retrieveHandoffArtifact,
  validateDispatchPayload,
  validateHostedTrust,
} from "../../scripts/sync/transport.mjs";

const bytes = Buffer.from("synthetic transport bytes");
const trustedDigest = createHash("sha256").update(bytes).digest("hex");
const signedStorage =
  "https://productionresultsa0.blob.core.windows.net/artifacts/candidate?sig=mock";
const trusted = {
  repositoryId: String(coreRepositoryId),
  workflowId: "456",
  workflowRevision: "a".repeat(40),
  runId: "789",
  runAttempt: 2,
  artifactId: "987",
  artifactSha256: trustedDigest,
  manifestDigest: "b".repeat(64),
  approvalId: "candidate.0-1-0",
  approvalSha256: "c".repeat(64),
};
const payload = {
  schemaVersion: 1,
  handoffId: "d".repeat(64),
  mode: "documentation",
  sourceRepository: coreRepository,
  sourceRunId: trusted.runId,
  artifactReference: { id: trusted.artifactId, sha256: trusted.artifactSha256 },
  manifestDigest: trusted.manifestDigest,
  frameworkVersion: "0.1.0",
  packageRevision: "e".repeat(40),
  documentationRevision: "f".repeat(40),
};
const token = "github_pat_mock_core_reader_only";
const now = () => Date.parse("2031-02-01T12:00:00Z");
const api = "https://api.github.com/repos/abginlabs/abgin/actions";
const urls = {
  run: `${api}/runs/789/attempts/2`,
  listing: `${api}/runs/789/artifacts?name=website-handoff-789-2&per_page=2`,
  metadata: `${api}/artifacts/987`,
  archive: `${api}/artifacts/987/zip`,
};
const repository = { id: coreRepositoryId, full_name: coreRepository, private: true };
const run = {
  id: 789,
  run_attempt: 2,
  workflow_id: 456,
  path: coreWorkflowPath + "@main",
  name: "Prepare Website handoff",
  head_branch: "main",
  head_sha: trusted.workflowRevision,
  repository,
  head_repository: repository,
  event: "workflow_dispatch",
  status: "completed",
  conclusion: "success",
};
const artifact = {
  id: 987,
  name: "website-handoff-789-2",
  size_in_bytes: bytes.length,
  expires_at: "2031-02-02T00:00:00Z",
  expired: false,
  digest: "sha256:" + trustedDigest,
  workflow_run: {
    id: 789,
    repository_id: coreRepositoryId,
    head_repository_id: coreRepositoryId,
    head_branch: "main",
    head_sha: trusted.workflowRevision,
  },
};

function fixture(override = {}) {
  const normal = {
    [urls.run]: () => Response.json(run),
    [urls.listing]: () => Response.json({ total_count: 1, artifacts: [artifact] }),
    [urls.metadata]: () => Response.json(artifact),
    [urls.archive]: () => Response.redirect(signedStorage),
    [signedStorage]: () => new Response(bytes),
    ...override,
  };
  return vi.fn(async (url, init) => {
    if (!normal[url]) throw new Error("Unexpected request.");
    return normal[url](init);
  });
}

function retrieve(fetcher, options = {}) {
  return retrieveHandoffArtifact({ payload, trust: trusted, token, fetcher, now, ...options });
}

describe("Core dispatch and protected input", () => {
  it("accepts schema 1 with a candidate or prerelease version", () => {
    expect(validateDispatchPayload(payload)).toEqual(payload);
    expect(
      validateDispatchPayload({ ...payload, frameworkVersion: "1.2.3-beta.42" }).frameworkVersion,
    ).toBe("1.2.3-beta.42");
    const trust = { ...trusted, publicationSha256: "1".repeat(64) };
    expect(validateHostedTrust(trust)).toEqual(trust);
  });

  it.each([
    ["schemaVersion", 2],
    ["sourceRunId", "0"],
    ["sourceRepository", "some-other/core"],
    ["sourceRepository", "mrezdev/abgin"],
    ["sourceRepository", "abginlabs/website"],
    ["mode", "publish"],
    ["handoffId", "A".repeat(64)],
    ["manifestDigest", "b".repeat(64) + "\n"],
    ["frameworkVersion", "1.2.3-beta.01"],
    ["documentationRevision", "main"],
    ["artifactReference", { id: "987", sha256: trustedDigest, url: "https://unexpected.invalid" }],
    ["targetRepository", "some-other/website"],
  ])("rejects an invalid %s property", (field, value) => {
    expect(() => validateDispatchPayload({ ...payload, [field]: value })).toThrow();
  });

  it("rejects extra trust fields and unsupported attempt types", () => {
    expect(() => validateHostedTrust({ ...trusted, mode: "documentation" })).toThrow(/unexpected/);
    expect(() => validateHostedTrust({ ...trusted, runAttempt: "2" })).toThrow(/attempt/);
    expect(() =>
      validateHostedTrust({ ...trusted, approvalSha256: "provided by dispatch" }),
    ).toThrow(/digest/);
  });

  it("requires the verified numeric Core repository identity", () => {
    expect(() => validateHostedTrust({ ...trusted, repositoryId: "123" })).toThrow(
      "Trusted Core repository ID differs",
    );
  });
});

describe("read-only hosted artifact retrieval", () => {
  it("binds the run, attempt and artifact before retrieving from signed storage without credentials", async () => {
    const fetcher = fixture();
    const result = await retrieve(fetcher);
    expect(result).toEqual({
      bytes,
      source: {
        repository: coreRepository,
        repositoryId: String(coreRepositoryId),
        runId: "789",
        runAttempt: 2,
        artifactId: "987",
        workflowRevision: trusted.workflowRevision,
      },
    });
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual([...Object.values(urls), signedStorage]);
    for (const [url, options] of fetcher.mock.calls) {
      expect(options.redirect).toBe("manual");
      expect(options.method).toBe("GET");
      expect(options.credentials).toBe("omit");
      if (url === signedStorage) {
        expect(Object.keys(options.headers).join(" ")).not.toMatch(/authorization|cookie/i);
        expect(options.headers["X-GitHub-Api-Version"]).toBeUndefined();
      } else {
        expect(options.headers.Authorization).toBe("Bearer " + token);
      }
    }
  });

  it("rejects release, wrong attempt artifacts and untrusted digest before making a request", async () => {
    const fetcher = fixture();
    await expect(retrieve(fetcher, { payload: { ...payload, mode: "release" } })).rejects.toThrow(
      /live publication/,
    );
    await expect(
      retrieve(fetcher, { payload: { ...payload, manifestDigest: "0".repeat(64) } }),
    ).rejects.toThrow(/protected/);
    await expect(retrieve(fetcher, { trust: { ...trusted, artifactId: "321" } })).rejects.toThrow(
      /protected/,
    );
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([
    [{ workflow_id: 654 }, /workflow identity/],
    [{ path: ".github/workflows/other.yml" }, /workflow identity/],
    [{ head_sha: "1".repeat(40) }, /revision/],
    [{ head_branch: "feature" }, /event/],
    [{ event: "pull_request" }, /event/],
    [{ run_attempt: 1 }, /attempt/],
    [{ conclusion: "failure" }, /successfully/],
    [{ status: "in_progress" }, /successfully/],
    [{ head_repository: { ...repository, id: 999 } }, /repository identity/],
  ])("rejects unapproved run metadata %o", async (changes, message) => {
    const fetcher = fixture({ [urls.run]: () => Response.json({ ...run, ...changes }) });
    await expect(retrieve(fetcher)).rejects.toThrow(message);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it.each([
    [{ name: "website-handoff-789-1" }, /approved run and attempt/],
    [{ workflow_run: { ...artifact.workflow_run, id: 654 } }, /approved run and attempt/],
    [{ digest: "sha256:" + "0".repeat(64) }, /protected record/],
    [{ expired: true }, /expired/],
    [{ expires_at: "2030-01-01T00:00:00Z" }, /expired/],
    [{ size_in_bytes: 101 * 1024 * 1024 }, /size/],
  ])("rejects inconsistent artifact metadata %o", async (changes, message) => {
    const fetcher = fixture({ [urls.metadata]: () => Response.json({ ...artifact, ...changes }) });
    await expect(retrieve(fetcher)).rejects.toThrow(message);
    expect(fetcher.mock.calls.map(([url]) => url)).not.toContain(urls.archive);
  });

  it("rejects duplicate names and a missing artifact for the authenticated run", async () => {
    for (const artifacts of [[], [artifact, artifact]]) {
      const fetcher = fixture({
        [urls.listing]: () => Response.json({ total_count: artifacts.length, artifacts }),
      });
      await expect(retrieve(fetcher)).rejects.toThrow(/one matching attempt artifact/);
      expect(fetcher).toHaveBeenCalledTimes(2);
    }
  });

  it("refuses off-platform redirects and never follows a redirect from storage", async () => {
    const fetcher = fixture({
      [urls.archive]: () => Response.redirect("https://malicious.test/private?sig=mock-secret"),
    });
    await expect(retrieve(fetcher)).rejects.toThrow(/approved GitHub storage/);
    expect(fetcher).toHaveBeenCalledTimes(4);
    const chained = fixture({
      [signedStorage]: () => Response.redirect("https://somewhere.test/download"),
    });
    await expect(retrieve(chained)).rejects.toThrow(/302/);
    expect(chained).toHaveBeenCalledTimes(5);
  });

  it("retries bounded transient errors and truncated downloads, and preserves deterministic failures", async () => {
    let attempts = 0;
    let downloads = 0;
    const fetcher = fixture({
      [urls.run]: () =>
        ++attempts < 3
          ? new Response("", { status: 503, headers: { "Retry-After": "0" } })
          : Response.json(run),
      [signedStorage]: () => new Response(++downloads === 1 ? bytes.subarray(0, -1) : bytes),
    });
    await expect(retrieve(fetcher)).resolves.toMatchObject({ bytes });
    expect(attempts).toBe(3);
    expect(downloads).toBe(2);

    const changed = fixture({ [signedStorage]: () => new Response(Buffer.alloc(bytes.length)) });
    await expect(retrieve(changed)).rejects.toThrow(/SHA-256/);
    expect(
      changed.mock.calls.map(([url]) => url).filter((url) => url === signedStorage),
    ).toHaveLength(1);
    const denied = fixture({ [urls.run]: () => new Response("", { status: 401 }) });
    await expect(retrieve(denied)).rejects.toThrow(/401/);
    expect(denied).toHaveBeenCalledTimes(1);
    const rateLimited = fixture({
      [urls.run]: () => new Response("", { status: 429, headers: { "Retry-After": "60" } }),
    });
    await expect(retrieve(rateLimited)).rejects.toThrow(/429/);
    expect(rateLimited).toHaveBeenCalledTimes(1);
  });
});

it("bounds protected retained downloads and rejects redirects, wrong hashes and excess response lengths", async () => {
  const fetcher = vi.fn(async () => new Response(bytes));
  const url = "https://independently-approved.test/archive.zip";
  await expect(downloadTrustedArchive(url, trustedDigest, { fetcher })).resolves.toEqual(bytes);
  expect(fetcher.mock.calls[0][1].headers.Authorization).toBeUndefined();
  await expect(downloadTrustedArchive(url, trustedDigest, { fetcher, limit: 3 })).rejects.toThrow(
    /size limit/,
  );
  await expect(downloadTrustedArchive(url, "0".repeat(64), { fetcher })).rejects.toThrow(/SHA-256/);
  await expect(
    downloadTrustedArchive(url, trustedDigest, {
      fetcher: async () => Response.redirect("https://unexpected.invalid/archive.zip"),
    }),
  ).rejects.toThrow(/302/);
});
