import { readFileSync, writeFileSync, mkdtempSync, rmdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { candidateStatus } from "../../scripts/content-source.mjs";
import { readFrameworkLock, verifyCandidate } from "../../scripts/framework.mjs";
import { releasedPackages } from "../../scripts/repository-identity.mjs";

const rootStatuses = [candidateStatus, "stable"];

describe("accepted framework packages", () => {
  it("records the approved package set and validates each tarball", () => {
    const lock = readFrameworkLock(undefined, rootStatuses);
    const privateCandidate = lock.releaseStatus === candidateStatus;
    const names = Object.keys(lock.packages);
    if (privateCandidate) expect(names).toHaveLength(6);
    else expect(releasedPackages(names)).toContain("@abgin/styles");
    for (const [name, path] of Object.entries<string>(lock.packageTarballs)) {
      const { manifest } = verifyCandidate(lock, name, readFileSync(path));
      expect(manifest.private === true).toBe(privateCandidate);
      expect(manifest.name).toBe(name);
    }
  });

  it("rejects a separate documentation revision without its tree", () => {
    const lock = readFrameworkLock(undefined, rootStatuses);
    const directory = mkdtempSync(join(tmpdir(), "abgin-lock-test-"));
    const file = join(directory, "framework.lock.json");
    try {
      const legacy = { ...lock, documentationRevision: "a".repeat(40) };
      delete legacy.documentationSourceTree;
      writeFileSync(file, JSON.stringify(legacy));
      expect(() => readFrameworkLock(file, rootStatuses)).toThrow(
        /requires documentationSourceTree/,
      );
    } finally {
      rmSync(file);
      rmdirSync(directory);
    }
  });

  it("rejects a modified tarball", () => {
    const lock = readFrameworkLock(undefined, rootStatuses);
    const name = "@abgin/core";
    const bytes = readFileSync(lock.packageTarballs[name]);
    bytes[0] ^= 1;
    expect(() => verifyCandidate(lock, name, bytes)).toThrow(/SHA-256 mismatch/);
  });
});
