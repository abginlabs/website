import { afterEach, describe, expect, it, vi } from "vitest";
import { candidateStatus } from "../../scripts/content-source.mjs";
import { validateFrameworkLock, verifyCandidate } from "../../scripts/framework.mjs";
import { coreGitUrl, coreRepositoryId } from "../../scripts/repository-identity.mjs";

function reference() {
  const version = "0.1.0";
  const revision = "a".repeat(40);
  const tree = "b".repeat(40);
  const names = [
    "abgin",
    "@abgin/core",
    "@abgin/css",
    "@abgin/glass",
    "@abgin/tailwind",
    "@abgin/ui",
  ];
  const sha512 = "c".repeat(128);
  const hashes = {
    sha256: "d".repeat(64),
    sha512,
    integrity: `sha512-${Buffer.from(sha512, "hex").toString("base64")}`,
  };
  return {
    frameworkVersion: version,
    releaseStatus: candidateStatus,
    sourceRepository: coreGitUrl,
    sourceRepositoryId: coreRepositoryId,
    frameworkRef: coreGitUrl + "#" + revision,
    commitSha: revision,
    sourceTree: tree,
    documentationRevision: revision,
    documentationSourceTree: tree,
    candidateId: `abgin-${version}-abginlabs-${revision}`,
    candidatePurpose: "official",
    handoffArchive: { sha256: "e".repeat(64) },
    packageTarballs: Object.fromEntries(
      names.map((name) => [
        name,
        `package-candidates/${name.replace("@", "").replace("/", "-")}-${version}.tgz`,
      ]),
    ),
    packageHashes: Object.fromEntries(names.map((name) => [name, hashes])),
    packages: Object.fromEntries(names.map((name) => [name, { version, private: true }])),
  };
}

afterEach(() => vi.unstubAllEnvs());

describe("official development candidate lock", () => {
  it("binds the private candidate ID to the official immutable repository identity", () => {
    const lock = reference();
    expect(validateFrameworkLock(lock)).toBe(lock);
    expect(() => validateFrameworkLock({ ...lock, sourceRepositoryId: 123 })).toThrow(
      "repository ID",
    );
    expect(() => validateFrameworkLock({ ...lock, candidateId: "abgin-0.1.0" })).toThrow(
      "candidate identity",
    );
    expect(() =>
      validateFrameworkLock({ ...lock, documentationSourceTree: "c".repeat(40) }),
    ).toThrow("different package and documentation trees");
  });

  it("rejects unsealed and rehearsal locks in a normal build", () => {
    vi.stubEnv("ABGIN_CANDIDATE_REHEARSAL", "");
    vi.stubEnv("GITHUB_ACTIONS", "");
    const lock = reference();
    expect(() => validateFrameworkLock({ ...lock, candidatePurpose: undefined })).toThrow(
      "must be sealed",
    );
    const rehearsal = { ...lock, candidatePurpose: "rehearsal" };
    expect(() => validateFrameworkLock(rehearsal)).toThrow("restricted to an explicit local build");
    vi.stubEnv("ABGIN_CANDIDATE_REHEARSAL", "1");
    expect(validateFrameworkLock(rehearsal)).toBe(rehearsal);
    vi.stubEnv("GITHUB_ACTIONS", "true");
    expect(() => validateFrameworkLock(rehearsal)).toThrow("restricted to an explicit local build");
  });

  it("requires the exact bytes for each coordinated archive", () => {
    const lock = reference();
    expect(() =>
      verifyCandidate(lock, "@abgin/core", Buffer.from("another package archive")),
    ).toThrow("@abgin/core SHA-256 mismatch");
  });
});
