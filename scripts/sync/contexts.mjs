import { deepStrictEqual, ok } from "node:assert/strict";
import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import prettier from "prettier";
import { verifyChangelogAdvancement } from "../changelog.mjs";
import { candidateStatus, readSourceProof } from "../content-source.mjs";
import {
  preparePortableDocumentationVersion,
  readDocumentationRegistry,
  readDocumentationVersions,
} from "../documentation-versions.mjs";
import { verifyCandidate } from "../framework.mjs";
import { coreGitUrl as sourceRepository } from "../repository-identity.mjs";
import { installReleasedPackages } from "./released-packages.mjs";
export { prepareReleasedContexts } from "./released-packages.mjs";

const hash = /^[a-f0-9]{64}$/;
const contextIdPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const receiptFile = "handoff-receipts.json";
const changelogPath = "CHANGELOG.md";
const publicApiPath = "docs/public-api.json";
const publicationFilename = "retained-publication.zip";

async function writeJson(path, value) {
  const config = await prettier.resolveConfig(new URL("../../.prettierrc.json", import.meta.url));
  const json = await prettier.format(JSON.stringify(value, null, 2), { ...config, parser: "json" });
  writeFileSync(path, json);
}

function readReceipts(root) {
  const path = join(root, receiptFile);
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (!info) return { schemaVersion: 1, entries: [] };
  ok(info.isFile(), "The handoff receipts must be a regular file.");
  const receipts = JSON.parse(readFileSync(path, "utf8"));
  ok(receipts.schemaVersion === 1 && Array.isArray(receipts.entries), "Invalid handoff receipts.");
  const ids = new Set();
  for (const entry of receipts.entries) {
    ok(
      hash.test(entry.handoffId) && hash.test(entry.manifestDigest) && !ids.has(entry.handoffId),
      "Invalid or duplicate recorded handoff identity.",
    );
    ids.add(entry.handoffId);
  }
  return receipts;
}

function archiveList(lock) {
  return Object.entries(lock.packageTarballs)
    .map(([name, path]) => ({
      name,
      path,
      bytes: lock.packages[name].bytes,
      ...lock.packageHashes[name],
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function verifyPackageIdentity(lock, verified) {
  const { manifest, packageProofs, packageInputs } = verified;
  const packageReference = manifest.packageArtifactReference;
  const isCandidate = manifest.releaseStatus === "candidate";
  deepStrictEqual(
    lock.frameworkVersion,
    manifest.frameworkVersion,
    "The handoff framework version differs from the selected context.",
  );
  deepStrictEqual(
    lock.releaseStatus,
    isCandidate ? candidateStatus : manifest.releaseStatus,
    "The handoff publication status differs from the selected context.",
  );
  deepStrictEqual(
    { revision: lock.commitSha, tree: lock.sourceTree },
    manifest.packageSource,
    "The handoff package source differs from the selected context.",
  );
  deepStrictEqual(
    packageReference.kind,
    isCandidate ? "candidate-zip" : "npm-exact",
    "The handoff package archive kind differs from the selected context.",
  );
  deepStrictEqual(
    packageReference.sha256,
    isCandidate ? lock.handoffArchive.sha256 : null,
    "The handoff package archive release identity differs from the selected context.",
  );
  deepStrictEqual(
    [...packageReference.packages].sort((left, right) => left.name.localeCompare(right.name)),
    archiveList(lock),
    "The handoff does not carry the selected context's six exact package pins.",
  );
  ok(
    packageProofs.length === 6 && packageInputs.size === 6,
    "Six verified package proofs and archives are required.",
  );
  for (const { name, ...metadata } of packageProofs) {
    const {
      version,
      private: visibility,
      bytes,
      dependencies,
      peerDependencies,
      exports,
    } = lock.packages[name] ?? {};
    deepStrictEqual(
      {
        version: metadata.version,
        private: metadata.private,
        bytes: metadata.bytes,
        dependencies: metadata.dependencies,
        peerDependencies: metadata.peerDependencies,
        exports: metadata.exports,
      },
      { version, private: visibility, bytes, dependencies, peerDependencies, exports },
      "Approved package metadata differs from the selected context for " + name,
    );
    ok(
      Buffer.isBuffer(packageInputs.get(name)),
      "The exact verified package archive is missing for " + name,
    );
    verifyCandidate(lock, name, packageInputs.get(name));
  }
}

function withDocumentation(lock, verified) {
  const { manifest, proof, sourceInventory } = verified;
  const next = {
    ...lock,
    documentationRevision: manifest.documentation.proposed.revision,
    documentationSourceTree: manifest.documentation.proposed.tree,
    documentationSourceObjects: sourceInventory.documentationSourceObjects,
  };
  const { find } = readSourceProof(next, proof);
  for (const [path, { gitObject, kind }] of Object.entries(next.documentationSourceObjects)) {
    const member = find(path.replace(/\/$/, ""));
    ok(
      member?.gitObject === gitObject && member.kind === kind,
      "The approved documentation proof differs for " + path,
    );
  }
  return next;
}

function validateReleasePolicy(policy) {
  ok(
    Object.keys(policy).every((key) =>
      ["releaseContextId", "retainedPublicationSha256", "advanceChangelog"].includes(key),
    ) &&
      typeof policy.releaseContextId === "string" &&
      contextIdPattern.test(policy.releaseContextId) &&
      !["assets", "next", "quick-start"].includes(policy.releaseContextId) &&
      hash.test(policy.retainedPublicationSha256 ?? "") &&
      (policy.advanceChangelog === undefined || typeof policy.advanceChangelog === "boolean"),
    "A new release needs a separately approved Website context and retained-publication digest.",
  );
}

function planRelease(root, versions, registry, verified, policy) {
  const { manifest, manifestDigest, packageProofs } = verified;
  const { frameworkVersion, releaseStatus, release, packageArtifactReference } = manifest;
  validateReleasePolicy(policy);
  const contextId = policy.releaseContextId;
  const contextRoot = "documentation-contexts/" + contextId;
  const parent = join(root, "documentation-contexts");
  const parentInfo = lstatSync(parent, { throwIfNoEntry: false });
  ok(
    !parentInfo ||
      (parentInfo.isDirectory() &&
        realpathSync(parent) === join(realpathSync(root), "documentation-contexts")),
    "The release context parent must resolve inside the Website checkout.",
  );
  const packageEntries = packageArtifactReference.packages;
  const lock = withDocumentation(
    {
      frameworkVersion,
      frameworkRef: sourceRepository + "#" + manifest.packageSource.revision,
      commitSha: manifest.packageSource.revision,
      sourceRepository,
      sourceTree: manifest.packageSource.tree,
      generatedAt: release.publishedAt,
      releaseStatus,
      changelogSourcePath: changelogPath,
      publicApiSourcePath: publicApiPath,
      packageTarballs: Object.fromEntries(packageEntries.map(({ name, path }) => [name, path])),
      packageHashes: Object.fromEntries(
        packageEntries.map(({ name, sha256, sha512, integrity }) => [
          name,
          { sha256, sha512, integrity },
        ]),
      ),
      packages: Object.fromEntries(
        packageProofs.map(
          ({
            name,
            version,
            private: visibility,
            bytes,
            dependencies,
            peerDependencies,
            exports,
          }) => [
            name,
            { version, private: visibility, bytes, dependencies, peerDependencies, exports },
          ],
        ),
      ),
      handoffArchive: { filename: publicationFilename, sha256: policy.retainedPublicationSha256 },
      retainedPublication: {
        artifactSha256: policy.retainedPublicationSha256,
        contextId,
        manifestDigest,
        handoffId: manifest.handoffId,
        documentation: manifest.documentation.proposed,
        release,
      },
    },
    verified,
  );
  verifyPackageIdentity(lock, verified);
  const existing = versions.contexts.find((item) => item.id === contextId);
  if (existing) {
    deepStrictEqual(
      existing.lock.retainedPublication,
      lock.retainedPublication,
      "This Website context is already registered for another publication.",
    );
    verifyPackageIdentity(existing.lock, verified);
    return { contextId, contextRoot: existing.configuredRoot, duplicate: true };
  }
  ok(
    !versions.contexts.some(
      ({ lock }) => lock.frameworkVersion.toLowerCase() === frameworkVersion.toLowerCase(),
    ),
    "The framework version is already registered. A separately reviewed version transition is required.",
  );
  ok(
    !lstatSync(join(root, contextRoot), { throwIfNoEntry: false }),
    "The approved release context directory already exists.",
  );
  const record = {
    id: contextId,
    label: frameworkVersion,
    status: releaseStatus,
    root: contextRoot,
    release: {
      tag: release.tag,
      url: release.url,
      prerelease: releaseStatus === "prerelease",
      sourceRevision: manifest.packageSource.revision,
      date: release.publishedAt.slice(0, 10),
    },
  };
  return {
    contextId,
    contextRoot,
    duplicate: false,
    lock,
    registry: {
      ...registry,
      ...(policy.advanceChangelog && { changelog: contextId }),
      versions: [...registry.versions, record],
    },
    ...(policy.advanceChangelog && {
      previousChangelog: (versions.changelog ?? versions.default).articleSources.get(changelogPath),
    }),
  };
}

function planDocumentation(versions, verified, receipt) {
  const { manifest } = verified;
  const { intendedVersionContext, releaseStatus, publication, documentation } = manifest;
  const context = versions.contexts.find(({ id }) => id === intendedVersionContext);
  ok(context, "A documentation handoff must target an existing verified Website context.");
  const { id: contextId, configuredRoot: contextRoot, lock, identities } = context;
  verifyPackageIdentity(lock, verified);
  if (releaseStatus !== "candidate") {
    ok(
      publication,
      "A historical documentation handoff requires verified original publication evidence.",
    );
    deepStrictEqual(
      lock.retainedPublication,
      publication,
      "The handoff's original publication does not match the existing Website context.",
    );
    deepStrictEqual(
      lock.handoffArchive.sha256,
      publication.artifactSha256,
      "The original publication archive differs from the existing Website context.",
    );
  }
  if (receipt) {
    return { contextId, contextRoot, duplicate: true };
  }
  const current = identities.documentation;
  if (
    current.revision === documentation.proposed.revision &&
    current.tree === documentation.proposed.tree
  ) {
    return { contextId, contextRoot, duplicate: true };
  }
  deepStrictEqual(
    current,
    documentation.previous,
    "The approved documentation predecessor differs from the selected context. Prepare a new handoff from the current revision.",
  );
  ok(
    context.status !== "archived" ||
      contextId !== (versions.changelog ?? versions.default).id ||
      !documentation.changedPaths.includes(changelogPath),
    "An archived documentation handoff cannot change the shared Changelog.",
  );
  return { contextId, contextRoot, duplicate: false, lock: withDocumentation(lock, verified) };
}

export function planContextUpdate(root, verified, policy = {}) {
  const { manifest, manifestDigest } = verified;
  const registry = readDocumentationRegistry(root);
  const versions = readDocumentationVersions(root);
  const receipts = readReceipts(root);
  const receipt = receipts.entries.find(({ handoffId }) => handoffId === manifest.handoffId);
  if (receipt) {
    deepStrictEqual(
      receipt.manifestDigest,
      manifestDigest,
      "This handoff ID has already been accepted with different manifest bytes.",
    );
  }
  const isRelease = manifest.mode === "release";
  ok(
    isRelease || (manifest.mode === "documentation" && Object.keys(policy).length === 0),
    "Documentation handoffs cannot authorize Website registration or lifecycle changes.",
  );
  const plan = isRelease
    ? planRelease(root, versions, registry, verified, policy)
    : planDocumentation(versions, verified, receipt);
  const entry = {
    handoffId: manifest.handoffId,
    manifestDigest,
    contextId: plan.contextId,
    mode: manifest.mode,
    packageRevision: manifest.packageSource.revision,
    previous: manifest.documentation.previous,
    proposed: manifest.documentation.proposed,
  };
  if (receipt)
    deepStrictEqual(receipt, entry, "The recorded handoff describes a different context update.");
  return {
    ...plan,
    policy,
    receipts: plan.duplicate ? receipts : { ...receipts, entries: [...receipts.entries, entry] },
  };
}

// The caller discards the isolated Website checkout if any step fails.
export async function applyContextUpdate(root, verified, planned) {
  const plan = planContextUpdate(root, verified, planned.policy);
  deepStrictEqual(plan, planned, "The Website context changed after the handoff was planned.");
  if (plan.duplicate) return { contextId: plan.contextId, duplicate: true };
  if (plan.registry?.changelog === plan.contextId) {
    await verifyChangelogAdvancement(
      plan.previousChangelog.toString("utf8"),
      verified.sourceFiles.get(changelogPath).toString("utf8"),
      plan.lock.frameworkVersion,
    );
  }
  const contextRoot = join(root, plan.contextRoot);
  if (plan.registry) mkdirSync(contextRoot, { recursive: true });
  await writeJson(join(contextRoot, "framework.lock.json"), plan.lock);
  if (plan.registry) {
    await writeJson(join(root, "documentation-versions.json"), plan.registry);
    installReleasedPackages(contextRoot, plan.lock, verified.packageInputs);
  }
  const report = preparePortableDocumentationVersion(
    plan.contextId,
    verified.proof,
    (path) => {
      const bytes = verified.sourceFiles.get(path);
      ok(Buffer.isBuffer(bytes), "The portable handoff omits the approved source " + path);
      return bytes;
    },
    root,
  );
  readDocumentationVersions(root);
  await writeJson(join(root, receiptFile), plan.receipts);
  return { contextId: plan.contextId, duplicate: false, report };
}
