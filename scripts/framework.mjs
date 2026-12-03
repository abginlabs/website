import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";
import { candidateStatus, isFrameworkVersion, readSourceIdentities } from "./content-source.mjs";
import { coreGitUrl, coreRepository, coreRepositoryId } from "./repository-identity.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const scopedNames = ["@abgin/core", "@abgin/css", "@abgin/glass", "@abgin/tailwind", "@abgin/ui"];
const legacyNames = [...scopedNames, "abgin"];
const registryNames = ["@abgin/abgin", ...scopedNames, "@abgin/icons"].sort();
const corePublicationWorkflowId = 439709868;
const hasRegistryPublication = (lock) => Object.hasOwn(lock, "registryPublication");
const packageNames = (lock) => (hasRegistryPublication(lock) ? registryNames : legacyNames);
const sha = (algorithm, bytes, encoding = "hex") =>
  createHash(algorithm).update(bytes).digest(encoding);
const parseJson = (bytes) => JSON.parse(bytes.toString("utf8"));
const isHex = (value, length) =>
  typeof value === "string" && value.length === length && /^[a-f0-9]+$/.test(value);

export function readFrameworkLock(
  path = join(root, "framework.lock.json"),
  allowedStatuses = [candidateStatus],
) {
  return validateFrameworkLock(parseJson(readFileSync(path)), allowedStatuses);
}

export function validateFrameworkLock(
  lock,
  allowedStatuses = [candidateStatus],
  { rehearsal = false } = {},
) {
  readSourceIdentities(lock);
  assert.equal(lock.frameworkRef, lock.sourceRepository + "#" + lock.commitSha);
  assert.ok(isFrameworkVersion(lock.frameworkVersion), "An exact framework version is required");
  assert.ok(
    allowedStatuses.includes(lock.releaseStatus),
    "The package release status differs from its approved context",
  );
  if (lock.releaseStatus === candidateStatus && lock.sourceRepository === coreGitUrl) {
    assert.equal(
      lock.sourceRepositoryId,
      coreRepositoryId,
      "The candidate Core repository ID differs",
    );
    assert.equal(
      lock.candidateId,
      `abgin-${lock.frameworkVersion}-abginlabs-${lock.commitSha}`,
      "The candidate identity differs from its immutable source",
    );
    assert.ok(
      lock.candidatePurpose === "official" ||
        (lock.candidatePurpose === "rehearsal" &&
          !process.env.GITHUB_ACTIONS &&
          (rehearsal || process.env.ABGIN_CANDIDATE_REHEARSAL === "1")),
      "The candidate must be sealed. Rehearsal candidates are restricted to an explicit local build",
    );
  }
  if (hasRegistryPublication(lock)) {
    const publication = lock.registryPublication;
    assert.ok(
      lock.releaseStatus === "stable" &&
        !lock.frameworkVersion.includes("-") &&
        lock.sourceRepository === coreGitUrl &&
        lock.sourceRepositoryId === coreRepositoryId &&
        !Object.hasOwn(lock, "handoffArchive") &&
        !Object.hasOwn(lock, "retainedPublication") &&
        publication &&
        Object.keys(publication).sort().join(",") === "receiptSha256,schemaVersion,tag" &&
        publication.schemaVersion === 1 &&
        publication.tag === `v${lock.frameworkVersion}` &&
        isHex(publication.receiptSha256, 64),
      "The stable release needs its exact Core registry publication receipt",
    );
  } else {
    assert.ok(isHex(lock.handoffArchive.sha256, 64), "The accepted handoff SHA-256 is required");
  }
  const names = packageNames(lock);
  for (const records of [lock.packages, lock.packageTarballs, lock.packageHashes]) {
    assert.deepEqual(
      Object.keys(records).sort(),
      names,
      `The lock must record the exact ${names.length} Abgin packages`,
    );
  }
  for (const name of names) {
    const file = name.replace("@", "").replace("/", "-") + "-" + lock.frameworkVersion + ".tgz";
    assert.equal(
      lock.packageTarballs[name],
      "package-candidates/" + file,
      name + " needs a portable tarball path",
    );
    assert.equal(
      lock.packages[name].private,
      lock.releaseStatus === candidateStatus,
      name + " visibility differs from the accepted package status",
    );
    assert.equal(
      lock.packages[name].version,
      lock.frameworkVersion,
      name + " version differs from the framework",
    );
    const { sha256, sha512, integrity } = lock.packageHashes[name];
    assert.ok(isHex(sha256, 64) && isHex(sha512, 128), name + " has an invalid digest");
    assert.equal(
      integrity,
      "sha512-" + Buffer.from(sha512, "hex").toString("base64"),
      name + " has inconsistent SRI",
    );
  }
  return lock;
}

function unpackTarball(bytes) {
  const tar = gunzipSync(bytes);
  const members = new Map();
  for (let offset = 0; offset + 512 <= tar.length;) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) break;
    const field = (start, end) => header.subarray(start, end).toString("utf8").split("\0", 1)[0];
    const name = [field(345, 500), field(0, 100)].filter(Boolean).join("/");
    const size = Number.parseInt(field(124, 136).trim(), 8);
    const type = field(156, 157);
    assert.ok(
      Number.isSafeInteger(size) && size >= 0 && offset + 512 + size <= tar.length,
      "Malformed tar entry",
    );
    assert.ok(
      name.startsWith("package/") && !name.split("/").includes("..") && !name.includes("\\"),
      "Unexpected tar path",
    );
    if (type === "" || type === "0") {
      const member = name.slice("package/".length);
      assert.ok(!members.has(member), "Duplicate tar member: " + member);
      members.set(member, tar.subarray(offset + 512, offset + 512 + size));
    } else {
      assert.equal(type, "5", "Expected a regular file or directory in the package tarball");
    }
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  return members;
}

export function verifyCandidate(lock, name, bytes) {
  const identity = lock.packages[name];
  const digest = lock.packageHashes[name];
  assert.equal(sha("sha256", bytes), digest.sha256, name + " SHA-256 mismatch");
  assert.equal(sha("sha512", bytes), digest.sha512, name + " SHA-512 mismatch");
  assert.equal(bytes.byteLength, identity.bytes, name + " size mismatch");
  const members = unpackTarball(bytes);
  const manifest = parseJson(members.get("package.json"));
  assert.equal(manifest.name, name);
  assert.equal(manifest.version, identity.version);
  assert.equal(manifest.private === true, identity.private);
  assert.deepEqual(manifest.dependencies ?? {}, identity.dependencies);
  assert.deepEqual(manifest.peerDependencies ?? {}, identity.peerDependencies);
  assert.deepEqual(manifest.exports, identity.exports);
  return { members, manifest };
}

function readCandidates(lock, readBytes) {
  return packageNames(lock).map((name) => {
    const path = lock.packageTarballs[name];
    const bytes = readBytes(path);
    return { name, path, bytes, ...verifyCandidate(lock, name, bytes) };
  });
}

function prepareCandidates(lock, path) {
  assert.ok(path, "Pass the complete path to the accepted private candidate ZIP");
  const archive = resolve(path);
  assert.equal(
    sha("sha256", readFileSync(archive)),
    lock.handoffArchive.sha256,
    "Accepted handoff ZIP SHA-256 mismatch",
  );
  const windows = process.platform === "win32";
  const candidates = readCandidates(lock, (name) =>
    execFileSync(
      windows ? "tar.exe" : "unzip",
      windows ? ["-xOf", archive, name] : ["-p", archive, name],
    ),
  );
  for (const candidate of candidates) {
    const destination = join(root, candidate.path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, candidate.bytes);
  }
  return candidates;
}

function verifiedInstall(installRoot, candidates) {
  const manifests = {};
  const installed = [];
  const packageRoots = {};
  const filesByPackage = new Map();
  const localRequire = createRequire(join(installRoot, "package.json"));
  const nodeModules = join(realpathSync(installRoot), "node_modules");
  assert.ok(
    lstatSync(nodeModules).isDirectory(),
    "The context needs its own node_modules directory",
  );
  for (const { name, members } of candidates) {
    const manifestPath = realpathSync(localRequire.resolve(name + "/package.json"));
    const nodeModulesPath = relative(nodeModules, manifestPath);
    assert.ok(
      nodeModulesPath && !nodeModulesPath.startsWith("..") && !isAbsolute(nodeModulesPath),
      name + " resolves outside the selected package install",
    );
    manifests[name] = manifestPath;
    packageRoots[name] = dirname(manifestPath);
    filesByPackage.set(name, members);
    assert.ok(
      readFileSync(manifestPath).equals(members.get("package.json")),
      name + " installed manifest differs from the tarball",
    );
    for (const [path, bytes] of members) {
      const file = join(packageRoots[name], path);
      const actualRelative = relative(packageRoots[name], realpathSync(file)).replaceAll("\\", "/");
      assert.ok(
        actualRelative === path && readFileSync(file).equals(bytes),
        name + " installed file differs: " + path,
      );
    }
    installed.push({ name, files: members.size, resolved: nodeModulesPath.replaceAll("\\", "/") });
  }
  for (const name of ["@abgin/ui", "@abgin/glass"]) {
    const resolved = createRequire(manifests[name]).resolve("@abgin/core/package.json");
    assert.equal(
      realpathSync(resolved),
      manifests["@abgin/core"],
      name + " resolves a different Core package",
    );
  }
  function resolvePackage(specifier) {
    const name = [...filesByPackage.keys()].find(
      (candidate) => specifier === candidate || specifier.startsWith(candidate + "/"),
    );
    assert.ok(name, "Unknown framework package import " + specifier);
    const file = realpathSync(localRequire.resolve(specifier));
    const path = relative(packageRoots[name], file).replaceAll("\\", "/");
    assert.ok(
      filesByPackage.get(name).has(path),
      specifier + " resolves outside the verified package files",
    );
    return file;
  }
  return { installed, packageRoots, resolvePackage };
}

function verifyRegistryPublication(installRoot, lock) {
  const path = join(installRoot, "registry-publication.json");
  assert.ok(
    lstatSync(path).isFile() &&
      relative(realpathSync(installRoot), realpathSync(path)) === "registry-publication.json",
    "The registry publication receipt must be a regular file in the release root",
  );
  const bytes = readFileSync(path);
  assert.equal(
    sha("sha256", bytes),
    lock.registryPublication.receiptSha256,
    "Registry receipt SHA-256 mismatch",
  );
  const receipt = parseJson(bytes);
  assert.deepEqual(
    [
      receipt.schemaVersion,
      receipt.repository,
      receipt.repositoryId,
      receipt.tag,
      receipt.version,
      receipt.commit,
      receipt.tree,
      receipt.publishedAt,
    ],
    [
      1,
      coreRepository,
      coreRepositoryId,
      lock.registryPublication.tag,
      lock.frameworkVersion,
      lock.commitSha,
      lock.sourceTree,
      lock.generatedAt,
    ],
    "The registry receipt differs from the locked Core publication",
  );
  assert.ok(
    ["commit", "tag"].includes(receipt.tagType) &&
      Number.isSafeInteger(receipt.releaseId) &&
      receipt.releaseId > 0 &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(receipt.publishedAt) &&
      Number.isFinite(Date.parse(receipt.publishedAt)),
    "The registry receipt must identify a dated Core release",
  );
  assert.ok(
    receipt.run?.conclusion === "success" &&
      receipt.run.workflowId === corePublicationWorkflowId &&
      [receipt.run.id, receipt.run.attempt].every((id) => Number.isSafeInteger(id) && id > 0),
    "The registry receipt must identify a successful publication run",
  );
  assert.deepEqual(
    receipt.packages.map(({ name }) => name).sort(),
    registryNames,
    "The registry receipt must record all seven published packages",
  );
  for (const { name, version, latest, integrity, tarball } of receipt.packages) {
    const basename = name.split("/")[1];
    assert.deepEqual(
      [version, latest, integrity, tarball],
      [
        lock.frameworkVersion,
        lock.frameworkVersion,
        lock.packageHashes[name].integrity,
        `https://registry.npmjs.org/${name}/-/${basename}-${lock.frameworkVersion}.tgz`,
      ],
      `The registry receipt differs from the locked package ${name}`,
    );
  }
}

export function verifyPackageInstall(installRoot, lock) {
  if (hasRegistryPublication(lock)) {
    validateFrameworkLock(lock, ["stable"]);
    verifyRegistryPublication(installRoot, lock);
  }
  const artifacts = readCandidates(lock, (path) => {
    const archive = join(installRoot, path);
    assert.ok(
      lstatSync(archive, { throwIfNoEntry: false })?.isFile(),
      "Missing package artifact " + path,
    );
    assert.equal(
      relative(realpathSync(installRoot), realpathSync(archive)).replaceAll("\\", "/"),
      path,
      "Package artifact resolves outside the context: " + path,
    );
    return readFileSync(archive);
  });
  return verifiedInstall(installRoot, artifacts);
}

async function verifyInstalled(candidates, lock) {
  const { installed, resolvePackage } = verifiedInstall(root, candidates);
  const { configure } = await import("@abgin/core/config");
  const { tabs } = await import("@abgin/ui/tabs");
  const { createGlassLoader } = await import("@abgin/glass/loader");
  const umbrella = hasRegistryPublication(lock) ? "@abgin/abgin" : "abgin";
  const { start } = await import(pathToFileURL(resolvePackage(umbrella)).href);
  assert.ok(
    [configure, tabs.mount, createGlassLoader, start].every((value) => typeof value === "function"),
  );
  for (const specifier of [
    "@abgin/css/standard.css",
    "@abgin/css/prose.css",
    "@abgin/css/components/code.css",
    "@abgin/css/components/kbd.css",
    "@abgin/css/components.json",
    "@abgin/css/classes.json",
    "@abgin/css/tokens.json",
    "@abgin/css/surfaces.json",
    `${umbrella}/manifest.json`,
  ]) {
    assert.ok(existsSync(require.resolve(specifier)), specifier + " did not resolve");
  }
  const [{ compile }, { default: plugin }] = await Promise.all([
    import("tailwindcss"),
    import("@abgin/tailwind"),
  ]);
  const compiler = await compile(
    '@import "tailwindcss/utilities.css" layer(utilities); @plugin "@abgin/tailwind";',
    {
      base: root,
      loadStylesheet: async (id) => ({
        path: id,
        base: root,
        content: readFileSync(require.resolve(id), "utf8"),
      }),
      loadModule: async (id) => ({ path: id, base: root, module: plugin }),
    },
  );
  assert.ok(compiler.build(["btn", "btn-primary"]).includes(".btn-primary"));
  return {
    installed,
    sharedCore: true,
    publicImports: true,
    tailwind: parseJson(readFileSync(require.resolve("tailwindcss/package.json"))).version,
  };
}

async function main([command, path]) {
  assert.ok(
    ["prepare", "verify", "verify-installed"].includes(command),
    "Use prepare <ZIP>, verify, or verify-installed",
  );
  const lock = parseJson(readFileSync(join(root, "framework.lock.json")));
  validateFrameworkLock(
    lock,
    command !== "prepare" && hasRegistryPublication(lock) ? ["stable"] : [candidateStatus],
  );
  if (hasRegistryPublication(lock)) verifyRegistryPublication(root, lock);
  const candidates =
    command === "prepare"
      ? prepareCandidates(lock, path)
      : readCandidates(lock, (name) => readFileSync(join(root, name)));
  const results = {
    commitSha: lock.commitSha,
    frameworkVersion: lock.frameworkVersion,
    packages: candidates.map(({ name, manifest, path, bytes }) => ({
      name,
      path,
      version: manifest.version,
      private: manifest.private === true,
      exports: Object.keys(manifest.exports),
      size: bytes.length,
      ...lock.packageHashes[name],
    })),
  };
  if (command === "verify-installed")
    Object.assign(results, await verifyInstalled(candidates, lock));
  console.log(JSON.stringify(results, null, 2));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await main(process.argv.slice(2));
}
