import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { linkSync, mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  assertVerifiedHandoff,
  verifyIncomingHandoff,
  verifyRehearsalHandoff,
  verifySyntheticReleaseFixture,
} from "../../scripts/sync/verification.mjs";
import {
  coreGitUrl,
  coreRepository,
  coreRepositoryId,
} from "../../scripts/repository-identity.mjs";
import {
  coreVerifierFiles,
  generateVerifierPin,
  readPinnedVerifierFiles,
  validateVerifierPin,
} from "../../scripts/sync/verifier-pin.mjs";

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

function verifierFixture() {
  const root = repository(coreGitUrl);
  for (const path of coreVerifierFiles) {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "Committed test closure " + path + "\n");
  }
  const git = (args) =>
    execFileSync(
      "git",
      [
        "-C",
        root,
        "-c",
        "user.name=Verifier fixture",
        "-c",
        "user.email=fixture@example.invalid",
        ...args,
      ],
      { windowsHide: true },
    )
      .toString()
      .trim();
  git(["add", "--all"]);
  git(["commit", "--quiet", "-m", "Verifier fixture"]);
  const pin = generateVerifierPin(root, git(["rev-parse", "HEAD"]), "rehearsal");
  return { root, pin };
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

  it("fails closed when the official verifier pin is pending", () => {
    expect(() =>
      validateVerifierPin(
        {
          schemaVersion: 1,
          repository: coreRepository,
          repositoryId: coreRepositoryId,
          purpose: "official",
          status: "pending",
        },
        "official",
      ),
    ).toThrow("has not been pinned");
  });

  it("rejects a verifier repository with the legacy or an unrelated origin", () => {
    const { pin } = verifierFixture();
    for (const origin of [
      "https://github.com/mrezdev/abgin.git",
      "https://github.com/abginlabs/website.git",
    ]) {
      expect(() => readPinnedVerifierFiles(repository(origin), pin)).toThrow("unexpected origin");
    }
  }, 20_000);

  it("verifies the entire committed closure and rejects mismatched revisions, trees and digests", () => {
    const { root, pin } = verifierFixture();
    expect(readPinnedVerifierFiles(root, pin)).toHaveLength(coreVerifierFiles.length);
    writeFileSync(join(root, coreVerifierFiles[0]), "Unreviewed worktree replacement");
    expect(readPinnedVerifierFiles(root, pin)[0][1].toString()).toContain("Committed test closure");
    expect(() => readPinnedVerifierFiles(root, { ...pin, revision: "a".repeat(40) })).toThrow(
      "requested immutable Core Git objects",
    );
    expect(() => readPinnedVerifierFiles(root, { ...pin, tree: "b".repeat(40) })).toThrow(
      "identifies a different tree",
    );
    expect(() =>
      readPinnedVerifierFiles(root, {
        ...pin,
        files: { ...pin.files, [coreVerifierFiles[0]]: "c".repeat(64) },
      }),
    ).toThrow("reviewed Core verifier input changed");
    expect(() => validateVerifierPin(pin, "official")).toThrow("review purpose");
  }, 20_000);

  it("keeps the rehearsal verifier separate from authenticated hosted input", () => {
    expect(() => verifyRehearsalHandoff({ source: {} }, {})).toThrow("offline handoff rehearsal");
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
