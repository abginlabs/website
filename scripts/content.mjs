import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { generateRegistry } from "./content-registry.mjs";
import {
  candidateStatus,
  captureSourceProof,
  gitObjectId,
  isSourcePath,
  packageReleaseStatuses,
  readSourceIdentities,
  readSourceLock,
  readSourceProof,
  verifyBlob,
} from "./content-source.mjs";
import { validateExamples } from "./examples.mjs";

const websiteRoot = fileURLToPath(new URL("../", import.meta.url));
const registryFile = "registry.json";
const proofFile = "source-proof.json";
const inventoryFile = "public-api.json";
const inventorySource = "docs/public-api.json";
const exampleSourceRoot = "examples/documentation/";
const exampleInventory = exampleSourceRoot + "examples.json";
const exampleRegistryFile = "example-registry.json";
const infrastructure = [registryFile, proofFile, inventoryFile];
const previousFiles = new Set(["installation.md", "button.md", "changelog.md", inventoryFile]);
const generatedName = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\.md$/;
const frontmatterEnd = Buffer.from("\n---\n");

export function gitBlobId(bytes) {
  return gitObjectId("blob", bytes);
}

export function readContentLock(root = websiteRoot) {
  return readSourceLock(
    JSON.parse(readFileSync(join(root, "framework.lock.json"), "utf8")),
    packageReleaseStatuses,
  );
}

function exampleOptionsForLock(lock, options) {
  return {
    frameworkVersion: lock.frameworkVersion,
    publicPackages: lock.releaseStatus !== candidateStatus,
    ...options,
  };
}

function frontmatter(record) {
  return Buffer.from(
    `---\n${Object.entries(record)
      .filter(([key]) => key !== "file")
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
      .join("\n")}\n---\n`,
  );
}

function articleBody(snapshot, file) {
  const end = snapshot.indexOf(frontmatterEnd, 4);
  if (!snapshot.subarray(0, 4).equals(Buffer.from("---\n")) || end === -1) {
    throw new Error(`The generated frontmatter is missing from ${file}.`);
  }
  return snapshot.subarray(end + frontmatterEnd.length);
}

function jsonBytes(data) {
  return Buffer.from(JSON.stringify(data, null, 2) + "\n");
}

function verifyFile(directory, file) {
  if (!isSourcePath(file)) throw new Error(`Invalid snapshot path ${file}.`);
  const pathParts = file.split("/");
  for (let depth = 1; depth < pathParts.length; depth++) {
    const parent = join(directory, ...pathParts.slice(0, depth));
    if (!existsSync(parent) || !lstatSync(parent).isDirectory()) {
      throw new Error(`Missing regular snapshot directory for ${file}.`);
    }
  }
  const path = join(directory, file);
  if (!existsSync(path) || !lstatSync(path).isFile()) {
    throw new Error(`Missing generated file content-snapshot/${file}.`);
  }
  return readFileSync(path);
}

function exampleSnapshotPath(path) {
  if (!isSourcePath(path) || !path.startsWith(exampleSourceRoot)) {
    throw new Error(`Invalid canonical example path ${path}.`);
  }
  return `examples/${path.slice(exampleSourceRoot.length)}`;
}

function hasExampleInventory(lock, proof) {
  const membership = proof.find(exampleInventory);
  const pin = lock.documentationSourceObjects[exampleInventory];
  if (!membership && !pin) return false;
  if (
    !pin ||
    membership?.kind !== "blob" ||
    pin.kind !== "blob" ||
    membership.gitObject !== pin.gitObject
  ) {
    throw new Error(
      "The canonical example inventory must be pinned in the documentation source tree.",
    );
  }
  if (!readSourceIdentities(lock).separated) {
    throw new Error("Canonical examples require a verified documentation commit and tree.");
  }
  return true;
}

function snapshotFiles(directory, relative = "") {
  return readdirSync(join(directory, relative), { withFileTypes: true }).flatMap((entry) => {
    const path = relative ? `${relative}/${entry.name}` : entry.name;
    if (!isSourcePath(path)) throw new Error(`Invalid snapshot path ${path}.`);
    if (entry.isFile()) return [path];
    if (entry.isDirectory() && (path === "examples" || path.startsWith("examples/"))) {
      const entries = snapshotFiles(directory, path);
      if (entries.length > 0) return entries;
    }
    throw new Error(`Unexpected entry in content-snapshot/: ${path}.`);
  });
}

function verifyDirectory(
  root,
  directory,
  { lock = readContentLock(root), exampleOptions, ...registryOptions } = {},
) {
  if (!lstatSync(directory).isDirectory())
    throw new Error("The snapshot path is not a regular directory.");
  const proofBytes = verifyFile(directory, proofFile);
  const proofData = JSON.parse(proofBytes);
  const proof = readSourceProof(lock, proofData);
  const canonicalProof = {
    version: proofData.version,
    ...(proofData.version === 2 && {
      commits: Object.fromEntries(Object.entries(proofData.commits).sort()),
    }),
    trees: Object.fromEntries(Object.entries(proofData.trees).sort()),
    ...(Object.hasOwn(proofData, "packageTrees") && {
      packageTrees: Object.fromEntries(Object.entries(proofData.packageTrees).sort()),
    }),
  };
  if (!proofBytes.equals(jsonBytes(canonicalProof))) {
    throw new Error("The Core source proof differs from its generated format.");
  }

  const files = [];
  function verifySource(bytes, path, file, isComponent) {
    const gitObject = verifyBlob(bytes, path, lock, proof, !isComponent);
    files.push({
      file: `content-snapshot/${file}`,
      sourcePath: path,
      gitObject,
      sha256: createHash("sha256").update(bytes).digest("hex"),
      bytes: bytes.length,
    });
  }

  const snapshots = new Map();
  const registry = generateRegistry(
    lock,
    proof,
    (sourcePath, id) => {
      if (!snapshots.has(id)) {
        const file = `${id}.md`;
        const snapshot = verifyFile(directory, file);
        const body = articleBody(snapshot, file);
        verifySource(
          body,
          sourcePath,
          file,
          sourcePath.startsWith("docs/components/") && id !== "components",
        );
        snapshots.set(id, { file, snapshot, body });
      }
      return snapshots.get(id).body;
    },
    registryOptions,
  );

  let examples;
  const exampleSources = new Map();
  if (hasExampleInventory(lock, proof)) {
    examples = validateExamples(
      {
        find: proof.find,
        read(path) {
          const file = exampleSnapshotPath(path);
          const bytes = verifyFile(directory, file);
          verifySource(bytes, path, file, path !== exampleInventory);
          exampleSources.set(path, bytes);
          return bytes;
        },
      },
      exampleOptionsForLock(lock, exampleOptions),
    );
    if (!verifyFile(directory, exampleRegistryFile).equals(jsonBytes(examples))) {
      throw new Error("The generated example registry differs. Run npm run content:prepare.");
    }
  }
  const expectedFiles = new Set([
    ...infrastructure,
    ...registry.documents.map(({ file }) => file),
    ...(examples
      ? [exampleRegistryFile, ...examples.files.map(({ path }) => exampleSnapshotPath(path))]
      : []),
  ]);
  for (const entry of snapshotFiles(directory)) {
    if (!expectedFiles.has(entry))
      throw new Error(`Unexpected entry in content-snapshot/: ${entry}.`);
  }
  const registryBytes = verifyFile(directory, registryFile);
  if (!registryBytes.equals(jsonBytes(registry))) {
    throw new Error("The generated documentation registry differs. Run npm run content:prepare.");
  }
  for (const record of registry.documents) {
    const { snapshot, body } = snapshots.get(record.id);
    const expected = Buffer.concat([frontmatter(record), body]);
    if (!snapshot.equals(expected)) {
      throw new Error(
        `Generated frontmatter differs for ${record.file}. Run npm run content:prepare.`,
      );
    }
  }
  const apiBytes = verifyFile(directory, inventoryFile);
  verifySource(apiBytes, inventorySource, inventoryFile, false);

  return {
    lock,
    registry,
    proof,
    examples,
    exampleSources,
    articleSources: new Map(
      registry.documents.map(({ id, sourcePath }) => [sourcePath, snapshots.get(id).body]),
    ),
    publicApi: JSON.parse(apiBytes),
    report: {
      revision: lock.documentationRevision,
      sourceTree: readSourceIdentities(lock).documentation.tree,
      componentTree: proof.find("docs/components").gitObject,
      frameworkVersion: lock.frameworkVersion,
      releaseStatus: lock.releaseStatus,
      verifiedTrees: proof.treeCount,
      markdownDocuments: registry.documents.length,
      componentGuides: registry.documents.filter(({ kind }) => kind === "component").length,
      ...(examples && { examples: examples.examples.length, exampleFiles: examples.files.length }),
      files,
    },
  };
}

export function verifySnapshot(root = websiteRoot, options) {
  return verifyDirectory(root, join(root, "content-snapshot"), options).report;
}

export function readVerifiedContent(
  root = websiteRoot,
  { exampleNamespace = "/examples/", ...options } = {},
) {
  const verified = verifyDirectory(root, join(root, "content-snapshot"), options);
  const { registry, proof, examples } = verified;
  const examplePages = examples
    ? new Map([
        [exampleSourceRoot + "index.html", exampleNamespace],
        ...[...examples.examples.map(({ page }) => page), ...examples.quickStart.pages].map(
          (page) => [
            exampleSourceRoot + page,
            `${exampleNamespace}${page.endsWith("/index.html") ? page.slice(0, -"index.html".length) : page}`,
          ],
        ),
      ])
    : new Map();
  return {
    ...verified,
    documents: registry.documents,
    find: proof.find,
    findPackage: proof.findPackage,
    examplePages,
    sources: verified.exampleSources,
  };
}

export function readContentLinkContext(root = websiteRoot) {
  const { lock, documents, find, findPackage, examplePages, examples } = readVerifiedContent(root);
  return { lock, documents, find, findPackage, examplePages, examples };
}

export function readVerifiedExamples(root = websiteRoot) {
  const { lock, examples, exampleSources } = verifyDirectory(root, join(root, "content-snapshot"));
  return { lock, examples, sources: exampleSources };
}

function validateReplaceable(directory) {
  if (!existsSync(directory)) return;
  if (!lstatSync(directory).isDirectory()) throw new Error("The snapshot path is not a directory.");

  const paths = snapshotFiles(directory);
  const registry = paths.includes(registryFile);
  const docs = new Map();
  if (registry) {
    for (const record of JSON.parse(verifyFile(directory, registryFile)).documents) {
      if (generatedName.test(record.file) && record.file === `${record.id}.md`) {
        docs.set(record.file, record);
      }
    }
  }
  const ownedExamples = new Set();
  if (paths.includes(exampleRegistryFile)) {
    ownedExamples.add(exampleRegistryFile);
    for (const { path } of JSON.parse(verifyFile(directory, exampleRegistryFile)).files) {
      ownedExamples.add(exampleSnapshotPath(path));
    }
  }
  for (const file of paths) {
    if (
      infrastructure.includes(file) ||
      ownedExamples.has(file) ||
      (!registry && previousFiles.has(file))
    )
      continue;
    const record = docs.get(file);
    const header = record && frontmatter(record);
    if (header && verifyFile(directory, file).subarray(0, header.length).equals(header)) continue;
    throw new Error(
      `Keep or relocate the unrecognized entry content-snapshot/${file} before preparing.`,
    );
  }
}

function sameSnapshot(staged, destination) {
  const files = snapshotFiles(staged);
  return (
    existsSync(destination) &&
    snapshotFiles(destination).length === files.length &&
    files.every((file) => {
      const current = join(destination, file);
      return existsSync(current) && readFileSync(current).equals(readFileSync(join(staged, file)));
    })
  );
}

function moveSnapshot(from, to) {
  for (let attempt = 0; ; attempt++) {
    try {
      renameSync(from, to);
      return;
    } catch (error) {
      const retry =
        process.platform === "win32" && ["EPERM", "EACCES", "EBUSY"].includes(error.code);
      if (!retry || attempt === 3) throw error;
      // Windows can briefly retain directory handles after a rename.
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, (attempt + 1) * 25);
    }
  }
}

export function generateSnapshot(
  lock,
  rawProof,
  read,
  { exampleOptions, ...registryOptions } = {},
) {
  const proof = readSourceProof(lock, rawProof);
  const content = new Map();
  function loadSource(path, id, treeMembershipOnly = false) {
    if (!content.has(path)) {
      const member = proof.find(path);
      if (member?.kind !== "blob" || member.mode === "120000") {
        throw new Error(`Missing regular Core source blob for ${path}.`);
      }
      const bytes = read(path, member.gitObject);
      const isComponent = path.startsWith("docs/components/") && id !== "components";
      verifyBlob(bytes, path, lock, proof, !isComponent && !treeMembershipOnly);
      content.set(path, bytes);
    }
    return content.get(path);
  }

  const registry = generateRegistry(lock, proof, loadSource, registryOptions);
  const api = loadSource(inventorySource);
  const examples = hasExampleInventory(lock, proof)
    ? validateExamples(
        {
          find: proof.find,
          read: (path) => loadSource(path, undefined, path !== exampleInventory),
        },
        exampleOptionsForLock(lock, exampleOptions),
      )
    : undefined;
  const files = new Map(
    registry.documents.map((record) => [
      record.file,
      Buffer.concat([frontmatter(record), content.get(record.sourcePath)]),
    ]),
  );
  files.set(inventoryFile, api);
  files.set(registryFile, jsonBytes(registry));
  files.set(proofFile, jsonBytes(rawProof));
  if (examples) {
    files.set(exampleRegistryFile, jsonBytes(examples));
    for (const { path } of examples.files) files.set(exampleSnapshotPath(path), content.get(path));
  }
  return files;
}

export function prepareSnapshot(core, root = websiteRoot, options = {}) {
  const {
    lock = readContentLock(root),
    exampleOptions,
    includePackageTrees,
    ...registryOptions
  } = options;
  const git = (args, input) =>
    execFileSync("git", ["--no-optional-locks", "-C", core, ...args], {
      input,
      maxBuffer: 16 * 1024 * 1024,
    });
  const { revision, tree: expectedTree } = readSourceIdentities(lock).documentation;
  const commit = git(["rev-parse", "--verify", `${revision}^{commit}`])
    .toString()
    .trim();
  const tree = git(["rev-parse", "--verify", `${revision}^{tree}`])
    .toString()
    .trim();
  if (commit !== revision || tree !== expectedTree) {
    throw new Error("The Core checkout does not contain the pinned documentation commit and tree.");
  }

  const rawProof = captureSourceProof(git, lock, { includePackageTrees });
  return preparePortableSnapshot(
    root,
    rawProof,
    (_, gitObject) => git(["cat-file", "blob", gitObject]),
    { lock, exampleOptions, ...registryOptions },
  );
}

export function preparePortableSnapshot(root, proof, read, options) {
  const rawProof = {
    version: proof.version,
    ...(proof.version === 2 && {
      commits: Object.fromEntries(Object.entries(proof.commits).sort()),
    }),
    trees: Object.fromEntries(Object.entries(proof.trees).sort()),
    ...(Object.hasOwn(proof, "packageTrees") && {
      packageTrees: Object.fromEntries(Object.entries(proof.packageTrees).sort()),
    }),
  };
  const files = generateSnapshot(options.lock, rawProof, read, options);
  const directory = resolve(root);
  const review = join(directory, ".review");
  mkdirSync(review, { recursive: true });
  if (!lstatSync(review).isDirectory()) throw new Error("The .review path is not a directory.");
  const transaction = join(review, "content-prepare");
  const staged = join(transaction, "candidate");
  const previous = join(transaction, "previous");
  const destination = join(directory, "content-snapshot");
  try {
    mkdirSync(transaction);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error("A content preparation is already staged in .review/content-prepare.", {
      cause: error,
    });
  }
  let removeTransaction = true;
  try {
    mkdirSync(staged);
    for (const [file, bytes] of files) {
      const target = join(staged, file);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, bytes);
    }
    const { report } = verifyDirectory(root, staged, options);
    validateReplaceable(destination);
    if (sameSnapshot(staged, destination)) return report;
    if (existsSync(destination)) moveSnapshot(destination, previous);
    try {
      moveSnapshot(staged, destination);
    } catch (error) {
      if (existsSync(previous)) {
        try {
          moveSnapshot(previous, destination);
        } catch (restoreError) {
          removeTransaction = false;
          throw new AggregateError(
            [error, restoreError],
            "Snapshot replacement failed. The previous snapshot is in .review/content-prepare/previous.",
            { cause: restoreError },
          );
        }
      }
      throw error;
    }
    return report;
  } finally {
    if (removeTransaction) {
      rmSync(transaction, { recursive: true, force: true });
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, option, core, ...rest] = process.argv.slice(2);
  try {
    if (command === "verify" && !option) {
      console.log(JSON.stringify(verifySnapshot(), null, 2));
    } else if (command === "prepare" && option === "--core" && core && rest.length === 0) {
      console.log(JSON.stringify(prepareSnapshot(core), null, 2));
    } else {
      throw new Error("Use node scripts/content.mjs verify or prepare --core <core-checkout>.");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
