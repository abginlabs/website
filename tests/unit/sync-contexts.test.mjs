import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { readChangelog, verifyChangelogAdvancement } from "../../scripts/changelog.mjs";
import { gitObjectId } from "../../scripts/content-source.mjs";
import { readDocumentationVersions } from "../../scripts/documentation-versions.mjs";
import { applyContextUpdate, planContextUpdate } from "../../scripts/sync/contexts.mjs";
import { copyFixtureBase, createSyntheticVersion } from "../fixtures/documentation-version.mjs";

const guide = "docs/INSTALLATION.md";
const hash = (value) => createHash("sha256").update(value).digest("hex");

function nextCandidate(root, marker) {
  const { development: context } = readDocumentationVersions(root);
  const { lock, identities } = context;
  const proof = JSON.parse(readFileSync(join(context.snapshotRoot, "source-proof.json"), "utf8"));
  const sourceFiles = new Map([...context.articleSources, ...context.sources]);
  sourceFiles.set(
    "docs/public-api.json",
    readFileSync(join(context.snapshotRoot, "public-api.json")),
  );
  const documentationSourceObjects = structuredClone(lock.documentationSourceObjects);
  sourceFiles.set(
    guide,
    Buffer.concat([sourceFiles.get(guide), Buffer.from("\n" + marker + "\n")]),
  );
  const member = gitObjectId("blob", sourceFiles.get(guide));
  documentationSourceObjects[guide].gitObject = member;
  function tree(path, updateName, updateObject) {
    const bytes = Buffer.concat(
      context.proof
        .list(path)
        .flatMap(({ name, mode, gitObject }) => [
          Buffer.from(mode + " " + name + "\0"),
          Buffer.from(name === updateName ? updateObject : gitObject, "hex"),
        ]),
    );
    const id = gitObjectId("tree", bytes);
    proof.trees[id] = bytes.toString("base64");
    return id;
  }
  const proposedTree = tree(".", "docs", tree("docs", "INSTALLATION.md", member));
  // Keep the new portable tree inventory closed over the proposed tree.
  delete proof.trees[identities.documentation.tree];
  delete proof.trees[context.proof.find("docs").gitObject];
  const commit = Buffer.from(
    `tree ${proposedTree}\nparent ${identities.documentation.revision}\nauthor Fixture <fixture@example.invalid> 1700000000 +0000\ncommitter Fixture <fixture@example.invalid> 1700000000 +0000\n\n${marker}\n`,
  );
  const revision = gitObjectId("commit", commit);
  if (identities.documentation.revision !== identities.package.revision)
    delete proof.commits[identities.documentation.revision];
  proof.commits[revision] = commit.toString("base64");

  const packageProofs = Object.entries(lock.packages).map(([name, metadata]) => ({
    name,
    ...metadata,
  }));
  const packageReference = packageProofs.map(({ name, bytes }) => ({
    name,
    path: lock.packageTarballs[name],
    bytes,
    ...lock.packageHashes[name],
  }));
  return {
    manifest: {
      mode: "documentation",
      schemaVersion: 1,
      handoffId: hash(revision),
      intendedVersionContext: context.id,
      frameworkVersion: lock.frameworkVersion,
      releaseStatus: "candidate",
      packageSource: identities.package,
      packageArtifactReference: {
        kind: "candidate-zip",
        sha256: lock.handoffArchive.sha256,
        packages: packageReference,
      },
      documentation: {
        previous: identities.documentation,
        proposed: { revision, tree: proposedTree },
        changedPaths: [guide],
      },
    },
    manifestDigest: hash(marker),
    sourceInventory: { documentationSourceObjects },
    proof,
    packageInputs: new Map(
      packageReference.map(({ name, path }) => [name, readFileSync(join(context.root, path))]),
    ),
    packageProofs,
    sourceFiles,
  };
}

// The fixture revalidates the installed file set and tree proofs across two complete updates.
test("applies a portable candidate handoff and records safe retries across later updates", async () => {
  const root = mkdtempSync(join(tmpdir(), "abgin-sync-context-test-"));
  try {
    copyFixtureBase(root);
    if (!readDocumentationVersions(root).development) {
      createSyntheticVersion(root, { status: "development candidate", frameworkVersion: "0.1.99" });
    }
    const baseline = readDocumentationVersions(root);
    const registry = readFileSync(join(root, "documentation-versions.json"));
    const handoff = nextCandidate(root, "Document the isolated installation example.");
    const first = planContextUpdate(root, handoff);
    expect(first).toMatchObject({
      contextId: baseline.development.id,
      contextRoot: baseline.development.configuredRoot,
      duplicate: false,
    });
    expect(() =>
      planContextUpdate(root, handoff, { releaseContextId: "synthetic-release" }),
    ).toThrow(/cannot authorize/);
    await applyContextUpdate(root, handoff, first);
    const updated = readDocumentationVersions(root);
    expect(updated.development.identities.package).toEqual(baseline.development.identities.package);
    expect(updated.development.lock.handoffArchive).toEqual(
      baseline.development.lock.handoffArchive,
    );
    expect(updated.development.identities.documentation).toEqual(
      handoff.manifest.documentation.proposed,
    );
    expect(updated.development.articleSources.get(guide)).toEqual(handoff.sourceFiles.get(guide));
    expect(readFileSync(join(root, "documentation-versions.json"))).toEqual(registry);
    expect((await readChangelog(updated)).source.gitObject).toEqual(
      (await readChangelog(baseline)).source.gitObject,
    );
    expect(planContextUpdate(root, handoff).duplicate).toBe(true);

    const next = nextCandidate(root, "Clarify the portable example instructions.");
    const stale = {
      ...next,
      manifest: {
        ...next.manifest,
        documentation: {
          ...next.manifest.documentation,
          previous: handoff.manifest.documentation.previous,
        },
      },
    };
    expect(() => planContextUpdate(root, stale)).toThrow(/predecessor/);
    await applyContextUpdate(root, next, planContextUpdate(root, next));
    expect(planContextUpdate(root, handoff).duplicate).toBe(true);
    expect(() => planContextUpdate(root, { ...handoff, manifestDigest: "0".repeat(64) })).toThrow(
      /different manifest bytes/,
    );

    const wrongIdentity = {
      ...next,
      manifest: {
        ...next.manifest,
        handoffId: "1".repeat(64),
        packageArtifactReference: {
          ...next.manifest.packageArtifactReference,
          sha256: "0".repeat(64),
        },
      },
    };
    expect(() => planContextUpdate(root, wrongIdentity)).toThrow(
      /package archive release identity/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 180_000);

test("requires explicit release registration policy independently of the manifest", () => {
  const release = { manifest: { mode: "release" }, packageProofs: [] };
  expect(() => planContextUpdate(process.cwd(), release)).toThrow(/separately approved/);
  expect(() =>
    planContextUpdate(process.cwd(), release, {
      releaseContextId: "stable-synthetic",
      retainedPublicationSha256: "a".repeat(64),
      default: "stable-synthetic",
    }),
  ).toThrow(/separately approved/);
}, 60_000);

test("preserves completed Changelog sections and approved links on release advancement", async () => {
  const completed = "## 0.1.0 candidate\n\n- Preserved [notes][candidate].\n";
  const references = "\n[candidate]: https://example.invalid/candidate\n";
  const previous = "# Changelog\n\n## Unreleased\n\n- Prior work.\n\n" + completed + references;
  const proposed =
    "# Changelog\n\n## Unreleased\n\n## 0.2.0 - 2026-01-02\n\n- [Released][release].\n\n" +
    completed +
    references +
    "[release]: https://example.invalid/releases/v0.2.0\n";
  await expect(verifyChangelogAdvancement(previous, proposed, "0.2.0")).resolves.toBeUndefined();
  await expect(
    verifyChangelogAdvancement(previous, proposed.replace("Preserved", "Rewritten"), "0.2.0"),
  ).rejects.toThrow(/preserve/);
  await expect(
    verifyChangelogAdvancement(
      previous,
      proposed.replace("invalid/candidate", "invalid/other"),
      "0.2.0",
    ),
  ).rejects.toThrow(/preserve/);
  await expect(
    verifyChangelogAdvancement(previous, proposed + "\n## 0.3.0\n", "0.2.0"),
  ).rejects.toThrow(/preserve/);
}, 30_000);
