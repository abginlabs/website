import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { linkSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  assertVerifiedHandoff,
  verifyIncomingHandoff,
  verifySyntheticReleaseFixture,
} from "../../scripts/sync/verification.mjs";

const temporary = new Set();
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

function scratch() {
  const root = mkdtempSync(join(os.tmpdir(), "abgin-sync-verification-"));
  temporary.add(root);
  return root;
}

function specimen() {
  const directory = scratch();
  const bytes = Buffer.from(
    '{"schemaVersion":2,"approval":{"id":"fixture","digest":"attacker-value"}}\n',
  );
  const manifest = join(directory, "website-handoff.json");
  writeFileSync(manifest, bytes);
  return {
    manifest,
    directory,
    payload: { manifestDigest: hash(bytes) },
    authorization: {
      approvalBytes: Buffer.from("{}"),
      approvalId: "fixture",
      approvalSha256: "1".repeat(64),
      manifestDigest: hash(bytes),
    },
  };
}

function repository(origin) {
  const root = scratch();
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)),
  );
  execFileSync("git", ["init", "--quiet", root], { env, windowsHide: true });
  execFileSync("git", ["-C", root, "remote", "add", "origin", origin], { env, windowsHide: true });
  return root;
}

afterEach(() => {
  for (const root of temporary) rmSync(root, { recursive: true, force: true });
  temporary.clear();
});

describe("receiver verification boundaries", () => {
  it("requires approval bytes and digests from an independent authorization input", async () => {
    const specimenResult = specimen();
    await expect(
      verifyIncomingHandoff({ ...specimenResult, authorization: undefined }),
    ).rejects.toThrow("independently reviewed approval and manifest digest");
  });

  it("checks manifest bytes before inspecting the executable verifier", async () => {
    const specimenResult = specimen();
    writeFileSync(specimenResult.manifest, Buffer.from("{}\n"));
    await expect(verifyIncomingHandoff(specimenResult)).rejects.toThrow("manifest digest");
  });

  it("rejects a matching event digest absent from the trusted authorization", async () => {
    const specimenResult = specimen();
    await expect(
      verifyIncomingHandoff({
        ...specimenResult,
        authorization: { ...specimenResult.authorization, manifestDigest: "2".repeat(64) },
      }),
    ).rejects.toThrow("manifest digest");
  });

  it("refuses a second filesystem link to the manifest", async () => {
    const specimenResult = specimen();
    const duplicate = join(specimenResult.directory, "other-manifest.json");
    linkSync(specimenResult.manifest, duplicate);
    await expect(verifyIncomingHandoff(specimenResult)).rejects.toThrow("bounded regular file");
    unlinkSync(duplicate);
  });

  it("rejects a verifier repository with a different origin", async () => {
    const specimenResult = specimen();
    await expect(
      verifyIncomingHandoff({
        ...specimenResult,
        coreRepository: repository("https://github.com/mrezdev/abgin-website.git"),
      }),
    ).rejects.toThrow("unexpected origin");
  });

  it("does not execute files from a worktree that lacks the pinned Core commit", async () => {
    const specimenResult = specimen();
    await expect(
      verifyIncomingHandoff({
        ...specimenResult,
        coreRepository: repository("https://github.com/mrezdev/abgin.git"),
      }),
    ).rejects.toThrow("reviewed Core verifier revision");
  });

  it("keeps an injected fixture reader separate from an authenticated hosted run", () => {
    const fixture = { payload: { mode: "release" }, source: { runId: "123" } };
    expect(() => verifySyntheticReleaseFixture(fixture, {})).toThrow("injected offline evidence");
    expect(() => verifySyntheticReleaseFixture({ payload: { mode: "documentation" } }, {})).toThrow(
      "injected offline evidence",
    );
  });

  it("rejects a caller's self-declared verification result", () => {
    expect(() =>
      assertVerifiedHandoff({ manifest: {}, sourceFiles: new Map(), synthetic: false }),
    ).toThrow("unchanged evidence from handoff verification");
  });
});
