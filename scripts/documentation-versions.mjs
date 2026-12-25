import { createHash } from "node:crypto";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { preparePortableSnapshot, prepareSnapshot, readVerifiedContent } from "./content.mjs";
import { articlePlan } from "./content-registry.mjs";
import {
  candidateStatus,
  packageReleaseStatuses,
  readSourceIdentities,
  readSourceLock,
} from "./content-source.mjs";
import { documentationIndexRoutes, mapDocumentationRoute } from "./documentation-routes.mjs";
import { openDocuments, pagesWithoutDocument } from "./documents.mjs";
import { readFrameworkLock, verifyPackageInstall } from "./framework.mjs";
import { coreGitUrl, historicalCoreGitUrl } from "./repository-identity.mjs";

const websiteRoot = fileURLToPath(new URL("../", import.meta.url));
const filename = "documentation-versions.json";
const contextId = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const releaseStatuses = new Map([
  ["development candidate", [candidateStatus]],
  ["prerelease", ["prerelease"]],
  ["stable", ["stable"]],
  ["archived", packageReleaseStatuses],
]);
const reservedExampleIds = new Set(["assets", "next", "quick-start"]);
const metadataFiles = new Map([
  ["components", "@abgin/css/components.json"],
  ["classes", "@abgin/css/classes.json"],
  ["tokens", "@abgin/css/tokens.json"],
  ["surfaces", "@abgin/css/surfaces.json"],
  ["styles", "@abgin/styles/styles.json"],
]);

function fields(value, required, optional = []) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    required.every((key) => Object.hasOwn(value, key)) &&
    Object.keys(value).every((key) => required.includes(key) || optional.includes(key))
  );
}

function requireFile(file, message) {
  if (!lstatSync(file, { throwIfNoEntry: false })?.isFile()) throw new Error(message);
  return file;
}

function requireDirectory(directory, message) {
  if (!lstatSync(directory, { throwIfNoEntry: false })?.isDirectory()) throw new Error(message);
  return directory;
}

export function isPublicationDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000"))
    return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function assertRelease(record, lock) {
  if (lock.releaseStatus === candidateStatus) {
    if (Object.hasOwn(record, "release"))
      throw new Error(`Private documentation ${record.id} cannot carry public release metadata.`);
    return;
  }
  const release = record.release;
  if (
    !fields(release, ["tag", "url", "prerelease", "sourceRevision"], ["date"]) ||
    ![lock.frameworkVersion, `v${lock.frameworkVersion}`].includes(release.tag) ||
    release.prerelease !== (lock.releaseStatus === "prerelease") ||
    release.sourceRevision !== lock.commitSha ||
    (Object.hasOwn(release, "date") && !isPublicationDate(release.date))
  ) {
    throw new Error(`Missing or contradictory release metadata for ${record.id}.`);
  }
  const releaseBase = lock.sourceRepository.slice(0, -4) + "/releases/tag/";
  if (release.url !== releaseBase + encodeURIComponent(release.tag)) {
    throw new Error(`The release URL for ${record.id} must identify the verified Core tag.`);
  }
}

export function readDocumentationRegistry(root) {
  const registry = JSON.parse(
    readFileSync(
      requireFile(join(root, filename), "Missing documentation version registry."),
      "utf8",
    ),
  );
  if (
    !fields(
      registry,
      ["schemaVersion", "default", "versions"],
      ["latestStable", "development", "changelog"],
    ) ||
    registry.schemaVersion !== 1 ||
    !Array.isArray(registry.versions) ||
    !registry.versions.length
  ) {
    throw new Error("Invalid documentation version registry.");
  }
  const records = new Map();
  const roots = new Set();
  for (const record of registry.versions) {
    if (
      !fields(record, ["id", "label", "status", "root"], ["release"]) ||
      typeof record.id !== "string" ||
      !contextId.test(record.id) ||
      reservedExampleIds.has(record.id) ||
      typeof record.label !== "string" ||
      !record.label ||
      record.label !== record.label.trim() ||
      [...record.label].some(
        (character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127,
      ) ||
      !releaseStatuses.has(record.status) ||
      ![".", `documentation-contexts/${record.id}`].includes(record.root)
    ) {
      throw new Error("Invalid documentation version identifier, status, label or portable root.");
    }
    if (records.has(record.id) || roots.has(record.root))
      throw new Error(`Duplicate documentation version identifier or root ${record.id}.`);
    records.set(record.id, record);
    roots.add(record.root);
  }
  for (const [role, statuses] of [
    ["default", [...releaseStatuses.keys()]],
    ["latestStable", ["stable"]],
    ["development", ["development candidate", "prerelease"]],
    ["changelog", ["development candidate", "stable", "prerelease"]],
  ]) {
    if (Object.hasOwn(registry, role) && !statuses.includes(records.get(registry[role])?.status)) {
      throw new Error(
        `The documentation ${role} must reference a registered context with a compatible status.`,
      );
    }
  }
  return registry;
}

function readContextInputs(root, record) {
  const contextRoot = requireDirectory(
    resolve(root, record.root),
    `Missing documentation context ${record.id}.`,
  );
  if (
    (relative(realpathSync(root), realpathSync(contextRoot)).replaceAll("\\", "/") || ".") !==
    record.root
  ) {
    throw new Error(`Documentation context ${record.id} resolves outside its approved root.`);
  }
  const lockPath = requireFile(
    join(contextRoot, "framework.lock.json"),
    `Missing package lock for ${record.id}.`,
  );
  const allowedStatuses = releaseStatuses.get(record.status);
  const lock = readSourceLock(readFrameworkLock(lockPath, allowedStatuses), allowedStatuses);
  const identities = readSourceIdentities(lock);
  const historicalContext =
    lock.sourceRepository === historicalCoreGitUrl &&
    ((record.root === "." &&
      lock.releaseStatus === candidateStatus &&
      lock.commitSha === "df47cf4d8c3b712479cf9a8bb80e629a9dfeaef5" &&
      lock.sourceTree === "04d7bfeaf7a629b2dd9b031ba8cdfea9308a5044" &&
      lock.handoffArchive.sha256 ===
        "58e0df7649cf0cd85ec51af48f47a2b89c2c6b02d20eb028b102e1253cb8ca80") ||
      record.status === "archived");
  if (!identities.separated || (!historicalContext && lock.sourceRepository !== coreGitUrl)) {
    throw new Error(
      `Documentation context ${record.id} needs verifiable Core package and documentation commits.`,
    );
  }
  assertRelease(record, lock);

  const { packageRoots, installed, resolvePackage } = verifyPackageInstall(contextRoot, lock);
  const metadata = {};
  const metadataHashes = {};
  for (const [name, specifier] of metadataFiles) {
    // A private candidate has no styles package.
    if (name === "styles" && !lock.packages["@abgin/styles"]) {
      metadata.styles = { version: 1, designs: {} };
      continue;
    }
    const bytes = readFileSync(resolvePackage(specifier));
    metadata[name] = JSON.parse(bytes);
    metadataHashes[name] = createHash("sha256").update(bytes).digest("hex");
  }
  const isActive = record.root === ".";
  const options = {
    lock,
    plan: isActive
      ? articlePlan
      : articlePlan.filter(
          ({ kind, sourcePath }) =>
            kind || Object.hasOwn(lock.documentationSourceObjects, sourcePath),
        ),
    metadata: metadata.components,
    exampleOptions: {
      resolvePackage,
      components: metadata.components,
      classIndex: metadata.classes,
      frameworkVersion: lock.frameworkVersion,
      requireFeatureExamples: isActive,
      requireQuickStart: isActive,
      publicPackages: lock.releaseStatus !== candidateStatus,
    },
  };
  return {
    contextRoot,
    lock,
    identities,
    metadata,
    metadataHashes,
    packageRoots,
    installed,
    resolvePackage,
    options,
    isActive,
  };
}

function loadContext(root, registry, record, documentsRoot) {
  const {
    contextRoot,
    lock,
    identities,
    metadata,
    metadataHashes,
    packageRoots,
    installed,
    resolvePackage,
    options,
    isActive,
  } = readContextInputs(root, record);
  const snapshotRoot = requireDirectory(
    join(contextRoot, "content-snapshot"),
    `Missing documentation snapshot for ${record.id}.`,
  );
  const isDefault = record.id === registry.default;
  const docsNamespace = isDefault
    ? "/docs/"
    : `/docs/${record.id === registry.development ? "next" : lock.frameworkVersion}/`;
  const exampleNamespace = isDefault ? "/examples/" : `/examples/${record.id}/`;
  const content = readVerifiedContent(contextRoot, { ...options, exampleNamespace });
  if (isActive && !content.examples)
    throw new Error("The active documentation snapshot needs its canonical examples.");
  const documents = content.documents
    .filter(({ kind }) => isDefault || kind !== "changelog")
    .map((article) => ({ ...article, route: mapDocumentationRoute(article.route, docsNamespace) }));
  const opened = openDocuments(documentsRoot, lock.frameworkVersion);
  const pages = (opened ? pagesWithoutDocument(opened, documents) : []).map((page) => ({
    ...page,
    route: mapDocumentationRoute(page.route, docsNamespace),
  }));
  return {
    ...record,
    ...content,
    pages,
    map: opened?.map,
    root: contextRoot,
    configuredRoot: record.root,
    snapshotRoot,
    docsNamespace,
    exampleNamespace,
    documents,
    lock,
    identities,
    metadata,
    metadataHashes,
    packageRoots,
    resolvePackage,
    installed,
  };
}

export function prepareDocumentationVersion(
  id,
  core,
  { root = websiteRoot, includePackageTrees = false } = {},
) {
  const directory = resolve(root);
  const registry = readDocumentationRegistry(directory);
  const record = registry.versions.find((record) => record.id === id);
  if (!record) throw new Error(`Unknown documentation context ${id}.`);
  const { contextRoot, options } = readContextInputs(directory, record);
  return prepareSnapshot(core, contextRoot, { ...options, includePackageTrees });
}

export function preparePortableDocumentationVersion(id, proof, read, root = websiteRoot) {
  const directory = resolve(root);
  const registry = readDocumentationRegistry(directory);
  const record = registry.versions.find((entry) => entry.id === id);
  if (!record) throw new Error(`Unknown documentation context ${id}.`);
  const { contextRoot, options } = readContextInputs(directory, record);
  return preparePortableSnapshot(contextRoot, proof, read, options);
}

export function readDocumentationVersions(
  root = websiteRoot,
  { documents = join(resolve(root), "documents") } = {},
) {
  const directory = resolve(root);
  const registry = readDocumentationRegistry(directory);
  const contexts = registry.versions.map((record) =>
    loadContext(directory, registry, record, documents),
  );
  const versions = new Set();
  const routes = new Set();
  const exampleRoutes = new Set();
  for (const context of contexts) {
    const version = context.lock.frameworkVersion.toLowerCase();
    if (versions.has(version))
      throw new Error(`Duplicate registered framework version ${version}.`);
    versions.add(version);
    for (const route of [
      ...[...context.documents, ...context.pages].map(({ route }) => route),
      ...documentationIndexRoutes.map((route) =>
        mapDocumentationRoute(route, context.docsNamespace),
      ),
    ]) {
      if (routes.has(route)) throw new Error(`Documentation route collision at ${route}.`);
      routes.add(route);
    }
    for (const route of new Set([context.exampleNamespace, ...context.examplePages.values()])) {
      if (exampleRoutes.has(route)) throw new Error(`Example namespace collision at ${route}.`);
      exampleRoutes.add(route);
    }
  }
  const byId = new Map(contexts.map((context) => [context.id, context]));
  return {
    default: byId.get(registry.default),
    latestStable: byId.get(registry.latestStable),
    development: byId.get(registry.development),
    ...(registry.changelog && { changelog: byId.get(registry.changelog) }),
    contexts,
  };
}

export function documentationVersionReport(
  {
    default: primary,
    latestStable,
    development,
    changelog,
    contexts,
  } = readDocumentationVersions(),
) {
  return {
    default: primary.id,
    latestStable: latestStable?.id ?? null,
    development: development?.id ?? null,
    ...(changelog && { changelog: changelog.id }),
    versions: contexts.map((context) => ({
      id: context.id,
      label: context.label,
      status: context.status,
      frameworkVersion: context.lock.frameworkVersion,
      identities: context.identities,
      root: context.configuredRoot,
      packageLock: "framework.lock.json",
      contentSnapshot: "content-snapshot/",
      sourceProof: "content-snapshot/source-proof.json",
      exampleSnapshot: context.examples ? "content-snapshot/examples/" : null,
      docsNamespace: context.docsNamespace,
      exampleNamespace: context.exampleNamespace,
      articles: context.documents.length,
      componentGuides: context.report.componentGuides,
      exampleFiles: context.report.exampleFiles ?? 0,
      metadata: {
        publishedInventories: context.metadataHashes,
        publicApi: context.report.files.find(
          ({ sourcePath }) => sourcePath === "docs/public-api.json",
        ).sha256,
      },
      ...(context.release && { release: context.release }),
    })),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [command = "verify", id, flag, core, option, ...extra] = process.argv.slice(2);
  let report;
  if (command === "verify" && !id) report = documentationVersionReport();
  else if (
    command === "prepare" &&
    id &&
    flag === "--core" &&
    core &&
    !extra.length &&
    (!option || option === "--include-package-trees")
  ) {
    report = prepareDocumentationVersion(id, core, { includePackageTrees: Boolean(option) });
  } else
    throw new Error(
      "Use documentation-versions.mjs verify or prepare <id> --core <checkout> [--include-package-trees].",
    );
  console.log(JSON.stringify(report, null, 2));
}
