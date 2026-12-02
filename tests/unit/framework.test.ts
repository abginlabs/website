import { readFileSync, writeFileSync, mkdtempSync, rmdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readFrameworkLock, verifyCandidate } from "../../scripts/framework.mjs";

describe("accepted candidate", () => {
  it("records the six private packages and validates each tarball", () => {
    const lock = readFrameworkLock();
    expect(Object.keys(lock.packages)).toHaveLength(6);
    for (const [name, path] of Object.entries<string>(lock.packageTarballs)) {
      const candidate = verifyCandidate(lock, name, readFileSync(path));
      expect(candidate.manifest.private).toBe(true);
      expect(candidate.manifest.name).toBe(name);
    }
  });

  it("rejects a separate documentation revision without its tree", () => {
    const lock = readFrameworkLock();
    const directory = mkdtempSync(join(tmpdir(), "abgin-lock-test-"));
    const file = join(directory, "framework.lock.json");
    try {
      const legacy = { ...lock, documentationRevision: "a".repeat(40) };
      delete legacy.documentationSourceTree;
      writeFileSync(file, JSON.stringify(legacy));
      expect(() => readFrameworkLock(file)).toThrow(/requires documentationSourceTree/);
    } finally {
      rmSync(file);
      rmdirSync(directory);
    }
  });

  it("rejects a modified candidate", () => {
    const lock = readFrameworkLock();
    const name = "@abgin/core";
    const bytes = readFileSync(lock.packageTarballs[name]);
    bytes[0] ^= 1;
    expect(() => verifyCandidate(lock, name, bytes)).toThrow(/SHA-256 mismatch/);
  });
});
