import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readChangelog, verifyChangelogAdvancement } from "../changelog.mjs";
import { articlePlan } from "../content-registry.mjs";
import { gitObjectId, readSourceProof } from "../content-source.mjs";
import { prepareSnapshot } from "../content.mjs";
import {
  prepareDocumentationVersion,
  readDocumentationRegistry,
  readDocumentationVersions,
} from "../documentation-versions.mjs";
import { newerStable, takeFromFramework } from "../documents.mjs";
import { readFrameworkLock, verifyPackageInstall } from "../framework.mjs";
import {
  coreGitUrl,
  coreRepository,
  coreRepositoryId,
  isOfficialCoreOrigin,
  releasedPackages,
} from "../repository-identity.mjs";
import { boundedRequest, discardResponse, readBoundedBody } from "./github-rest.mjs";

const registry = "https://registry.npmjs.org";
const oid = /^[a-f0-9]{40}$/;
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const changelog = "CHANGELOG.md";
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const writeJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
const hash = (algorithm, bytes, encoding = "hex") =>
  createHash(algorithm).update(bytes).digest(encoding);

function git(directory, args) {
  return execFileSync(
    "git",
    ["--no-optional-locks", "--no-replace-objects", "-C", directory, ...args],
    {
      maxBuffer: 16 * 1024 * 1024,
    },
  );
}

function npm(cwd, command) {
  const args = command === "lock" ? ["install", "--package-lock-only"] : ["ci"];
  args.push("--ignore-scripts", "--no-audit", "--no-fund", `--registry=${registry}/`);
  const options = { cwd, stdio: "inherit" };
  if (process.platform === "win32")
    execFileSync("cmd.exe", ["/d", "/s", "/c", "npm.cmd " + args.join(" ")], options);
  else execFileSync("npm", args, options);
}

function publication(path) {
  const bytes = readFileSync(path);
  assert(bytes.length <= 16_384);
  const receipt = JSON.parse(bytes.toString("utf8"));
  const { tag, version, commit, tree } = receipt;
  assert(
    receipt.schemaVersion === 1 &&
      receipt.repository === coreRepository &&
      receipt.repositoryId === coreRepositoryId,
  );
  assert(receipt.run?.conclusion === "success" && stable.test(version) && tag === `v${version}`);
  assert(oid.test(commit) && oid.test(tree));
  releasedPackages(receipt.packages.map(({ name }) => name));
  for (const { name, version: actualVersion, latest, integrity, tarball } of receipt.packages) {
    const basename = name.split("/")[1];
    assert(
      actualVersion === version &&
        latest === version &&
        /^sha512-[A-Za-z0-9+/]{86}==$/.test(integrity),
    );
    assert.equal(tarball, `${registry}/${name}/-/${basename}-${version}.tgz`);
  }
  return { receipt, bytes };
}

function documentationSource(core, receipt, revision = receipt.commit) {
  const text = (args) => git(core, args).toString().trim();
  assert(oid.test(revision), "An exact documentation commit is required");
  assert(isOfficialCoreOrigin(text(["remote", "get-url", "origin"])));
  assert.equal(text(["rev-parse", "HEAD"]), revision);
  assert.equal(text(["rev-parse", `${receipt.commit}^{tree}`]), receipt.tree);
  const tree = text(["rev-parse", `${revision}^{tree}`]);
  if (revision !== receipt.commit) {
    git(core, ["merge-base", "--is-ancestor", receipt.commit, revision]);
    assert.equal(
      text(["rev-parse", `${revision}:packages`]),
      text(["rev-parse", `${receipt.commit}:packages`]),
      "The documentation update must preserve the published package sources",
    );
  }
  return { revision, tree };
}

function sourceObjects(core, commit) {
  const selected = new Set([
    ...articlePlan.map(({ sourcePath }) => sourcePath),
    "docs/public-api.json",
  ]);
  const records = {};
  for (const entry of git(core, ["ls-tree", "-r", "-t", "-z", commit])
    .toString()
    .split("\0")
    .filter(Boolean)) {
    const [, mode, kind, gitObject, path] =
      /^(\d+) (tree|blob) ([a-f0-9]{40})\t(.+)$/u.exec(entry) ?? [];
    if (
      selected.has(path) ||
      path === "docs/components" ||
      path === "examples/documentation" ||
      /^docs\/components\/[a-z][a-z0-9-]*\.md$/u.test(path) ||
      path?.startsWith("examples/documentation/")
    ) {
      assert(kind === "tree" || mode === "100644", "An approved source is not an ordinary file");
      records[path + (kind === "tree" ? "/" : "")] = { gitObject, kind };
    }
  }
  return records;
}

function pinPackages(root, { version, packages }) {
  const path = join(root, "package.json");
  const manifest = readJson(path);
  for (const field of ["dependencies", "devDependencies"]) {
    for (const name of Object.keys(manifest[field] ?? {}))
      if (name === "abgin" || name.startsWith("@abgin/")) delete manifest[field][name];
  }
  manifest.dependencies = Object.fromEntries(
    [...Object.entries(manifest.dependencies), ...packages.map(({ name }) => [name, version])].sort(
      ([a], [b]) => a.localeCompare(b, "en"),
    ),
  );
  if (manifest.overrides) {
    delete manifest.overrides["@abgin/core"];
    if (!Object.keys(manifest.overrides).length) delete manifest.overrides;
  }
  const preparePackages = "node scripts/sync/registry-release.mjs hydrate --use-root-install";
  for (const script of ["dev", "build", "verify"])
    manifest.scripts[`pre${script}`] = preparePackages;
  manifest.scripts.build = manifest.scripts.build.replace(
    "node scripts/content.mjs verify && ",
    "",
  );
  manifest.scripts["content:verify"] = "node scripts/documentation-versions.mjs verify";
  manifest.scripts.verify = manifest.scripts.verify.replace(
    "npm run candidate:verify && npm run candidate:verify-installed",
    "node scripts/framework.mjs verify-installed",
  );
  writeJson(path, manifest);
  for (const file of ["src/scripts/site.ts", "src/styles/site.css"]) {
    const target = join(root, file);
    const original = readFileSync(target, "utf8");
    const source = original
      .replaceAll("@abgin/ui-release/", "@abgin/ui/")
      .replaceAll("@abgin/css-release/", "@abgin/css/");
    if (source !== original) writeFileSync(target, source);
  }
}

function verifyNpmLock(root, receipt) {
  const { packages } = readJson(join(root, "package-lock.json"));
  for (const item of receipt.packages) {
    const entry = packages[`node_modules/${item.name}`];
    assert.deepEqual(
      [packages[""].dependencies[item.name], entry?.version, entry?.integrity, entry?.resolved],
      [receipt.version, receipt.version, item.integrity, item.tarball],
      `The npm lock differs for ${item.name}`,
    );
    assert.equal(
      Object.keys(packages).filter((path) => path.endsWith("node_modules/" + item.name)).length,
      1,
      `The npm graph contains a second copy of ${item.name}`,
    );
  }
  assert(
    !Object.values(packages).some(({ resolved }) => resolved?.startsWith("file:")),
    "The published graph contains private file dependencies",
  );
}

async function downloadPackages(root, receipt) {
  const files = await Promise.all(
    receipt.packages.map(async ({ name, version, integrity, tarball }) => {
      const path = `package-candidates/${name.slice(1).replace("/", "-")}-${version}.tgz`;
      const file = join(root, path);
      let bytes;
      if (existsSync(file)) bytes = readFileSync(file);
      else {
        const response = await boundedRequest(fetch, tarball, {
          headers: { "Accept-Encoding": "identity" },
        });
        if (response?.status !== 200) {
          await discardResponse(response);
          throw new Error(`The exact public tarball is unavailable for ${name}.`);
        }
        bytes = await readBoundedBody(response, 32 * 1024 * 1024);
      }
      const sha512 = hash("sha512", bytes);
      assert.equal(
        "sha512-" + Buffer.from(sha512, "hex").toString("base64"),
        integrity,
        `${name} archive integrity mismatch`,
      );
      if (!existsSync(file)) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, bytes, { flag: "wx" });
      }
      return { name, path, sha512, sha256: hash("sha256", bytes), integrity, size: bytes.length };
    }),
  );
  return files;
}

function readPriorChangelog(root, lock) {
  const path = join(root, "content-snapshot");
  const source = readFileSync(join(path, "changelog.md"));
  const end = source.indexOf("\n---\n", 4);
  assert(source.subarray(0, 4).equals(Buffer.from("---\n")) && end >= 0);
  const bytes = source.subarray(end + 5);
  const proof = readSourceProof(lock, readJson(join(path, "source-proof.json")));
  assert.equal(gitObjectId("blob", bytes), proof.find(changelog)?.gitObject);
  return bytes.toString("utf8");
}

/**
 * What an older version needs: which packages it had, and which commit of the framework its texts are from. The packages
 * come from npm again, and the texts from that commit, so nothing is stored twice.
 */
function archiveSource(root, old) {
  const archived = `documentation-contexts/${old.id}`;
  const destination = join(root, archived);
  assert(!existsSync(destination), "The current documentation context already has an archive");
  mkdirSync(destination, { recursive: true });
  cpSync(join(root, "framework.lock.json"), join(destination, "framework.lock.json"));
  if (old.status === "stable") {
    cpSync(join(root, "registry-publication.json"), join(destination, "registry-publication.json"));
    const original = readJson(join(root, "package.json"));
    writeJson(join(destination, "package.json"), {
      name: `abgin-docs-${old.id}`,
      private: true,
      dependencies: Object.fromEntries(
        Object.entries(original.dependencies).filter(([name]) => name.startsWith("@abgin/")),
      ),
    });
    npm(destination, "lock");
  }
  return archived;
}

/** The texts of an older version, from the commit of the framework that its lock names. Every file is compared with it. */
function restoreSnapshot(root, { id, root: directory }) {
  const { sourceRepository, documentationRevision, commitSha } = readJson(
    join(root, directory, "framework.lock.json"),
  );
  assert(isOfficialCoreOrigin(sourceRepository) && oid.test(documentationRevision));
  const core = mkdtempSync(join(tmpdir(), "abgin-core-"));
  try {
    execFileSync("git", ["init", "--quiet", core]);
    const revisions = [...new Set([documentationRevision, commitSha])];
    git(core, ["fetch", "--quiet", "--no-tags", "--depth=1", sourceRepository, ...revisions]);
    prepareDocumentationVersion(id, core, { root, includePackageTrees: true });
  } finally {
    rmSync(core, { recursive: true, force: true });
  }
}

async function installPublishedContext(root, install) {
  const { receipt } = publication(join(root, "registry-publication.json"));
  verifyNpmLock(root, receipt);
  await downloadPackages(root, receipt);
  if (install) npm(root, "ci");
  const lock = readFrameworkLock(join(root, "framework.lock.json"), ["stable"]);
  verifyPackageInstall(root, lock);
}

async function hydrate(root, { includeRoot = true, useRootInstall = false } = {}) {
  const { versions } = readDocumentationRegistry(root);
  for (const entry of versions) {
    if (entry.status !== "stable" && entry.status !== "archived") continue;
    if (entry.root === "." && !includeRoot) continue;
    const context = join(root, entry.root);
    assert(
      existsSync(join(context, "registry-publication.json")),
      "The public context has no exact npm receipt",
    );
    const install =
      !useRootInstall || (entry.root !== "." && !existsSync(join(context, "node_modules")));
    await installPublishedContext(context, install);
    if (!existsSync(join(context, "content-snapshot"))) restoreSnapshot(root, entry);
  }
}

/** `0.5.1` corrects `0.5.0` and takes its place. `0.6.0` is a new version, and the older one can still be read. */
export const correctsVersion = (version, old) =>
  version.split(".").slice(0, 2).join(".") === old.split(".").slice(0, 2).join(".");

async function prepare(root, receiptPath, core, documentationRevision, { replace } = {}) {
  const { receipt, bytes } = publication(receiptPath);
  const documentation = documentationSource(core, receipt, documentationRevision);
  const registry = readDocumentationRegistry(root);
  const old = registry.versions.find(({ root: path }) => path === ".");
  const previous = readJson(join(root, "framework.lock.json"));
  assert(old && registry.default === old.id, "The default documentation must use the active root");
  if (old.status === "stable" && !newerStable(receipt.version, previous.frameworkVersion))
    return false;
  if (old.status === "stable") {
    await verifyChangelogAdvancement(
      readPriorChangelog(root, previous),
      git(core, ["show", `${documentation.revision}:${changelog}`]).toString("utf8"),
      receipt.version,
    );
  }
  replace ??=
    old.status === "stable" && correctsVersion(receipt.version, previous.frameworkVersion);
  const archive = replace ? undefined : archiveSource(root, old);
  const context = "v" + receipt.version.replaceAll(".", "-");
  const historical = registry.versions
    .filter(
      ({ id, status }) => ["stable", "archived"].includes(status) && !(replace && id === old.id),
    )
    .map((item) => (item.id === old.id ? { ...item, root: archive } : item));
  assert(
    !historical.some(({ id }) => id === context),
    "The released version already has an archived context",
  );
  pinPackages(root, receipt);
  npm(root, "lock");
  verifyNpmLock(root, receipt);
  const archives = await downloadPackages(root, receipt);
  npm(root, "ci");
  const lock = {
    frameworkVersion: receipt.version,
    frameworkRef: coreGitUrl + "#" + receipt.commit,
    commitSha: receipt.commit,
    sourceRepository: coreGitUrl,
    sourceRepositoryId: coreRepositoryId,
    sourceTree: receipt.tree,
    documentationRevision: documentation.revision,
    documentationSourceTree: documentation.tree,
    documentationSourceObjects: sourceObjects(core, documentation.revision),
    generatedAt: receipt.publishedAt,
    releaseStatus: "stable",
    changelogSourcePath: changelog,
    publicApiSourcePath: "docs/public-api.json",
    registryPublication: {
      schemaVersion: 1,
      tag: receipt.tag,
      receiptSha256: hash("sha256", bytes),
    },
    packageTarballs: {},
    packageHashes: {},
    packages: {},
  };
  for (const { name, path, sha512, sha256, integrity, size } of archives) {
    const manifest = readJson(join(root, "node_modules", name, "package.json"));
    assert(
      manifest.name === name && manifest.version === receipt.version && manifest.private !== true,
    );
    lock.packageTarballs[name] = path;
    lock.packageHashes[name] = { sha512, sha256, integrity };
    lock.packages[name] = {
      version: manifest.version,
      private: false,
      bytes: size,
      exports: manifest.exports,
      dependencies: manifest.dependencies ?? {},
      peerDependencies: manifest.peerDependencies ?? {},
    };
  }
  writeFileSync(join(root, "registry-publication.json"), bytes);
  writeJson(join(root, "framework.lock.json"), lock);
  const { resolvePackage } = verifyPackageInstall(root, lock);
  const metadata = readJson(resolvePackage("@abgin/css/components.json"));
  prepareSnapshot(core, root, {
    lock,
    includePackageTrees: true,
    metadata,
    exampleOptions: {
      resolvePackage,
      components: metadata,
      classIndex: readJson(resolvePackage("@abgin/css/classes.json")),
      frameworkVersion: receipt.version,
      requireFeatureExamples: true,
      requireQuickStart: true,
      publicPackages: true,
    },
  });
  const { taken, gone } = takeFromFramework(core, join(root, "documents"), receipt.version);
  console.log(`Pages that are new or changed: ${taken.join(", ") || "none"}.`);
  if (gone.length) console.log(`Pages that stay for older versions only: ${gone.join(", ")}.`);
  writeJson(join(root, "documentation-versions.json"), {
    schemaVersion: 1,
    default: context,
    latestStable: context,
    changelog: context,
    versions: [
      ...historical,
      {
        id: context,
        label: receipt.version,
        status: "stable",
        root: ".",
        release: {
          tag: receipt.tag,
          url: `https://github.com/${coreRepository}/releases/tag/${receipt.tag}`,
          prerelease: false,
          sourceRevision: receipt.commit,
          date: receipt.publishedAt.slice(0, 10),
        },
      },
    ],
  });
  await hydrate(root, { includeRoot: false });
  const { releases } = await readChangelog(readDocumentationVersions(root));
  assert.equal(
    releases.filter(({ version, status }) => version === receipt.version && status === "released")
      .length,
    1,
    "The Core documentation needs one matching Changelog release section",
  );
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, ...args] = process.argv.slice(2);
  const root = process.cwd();
  if (
    action === "hydrate" &&
    (!args.length || (args.length === 1 && args[0] === "--use-root-install"))
  ) {
    await hydrate(root, { useRootInstall: args.length > 0 });
  } else if (
    action === "prepare" &&
    (args.length === 2 ||
      args.length === 3 ||
      (args.length === 4 && ["--replace", "--keep"].includes(args[3])))
  ) {
    // --replace drops the documentation of the version it moves on from, and --keep keeps it. Without them, a
    // correction such as 0.5.1 takes the place of 0.5.0.
    const updated = await prepare(root, resolve(args[0]), resolve(args[1]), args[2], {
      replace: args[3] && args[3] === "--replace",
    });
    if (process.env.GITHUB_OUTPUT)
      writeFileSync(process.env.GITHUB_OUTPUT, `updated=${updated}\n`, { flag: "a" });
    if (!updated) console.log("Website main already represents this or a newer version.");
  } else {
    throw new Error(
      "Run hydrate [--use-root-install] or prepare <verified receipt> <Core checkout> [documentation commit [--replace | --keep]].",
    );
  }
}
