import { createHash } from "node:crypto";
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { handoffDownloadLimit, retainedDownloadLimit } from "./transport.mjs";
import { memberLimit, readZipDirectory, readZipEntry, safeZipPath } from "./zip.mjs";

const mib = 1024 * 1024;
const digestPattern = /^[a-f0-9]{64}$/;
const versionPattern =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*)?$/;
const packageNames = [
  "abgin",
  "abgin-core",
  "abgin-css",
  "abgin-ui",
  "abgin-glass",
  "abgin-tailwind",
];
const publicSources = new Set([
  "CHANGELOG.md",
  "docs/INSTALLATION.md",
  "docs/BACKGROUND.md",
  "docs/PROSE.md",
  "docs/public-api.json",
  ...["abgin", "core", "css", "ui", "glass", "tailwind"].map(
    (name) => `packages/${name}/README.md`,
  ),
]);
const guidePath = /^docs\/components\/(?:README|[a-z][a-z0-9-]*)\.md$/;
const examplesRoot = "examples/documentation/";
const specimenPath =
  /^(?:[a-z][a-z0-9-]*\.html|src\/(?:catalog\/)?[a-z][a-z0-9-]*\.(?:css|js|ts)|assets\/[a-z][a-z0-9-]*\.(?:png|webp|jpg|svg))$/;
const quickPath =
  /^quick-start\/(?:[a-z][a-z0-9-]*\/)*[a-z][a-z0-9-]*\.(?:html|css|js|ts|png|webp|jpg|svg)$/;
const handoffControls = [
  "website-handoff.json",
  "SHA256SUMS.txt",
  "package-hashes.json",
  "source-inventory.json",
  "source-tree.json",
  "verification-summary.json",
];
const retainedControls = ["context-binding.json", "website-handoff.json", "release-evidence.json"];

function require(condition, message) {
  if (!condition) throw new Error(message);
}

function validDigest(value) {
  return typeof value === "string" && value.length === 64 && digestPattern.test(value);
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function authorizeArchive(bytes, expected, limit) {
  require(validDigest(expected), "Approved archive digest is invalid.");
  require(bytes instanceof Uint8Array &&
    bytes.byteLength > 0 &&
    bytes.byteLength <= limit, "Handoff ZIP exceeds the download limit or is empty.");
  require(sha256(bytes) === expected, "Handoff ZIP SHA-256 differs from approval.");
}

function publicSource(path) {
  if (!path.startsWith("source/")) return false;
  const source = path.slice("source/".length);
  if (publicSources.has(source) || guidePath.test(source)) return true;
  if (!source.startsWith(examplesRoot)) return false;
  const example = source.slice(examplesRoot.length);
  return (
    specimenPath.test(example) ||
    quickPath.test(example) ||
    example === "examples.json" ||
    example === "quick-start/package.json"
  );
}

function expectedControls(manifest) {
  const { schemaVersion, mode, documentation, frameworkVersion } = manifest;
  const required = new Set(handoffControls);
  require(schemaVersion === 1 || schemaVersion === 2, "Unsupported handoff manifest schema.");
  if (mode === "documentation") {
    require(Array.isArray(documentation?.changedPaths), "Handoff public changes are missing.");
    required.add("previous-source-tree.json");
    if (documentation.changedPaths.includes("CHANGELOG.md")) required.add("previous-changelog.md");
    if (schemaVersion === 2) {
      require(Array.isArray(documentation.maintenance) &&
        documentation.maintenance.every(
          (item) => item && typeof item === "object" && !Array.isArray(item),
        ), "Handoff maintenance scope is missing.");
      if (documentation.maintenance.some(({ path }) => path === "package.json"))
        required.add("maintenance-proof.json");
    }
  } else {
    require(mode === "release" && schemaVersion === 1, "Unsupported handoff manifest mode.");
    require(typeof frameworkVersion === "string" &&
      frameworkVersion.length <= 80 &&
      frameworkVersion.trim() === frameworkVersion &&
      versionPattern.test(frameworkVersion), "Handoff package version is invalid.");
    required.add("release-evidence.json");
    for (const name of packageNames)
      required.add("package-candidates/" + name + "-" + frameworkVersion + ".tgz");
  }
  return required;
}

function manifestRecords(files, records) {
  require(Array.isArray(records) &&
    records.length <= memberLimit, "Handoff file manifest is invalid.");
  const claimed = new Map();
  for (const record of records) {
    require(record &&
      typeof record === "object" &&
      Object.keys(record).length === 3, "Handoff file manifest is invalid.");
    const { path, bytes, sha256: expected } = record;
    require(safeZipPath(path) &&
      !claimed.has(path) &&
      files.has(path) &&
      files.get(path).size === bytes &&
      validDigest(expected), "Handoff file manifest does not match the ZIP directory.");
    claimed.set(path, expected);
  }
  const payload = [...files.keys()].filter(
    (path) => path !== "website-handoff.json" && path !== "SHA256SUMS.txt",
  );
  require(claimed.size === payload.length &&
    payload.every((path) =>
      claimed.has(path),
    ), "Handoff file manifest does not exactly cover the ZIP payload.");
  return claimed;
}

function handoffLayout(files, manifestDigest) {
  const entry = files.get("website-handoff.json");
  require(entry && entry.size <= mib, "Handoff manifest is missing or oversized.");
  const manifestBytes = readZipEntry(entry);
  require(sha256(manifestBytes) ===
    manifestDigest, "Handoff manifest SHA-256 differs from approval.");
  let manifest;
  try {
    manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(manifestBytes));
  } catch {
    throw new Error("Handoff ZIP contains invalid manifest JSON.");
  }
  require(manifest &&
    typeof manifest === "object" &&
    !Array.isArray(manifest), "Handoff manifest must be a JSON object.");
  const required = expectedControls(manifest);
  const source = [...files.keys()].filter((path) => !required.has(path));
  require([...required].every((path) => files.has(path)) &&
    source.length > 0 &&
    source.every(publicSource), "Handoff ZIP has missing or unexpected entries.");
  require([...required].every(
    (path) =>
      !path.startsWith("package-candidates/") ||
      (files.get(path).size > 0 && files.get(path).size <= 32 * mib),
  ), "A handoff package entry exceeds the size limit.");
  return { manifest, manifestBytes, claimed: manifestRecords(files, manifest.files) };
}

function verifyScratch(parent, scratch) {
  const resolved = realpathSync(scratch);
  require(/^\.abgin-transfer-[A-Za-z0-9]+$/.test(
    relative(parent, resolved),
  ), "The handoff extraction scratch directory changed unexpectedly.");
  return resolved;
}

// The receiver provides a new destination inside its private scratch area.
export function extractHandoffArchive(bytes, destination, { artifactSha256, manifestDigest } = {}) {
  authorizeArchive(bytes, artifactSha256, handoffDownloadLimit);
  require(validDigest(manifestDigest), "Approved manifest digest is invalid.");
  const target = resolve(destination);
  const parent = realpathSync(dirname(target));
  const directory = join(parent, basename(target));
  require(!lstatSync(directory, {
    throwIfNoEntry: false,
  }), "The handoff extraction destination already exists.");
  const files = readZipDirectory(bytes, 96 * mib);
  const { manifest, manifestBytes, claimed } = handoffLayout(files, manifestDigest);
  const scratch = mkdtempSync(join(parent, ".abgin-transfer-"));
  try {
    const outgoing = join(scratch, "files");
    for (const [path, entry] of files) {
      const contents = path === "website-handoff.json" ? manifestBytes : readZipEntry(entry);
      require(!claimed.has(path) ||
        sha256(contents) ===
          claimed.get(path), "Handoff ZIP entry bytes do not match the manifest.");
      const published = join(outgoing, ...path.split("/"));
      mkdirSync(dirname(published), { recursive: true, mode: 0o700 });
      writeFileSync(published, contents, { flag: "wx", mode: 0o600 });
    }
    require(!lstatSync(directory, {
      throwIfNoEntry: false,
    }), "The handoff extraction destination already exists.");
    renameSync(outgoing, directory);
    return { directory, manifest, manifestBytes };
  } finally {
    rmSync(verifyScratch(parent, scratch), { recursive: true, force: true });
  }
}

export function readRetainedArchive(bytes, { artifactSha256, packagePaths } = {}) {
  authorizeArchive(bytes, artifactSha256, retainedDownloadLimit);
  require(Array.isArray(packagePaths) &&
    packagePaths.length === 6 &&
    new Set(packagePaths).size === 6 &&
    packagePaths.every(
      (path) => safeZipPath(path) && /^package-candidates\/[^/]+\.tgz$/.test(path),
    ), "Retained publication package paths are invalid.");
  const files = readZipDirectory(bytes, 224 * mib);
  const expected = [...retainedControls, ...packagePaths];
  require(files.size === expected.length &&
    expected.every((path) =>
      files.has(path),
    ), "Retained publication ZIP has missing or unexpected entries.");
  require(retainedControls.every((path) => files.get(path).size <= mib) &&
    packagePaths.every(
      (path) => files.get(path).size > 0 && files.get(path).size <= 32 * mib,
    ), "Retained publication ZIP exceeds an entry limit.");
  return new Map(expected.map((path) => [path, Buffer.from(readZipEntry(files.get(path)))]));
}
