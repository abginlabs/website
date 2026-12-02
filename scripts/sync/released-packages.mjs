import { deepStrictEqual, ok } from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isObjectId } from "../content-source.mjs";
import {
  coreGitUrl,
  coreRepository,
  historicalCoreGitUrl,
  historicalWebsiteRepository,
  websiteRepository,
} from "../repository-identity.mjs";
import { readDocumentationRegistry } from "../documentation-versions.mjs";
import { readFrameworkLock, verifyCandidate, verifyPackageInstall } from "../framework.mjs";
import { readRetainedArchive } from "./archive.mjs";
import { downloadTrustedArchive } from "./transport.mjs";

const websiteRoot = fileURLToPath(new URL("../../", import.meta.url));
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const hash = /^[a-f0-9]{64}$/;
const installedDirectories = ["package-candidates", "node_modules"];
const releaseStatuses = ["stable", "prerelease"];
const releaseEvidenceName = "release-evidence.json";
const json = (bytes) => JSON.parse(bytes.toString("utf8"));

function assertPortableMembers(name, members) {
  const paths = new Map();
  for (const path of members.keys()) {
    const parts = path.split("/");
    for (const [index, part] of parts.entries()) {
      ok(
        part.length &&
          !/^[.]{1,2}$/.test(part) &&
          !/[<>:"\\|?*\p{Cc}]/u.test(part) &&
          !/[. ]$/.test(part) &&
          !/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(part),
        "Unsafe installed member in " + name,
      );
      const current = parts.slice(0, index + 1).join("/");
      const lower = current.toLowerCase();
      const isFile = index === parts.length - 1;
      const existing = paths.get(lower);
      ok(
        !existing || (existing.current === current && !(existing.isFile || isFile)),
        "Colliding installed members in " + name,
      );
      paths.set(lower, { current, isFile });
    }
  }
}

export function installReleasedPackages(contextRoot, lock, archives) {
  const names = Object.keys(lock.packageTarballs);
  ok(archives.size === names.length, "A released context needs its six exact package archives.");
  const verified = names.map((name) => {
    const bytes = archives.get(name);
    ok(Buffer.isBuffer(bytes), "Missing exact package archive " + name);
    const { members } = verifyCandidate(lock, name, bytes);
    assertPortableMembers(name, members);
    return { name, bytes, members };
  });
  const existing = installedDirectories.filter((name) =>
    lstatSync(join(contextRoot, name), { throwIfNoEntry: false }),
  );
  if (existing.length) {
    ok(
      existing.length === installedDirectories.length,
      "The released context package install is incomplete.",
    );
    return verifyPackageInstall(contextRoot, lock);
  }
  const stage = mkdtempSync(join(contextRoot, ".released-packages-"));
  const moved = [];
  try {
    for (const { name, bytes, members } of verified) {
      const artifact = join(stage, lock.packageTarballs[name]);
      mkdirSync(dirname(artifact), { recursive: true });
      writeFileSync(artifact, bytes, { flag: "wx" });
      for (const [member, content] of members) {
        const path = join(stage, "node_modules", name, member);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content, { flag: "wx" });
      }
    }
    verifyPackageInstall(stage, lock);
    for (const name of installedDirectories) {
      const destination = join(contextRoot, name);
      ok(
        !lstatSync(destination, { throwIfNoEntry: false }),
        "The released context package install changed while staging.",
      );
      renameSync(join(stage, name), destination);
      moved.push(destination);
    }
    return verifyPackageInstall(contextRoot, lock);
  } catch (error) {
    for (const directory of moved) rmSync(directory, { recursive: true, force: true });
    throw error;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function releasePin(context, lock) {
  const retained = lock.retainedPublication;
  ok(
    retained?.contextId === context.id &&
      [retained.artifactSha256, retained.manifestDigest, retained.handoffId].every((value) =>
        hash.test(value ?? ""),
      ) &&
      retained.artifactSha256 === lock.handoffArchive.sha256 &&
      lock.handoffArchive.filename === "retained-publication.zip" &&
      isObjectId(retained.documentation?.revision) &&
      isObjectId(retained.documentation?.tree) &&
      retained.release?.tag === context.release?.tag &&
      retained.release?.url === context.release?.url &&
      retained.release?.status === lock.releaseStatus &&
      retained.release?.publishedAt?.slice(0, 10) === context.release?.date &&
      context.release?.sourceRevision === lock.commitSha,
    "The released context needs its approved retained-publication binding.",
  );
  return retained;
}

function compareIndexed(manifest, path, bytes) {
  const matches = manifest.files.filter((file) => file.path === path);
  ok(
    matches.length === 1 &&
      matches[0].bytes === bytes.length &&
      matches[0].sha256 === digest(bytes),
    "Retained release file differs from its original manifest: " + path,
  );
}

function readReleasedPackages(context, lock, retainedBytes) {
  const pin = releasePin(context, lock);
  const isHistorical =
    context.status === "archived" && lock.sourceRepository === historicalCoreGitUrl;
  ok(
    isHistorical || lock.sourceRepository === coreGitUrl,
    "The retained publication has an unexpected Core repository.",
  );
  const sourceRepository = isHistorical
    ? historicalCoreGitUrl.slice("https://github.com/".length, -4)
    : coreRepository;
  const targetRepository = isHistorical ? historicalWebsiteRepository : websiteRepository;
  const archive = readRetainedArchive(retainedBytes, {
    artifactSha256: pin.artifactSha256,
    packagePaths: Object.values(lock.packageTarballs),
  });
  const manifestBytes = archive.get("website-handoff.json");
  ok(
    digest(manifestBytes) === pin.manifestDigest,
    "The original release manifest differs from the accepted digest.",
  );
  deepStrictEqual(
    json(archive.get("context-binding.json")),
    {
      schemaVersion: 1,
      contextId: context.id,
      releaseManifestSha256: pin.manifestDigest,
    },
    "The retained publication binds a different Website context.",
  );
  const manifest = json(manifestBytes);
  deepStrictEqual(
    {
      handoffId: manifest.handoffId,
      schemaVersion: manifest.schemaVersion,
      mode: manifest.mode,
      sourceRepository: manifest.sourceRepository,
      targetRepository: manifest.targetRepository,
      frameworkVersion: manifest.frameworkVersion,
      intendedVersionContext: manifest.intendedVersionContext,
      releaseStatus: manifest.releaseStatus,
      packageSource: manifest.packageSource,
      release: manifest.release,
      documentation: manifest.documentation.proposed,
      previous: manifest.documentation.previous,
    },
    {
      handoffId: pin.handoffId,
      schemaVersion: 1,
      mode: "release",
      sourceRepository,
      targetRepository,
      frameworkVersion: lock.frameworkVersion,
      intendedVersionContext: lock.frameworkVersion,
      releaseStatus: lock.releaseStatus,
      packageSource: { revision: lock.commitSha, tree: lock.sourceTree },
      release: pin.release,
      documentation: pin.documentation,
      previous: null,
    },
    "The retained release does not match the existing package and documentation publication pins.",
  );
  const packages = manifest.packageArtifactReference.packages;
  ok(
    manifest.packageArtifactReference.kind === "npm-exact" &&
      manifest.packageArtifactReference.sha256 === null &&
      packages.length === 6 &&
      new Set(packages.map(({ name }) => name)).size === 6,
    "The retained release must include the six coordinated package artifacts.",
  );
  const evidenceBytes = archive.get(releaseEvidenceName);
  compareIndexed(manifest, releaseEvidenceName, evidenceBytes);
  const { metadata, registryEvidence } = json(evidenceBytes);
  deepStrictEqual(
    metadata,
    pin.release,
    "The retained publication evidence identifies a different release.",
  );
  ok(
    registryEvidence.length === packages.length,
    "The retained evidence must cover all six packages.",
  );
  const workflow = registryEvidence[0].publicationWorkflow;
  ok(
    /^\.github\/workflows\/[a-z\d][a-z\d._-]*\.ya?ml$/i.test(workflow),
    "Invalid retained publication workflow.",
  );
  return new Map(
    packages.map((entry, index) => {
      const { name, path } = entry;
      ok(Object.hasOwn(lock.packageTarballs, name), "Unknown retained package " + name);
      deepStrictEqual(
        entry,
        {
          name,
          path: lock.packageTarballs[name],
          bytes: lock.packages[name].bytes,
          ...lock.packageHashes[name],
        },
        "The retained package differs from the accepted lock.",
      );
      deepStrictEqual(
        registryEvidence[index],
        {
          ...entry,
          version: lock.frameworkVersion,
          sourceRepository,
          sourceCommit: lock.commitSha,
          publicationWorkflow: workflow,
          archiveBytes: entry.bytes,
          attestationSha256: registryEvidence[index].attestationSha256,
        },
        "Retained publication evidence differs for " + name,
      );
      ok(
        hash.test(registryEvidence[index].attestationSha256 ?? ""),
        "Invalid retained attestation digest for " + name,
      );
      const bytes = archive.get(path);
      compareIndexed(manifest, path, bytes);
      return [name, bytes];
    }),
  );
}

function hydrateContextPackages(root, context, lock, bytes) {
  const contextRoot = join(root, context.root);
  ok(
    lstatSync(contextRoot).isDirectory() &&
      (relative(realpathSync(root), realpathSync(contextRoot)).replaceAll("\\", "/") || ".") ===
        context.root,
    "The released context must resolve inside its registered directory.",
  );
  return installReleasedPackages(contextRoot, lock, readReleasedPackages(context, lock, bytes));
}

function archiveUrl(baseUrl, sha256) {
  ok(baseUrl, "Set ABGIN_RELEASED_ARCHIVE_BASE_URL or supply the local retained publication ZIP.");
  const base = new URL(baseUrl);
  ok(
    base.protocol === "https:" &&
      !base.username &&
      !base.password &&
      !base.search &&
      !base.hash &&
      base.pathname.endsWith("/"),
    "ABGIN_RELEASED_ARCHIVE_BASE_URL must be an approved HTTPS directory URL ending with a slash.",
  );
  return new URL(sha256 + ".zip", base);
}

export async function prepareReleasedContexts(root, baseUrl, { bundles = new Map() } = {}) {
  const { versions } = readDocumentationRegistry(root);
  const prepared = [];
  for (const context of versions) {
    if (!context.release) continue;
    const lock = readFrameworkLock(
      join(root, context.root, "framework.lock.json"),
      releaseStatuses,
    );
    // Older manually installed contexts continue using their existing verified files.
    if (!lock.retainedPublication) continue;
    const pin = releasePin(context, lock);
    const bytes =
      bundles.get(context.id) ??
      (await downloadTrustedArchive(archiveUrl(baseUrl, pin.artifactSha256), pin.artifactSha256));
    hydrateContextPackages(root, context, lock, bytes);
    prepared.push(context.id);
  }
  ok(
    [...bundles.keys()].every((id) => prepared.includes(id)),
    "A retained bundle targets an unknown or unbound Website context.",
  );
  return prepared;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [command, ...args] = process.argv.slice(2);
  ok(
    command === "prepare" && args.length % 3 === 0,
    "Use released-packages.mjs prepare [--retained <context> <ZIP>].",
  );
  const bundles = new Map();
  for (let index = 0; index < args.length; index += 3) {
    const [option, id, path] = args.slice(index, index + 3);
    ok(
      option === "--retained" && !bundles.has(id),
      "Each local retained ZIP needs a unique context ID.",
    );
    bundles.set(id, readFileSync(path));
  }
  const prepared = await prepareReleasedContexts(
    websiteRoot,
    process.env.ABGIN_RELEASED_ARCHIVE_BASE_URL,
    { bundles },
  );
  console.log(JSON.stringify({ prepared }));
}
