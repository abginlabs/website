import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { candidateStatus, readSourceLock, readSourceProof, verifyBlob } from "./content-source.mjs";
import { validateFrameworkLock, verifyCandidate } from "./framework.mjs";
import {
  coreGitUrl,
  coreInitialCommit,
  coreRepository,
  coreRepositoryId,
  websiteRepository,
  websiteRepositoryId,
} from "./repository-identity.mjs";
import { officialCoreReader, readExactCoreTree } from "./sync/verifier-pin.mjs";
import { readZipDirectory, readZipEntry } from "./sync/zip.mjs";

const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const maxArchiveBytes = 96 * 1024 * 1024;
const parse = (bytes) => JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));

export function prepareCandidateLock({ archive, sha256, core, revision, mode }) {
  ok(
    mode === "official" || (mode === "rehearsal" && !process.env.GITHUB_ACTIONS),
    "Choose official or use rehearsal in an isolated local checkout.",
  );
  ok(
    /^[a-f0-9]{64}$/.test(sha256),
    "An independently supplied candidate archive SHA-256 is required.",
  );
  const stat = lstatSync(archive);
  ok(
    stat.isFile() && stat.size <= maxArchiveBytes,
    "The candidate ZIP must be a bounded regular file.",
  );
  const bytes = readFileSync(archive);
  equal(digest(bytes), sha256, "The candidate ZIP SHA-256 differs.");
  const entries = readZipDirectory(bytes, maxArchiveBytes);
  const read = (file) => {
    const entry = entries.get(file);
    ok(entry, `The candidate ZIP is missing ${file}.`);
    return Buffer.from(readZipEntry(entry));
  };
  const manifest = parse(read("candidate-baseline.json"));
  const candidateId = `abgin-0.1.0-abginlabs-${revision}`;
  deepStrictEqual(
    {
      schemaVersion: manifest.schemaVersion,
      candidateId: manifest.candidateId,
      purpose: manifest.purpose,
      frameworkVersion: manifest.frameworkVersion,
      sourceRepository: manifest.sourceRepository,
      sourceRepositoryId: manifest.sourceRepositoryId,
      targetRepository: manifest.targetRepository,
      targetRepositoryId: manifest.targetRepositoryId,
    },
    {
      schemaVersion: 1,
      candidateId,
      purpose: mode,
      frameworkVersion: "0.1.0",
      sourceRepository: coreRepository,
      sourceRepositoryId: coreRepositoryId,
      targetRepository: websiteRepository,
      targetRepositoryId: websiteRepositoryId,
    },
    "The candidate baseline has a different identity or review purpose.",
  );
  const git = officialCoreReader(core);
  const source = { revision, tree: readExactCoreTree(git, revision) };
  if (mode === "official") git(["merge-base", "--is-ancestor", coreInitialCommit, revision]);
  deepStrictEqual(manifest.packageSource, source, "The candidate package commit or tree differs.");
  deepStrictEqual(
    manifest.documentationSource,
    source,
    "The initial documentation commit or tree differs.",
  );

  const reference = parse(read("website-framework-reference.json"));
  const {
    frameworkVersion,
    frameworkRef,
    commitSha,
    sourceRepository,
    sourceRepositoryId,
    sourceTree,
    generatedAt,
    releaseStatus,
    packageTarballs,
    packageHashes,
    packages,
    documentationRevision,
    documentationSourceTree,
    documentationSourceObjects,
    changelogSourcePath,
    publicApiSourcePath,
  } = reference;
  deepStrictEqual(
    {
      frameworkVersion,
      frameworkRef,
      commitSha,
      sourceRepository,
      sourceRepositoryId,
      sourceTree,
      releaseStatus,
      documentationRevision,
      documentationSourceTree,
      changelogSourcePath,
      publicApiSourcePath,
      candidateId: reference.candidateId,
    },
    {
      frameworkVersion: "0.1.0",
      frameworkRef: coreGitUrl + "#" + revision,
      commitSha: revision,
      sourceRepository: coreGitUrl,
      sourceRepositoryId: coreRepositoryId,
      sourceTree: source.tree,
      releaseStatus: candidateStatus,
      documentationRevision: revision,
      documentationSourceTree: source.tree,
      changelogSourcePath: "CHANGELOG.md",
      publicApiSourcePath: "docs/public-api.json",
      candidateId,
    },
    "The Website reference differs from the verified candidate baseline.",
  );
  const lock = {
    frameworkVersion,
    frameworkRef,
    commitSha,
    sourceRepository,
    sourceRepositoryId,
    sourceTree,
    ...(generatedAt && { generatedAt }),
    releaseStatus,
    candidateId,
    candidatePurpose: mode,
    packageTarballs,
    packageHashes,
    packages,
    changelogSourcePath,
    publicApiSourcePath,
    documentationRevision,
    documentationSourceTree,
    handoffArchive: { filename: basename(archive), sha256 },
    documentationSourceObjects,
  };
  validateFrameworkLock(lock, [candidateStatus], { rehearsal: mode === "rehearsal" });
  readSourceLock(lock);
  const names = Object.keys(lock.packageTarballs);
  const records = names.map((name) => {
    const path = lock.packageTarballs[name];
    const tarball = read(path);
    const folder = name.startsWith("@abgin/") ? name.slice("@abgin/".length) : "abgin";
    const { manifest: packed } = verifyCandidate(lock, name, tarball);
    const committed = parse(
      git(["cat-file", "blob", `${revision}:packages/${folder}/package.json`]),
    );
    deepStrictEqual(
      packed.repository,
      committed.repository,
      `The packaged repository metadata differs for ${name}.`,
    );
    ok(
      [coreGitUrl, "git+" + coreGitUrl].includes(packed.repository?.url) &&
        packed.repository.directory === "packages/" + folder,
      `The package ${name} does not identify its official source directory.`,
    );
    return { name, path, bytes: tarball.length, ...lock.packageHashes[name] };
  });
  const byName = (left, right) => left.name.localeCompare(right.name);
  deepStrictEqual(
    [...manifest.packages].sort(byName),
    records.sort(byName),
    "The candidate archive package identities differ.",
  );
  deepStrictEqual(
    [...entries.keys()].filter((path) => path.startsWith("package-candidates/")).sort(),
    Object.values(lock.packageTarballs).sort(),
    "The candidate archive must contain only the six coordinated tarballs.",
  );

  const inventory = parse(read("source-inventory.json"));
  deepStrictEqual(
    inventory.documentationSourceObjects,
    documentationSourceObjects,
    "The documentation inventory differs from the reference.",
  );
  const proof = readSourceProof(lock, parse(read("source-tree.json")));
  for (const [path, { gitObject, kind }] of Object.entries(documentationSourceObjects)) {
    const member = proof.find(path);
    ok(
      member?.gitObject === gitObject && member.kind === kind,
      `The pinned source object differs for ${path}.`,
    );
  }
  const seen = new Set();
  for (const { path, gitObject, bytes: size, sha256: expected } of inventory.files) {
    ok(!seen.has(path), `Duplicate documentation source file ${path}.`);
    seen.add(path);
    const bytes = read("source/" + path);
    equal(bytes.length, size, `The published source byte count differs for ${path}.`);
    equal(digest(bytes), expected, `The published source digest differs for ${path}.`);
    equal(
      verifyBlob(bytes, path, lock, proof, false),
      gitObject,
      `The published Git blob differs for ${path}.`,
    );
  }
  deepStrictEqual(
    [...entries.keys()].filter((path) => path.startsWith("source/")).sort(),
    [...seen].map((path) => "source/" + path).sort(),
    "The candidate source inventory must cover the exact included sources.",
  );
  for (const path of [
    "CHANGELOG.md",
    "docs/public-api.json",
    "docs/components/README.md",
    "examples/documentation/examples.json",
  ]) {
    ok(seen.has(path), `The candidate is missing required documentation source ${path}.`);
  }
  return lock;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const { values } = parseArgs({
    options: {
      archive: { type: "string" },
      sha256: { type: "string" },
      core: { type: "string" },
      revision: { type: "string" },
      mode: { type: "string" },
      out: { type: "string" },
    },
  });
  if (
    !values.archive ||
    !values.sha256 ||
    !values.core ||
    !values.revision ||
    !values.mode ||
    !values.out
  ) {
    throw new Error(
      "Pass --archive <ZIP> --sha256 <approved digest> --core <checkout> --revision <SHA> --mode <official|rehearsal> --out <new JSON file>.",
    );
  }
  const lock = prepareCandidateLock(values);
  writeFileSync(values.out, JSON.stringify(lock, null, 2) + "\n", { flag: "wx" });
  console.log(`Prepared the ${lock.candidatePurpose} candidate lock for ${lock.candidateId}.`);
}
