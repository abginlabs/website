import { createHash } from "node:crypto";
import { posix } from "node:path";

const objectId = /^[a-f0-9]{40}$/;
export const isObjectId = (value) => typeof value === "string" && objectId.test(value);
export const candidateStatus = "private development candidate";
export const packageReleaseStatuses = [candidateStatus, "prerelease", "stable"];

export function isFrameworkVersion(value) {
  if (typeof value !== "string") return false;
  const version =
    /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-([\da-z-]+(?:\.[\da-z-]+)*))?(?:\+[\da-z-]+(?:\.[\da-z-]+)*)?$/i.exec(
      value,
    );
  return Boolean(version && !version[1]?.split(".").some((part) => /^0\d+$/.test(part)));
}
const kinds = Object.freeze({
  100644: "blob",
  100755: "blob",
  120000: "blob",
  40000: "tree",
  160000: "commit",
});

export function gitObjectId(kind, bytes) {
  return createHash("sha1").update(`${kind} ${bytes.length}\0`).update(bytes).digest("hex");
}

export function isSourcePath(path) {
  return (
    typeof path === "string" &&
    path.length > 0 &&
    path.split("/").every((part) => part && part !== "." && part !== "..") &&
    !/[\\:]/.test(path) &&
    [...path].every((character) => character.charCodeAt(0) >= 32) &&
    posix.normalize(path) === path
  );
}

export function readSourceIdentities(lock) {
  if (!isObjectId(lock.commitSha) || !isObjectId(lock.sourceTree)) {
    throw new Error("The package revision and tree must be immutable Core object IDs.");
  }
  const separated = Object.hasOwn(lock, "documentationSourceTree");
  if (!separated && lock.documentationRevision !== lock.commitSha) {
    throw new Error(
      "The documentation revision must match the package commit in a legacy lock. A separate Core docs revision requires documentationSourceTree.",
    );
  }
  if (!isObjectId(lock.documentationRevision)) {
    throw new Error("The Core docs revision must be an immutable Git object ID.");
  }
  const documentationTree = separated ? lock.documentationSourceTree : lock.sourceTree;
  if (!isObjectId(documentationTree)) {
    throw new Error("The documentation source tree must be an immutable Git object ID.");
  }
  if (lock.documentationRevision === lock.commitSha && documentationTree !== lock.sourceTree) {
    throw new Error(
      "The same Core commit cannot identify different package and documentation trees.",
    );
  }
  return {
    package: { revision: lock.commitSha, tree: lock.sourceTree },
    documentation: { revision: lock.documentationRevision, tree: documentationTree },
    separated,
  };
}

export function readSourceLock(lock, allowedStatuses = [candidateStatus]) {
  readSourceIdentities(lock);
  if (!isFrameworkVersion(lock.frameworkVersion)) {
    throw new Error("The content lock needs an exact framework version.");
  }
  if (!allowedStatuses.includes(lock.releaseStatus)) {
    throw new Error("The documentation release status differs from its approved context.");
  }
  const index = lock.documentationSourceObjects;
  for (const [path, kind] of [
    ["docs/components/", "tree"],
    ["docs/components/README.md", "blob"],
    ["docs/public-api.json", "blob"],
  ]) {
    if (index?.[path]?.kind !== kind || !isObjectId(index[path].gitObject)) {
      throw new Error(`Missing pinned source ${kind} for ${path}.`);
    }
  }
  return lock;
}

function decodeTree(bytes, id) {
  const entries = new Map();
  for (let cursor = 0; cursor < bytes.length;) {
    const space = bytes.indexOf(32, cursor);
    const end = bytes.indexOf(0, space + 1);
    if (space <= cursor || end <= space + 1 || end + 21 > bytes.length) {
      throw new Error(`Invalid entries in Core tree ${id}.`);
    }
    const mode = bytes.subarray(cursor, space).toString("ascii");
    const nameBytes = bytes.subarray(space + 1, end);
    const name = nameBytes.toString("utf8");
    if (
      !Object.hasOwn(kinds, mode) ||
      !Buffer.from(name).equals(nameBytes) ||
      !isSourcePath(name) ||
      name.includes("/") ||
      entries.has(name)
    ) {
      throw new Error(`Invalid path or mode in Core tree ${id}.`);
    }
    const gitObject = bytes.subarray(end + 1, end + 21).toString("hex");
    entries.set(name, { name, kind: kinds[mode], gitObject, mode });
    cursor = end + 21;
  }
  return entries;
}

function readObjectBytes(records, kind, id) {
  const encoded = Object.hasOwn(records, id) ? records[id] : undefined;
  if (typeof encoded !== "string") {
    throw new Error(`The portable Core source proof is missing ${kind} ${id}.`);
  }
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.toString("base64") !== encoded || gitObjectId(kind, bytes) !== id) {
    throw new Error(`Portable ${kind} bytes do not match the Core ${kind} object ${id}.`);
  }
  return bytes;
}

function verifyCommitTrees(proof, identities) {
  const commits = proof.commits;
  if (!commits || typeof commits !== "object" || Array.isArray(commits)) {
    throw new Error("The portable Core source proof must contain the immutable commit objects.");
  }
  const expected = new Set([identities.package.revision, identities.documentation.revision]);
  for (const [label, { revision, tree }] of [
    ["package", identities.package],
    ["documentation", identities.documentation],
  ]) {
    const bytes = readObjectBytes(commits, "commit", revision);
    const treeHeader = /^tree ([a-f0-9]{40})\n/.exec(bytes.subarray(0, 46).toString("ascii"));
    if (treeHeader?.[1] !== tree) {
      throw new Error(
        `The ${label} commit ${revision} does not identify its recorded tree ${tree}.`,
      );
    }
  }
  if (Object.keys(commits).length !== expected.size) {
    throw new Error("The portable Core source proof contains an unexpected commit.");
  }
}

function verifiedTrees(records, root) {
  if (!records || typeof records !== "object" || Array.isArray(records)) {
    throw new Error("The portable Core tree proof has an invalid format.");
  }
  const trees = new Map();
  function visit(id) {
    if (trees.has(id)) return;
    const bytes = readObjectBytes(records, "tree", id);
    const entries = decodeTree(bytes, id);
    trees.set(id, entries);
    for (const { kind, gitObject } of entries.values()) {
      if (kind === "tree") visit(gitObject);
    }
  }
  visit(root);
  if (Object.keys(records).length !== trees.size) {
    throw new Error("The portable Core tree proof contains an unreachable tree.");
  }

  function find(path) {
    const normalized = path === "." ? "" : path.replace(/\/$/, "");
    let node = { kind: "tree", gitObject: root, mode: "40000" };
    if (!normalized) return node;
    if (!isSourcePath(normalized)) return undefined;
    for (const part of normalized.split("/")) {
      if (node?.kind !== "tree") return undefined;
      node = trees.get(node.gitObject)?.get(part);
    }
    return node;
  }
  return { find, trees };
}

export function readSourceProof(lock, proof) {
  const identities = readSourceIdentities(lock);
  const documentationTree = identities.documentation.tree;
  if (proof?.version !== (identities.separated ? 2 : 1)) {
    throw new Error("The portable Core tree proof has an invalid format.");
  }
  if (identities.separated) verifyCommitTrees(proof, identities);
  else if (Object.hasOwn(proof, "commits") || Object.hasOwn(proof, "packageTrees")) {
    throw new Error("Unexpected package records in the legacy Core proof.");
  }
  const { find, trees } = verifiedTrees(proof.trees, documentationTree);
  const packageTree = identities.package.tree;
  const findPackage = Object.hasOwn(proof, "packageTrees")
    ? verifiedTrees(proof.packageTrees, packageTree).find
    : identities.separated && packageTree === documentationTree
      ? find
      : () => undefined;

  const pinnedComponents = lock.documentationSourceObjects["docs/components/"].gitObject;
  if (find("docs/components")?.gitObject !== pinnedComponents) {
    throw new Error("The components tree does not match the accepted Core object.");
  }

  return {
    identities,
    treeCount: trees.size,
    find,
    findPackage,
    list(path) {
      const directory = find(path);
      if (directory?.kind !== "tree") throw new Error(`Missing Core source directory ${path}.`);
      return [...trees.get(directory.gitObject).values()];
    },
  };
}

function captureTrees(git, tree) {
  const listing = git(["ls-tree", "-r", "-t", "-z", tree]).toString("utf8");
  const ids = new Set([tree]);
  for (const entry of listing.split("\0")) {
    const tree = /^040000 tree ([a-f0-9]{40})\t/.exec(entry);
    if (tree) ids.add(tree[1]);
  }
  const sortedIds = [...ids].sort();
  const batch = git(["cat-file", "--batch"], Buffer.from(sortedIds.join("\n") + "\n"));
  const trees = {};
  let cursor = 0;
  for (const id of sortedIds) {
    const end = batch.indexOf(10, cursor);
    const header = /^([a-f0-9]{40}) tree (\d+)$/.exec(batch.toString("ascii", cursor, end));
    if (!header || header[1] !== id)
      throw new Error(`Core did not return the expected tree ${id}.`);
    const next = end + Number(header[2]) + 1;
    if (batch[next] !== 10) throw new Error(`Core returned an incomplete tree ${id}.`);
    trees[id] = batch.subarray(end + 1, next).toString("base64");
    cursor = next + 1;
  }
  if (cursor !== batch.length) throw new Error("Core returned unexpected Git tree records.");
  return trees;
}

export function captureSourceProof(git, lock, { includePackageTrees = false } = {}) {
  const identities = readSourceIdentities(lock);
  const documentationTree = identities.documentation.tree;
  const trees = captureTrees(git, documentationTree);
  if (!identities.separated) return { version: 1, trees };
  const revisions = new Set([identities.package.revision, identities.documentation.revision]);
  const commits = Object.fromEntries(
    [...revisions].sort().map((id) => [id, git(["cat-file", "commit", id]).toString("base64")]),
  );
  return {
    version: 2,
    commits,
    trees,
    ...(includePackageTrees &&
      identities.package.tree !== documentationTree && {
        packageTrees: captureTrees(git, identities.package.tree),
      }),
  };
}

export function verifyBlob(bytes, path, lock, proof, requireDirectPin) {
  if (!isSourcePath(path)) throw new Error(`Invalid Core source path ${path}.`);
  const actual = proof.find(path);
  if (actual?.kind !== "blob" || actual.mode === "120000") {
    throw new Error(`Missing regular Core source blob for ${path}.`);
  }
  const pinned = lock.documentationSourceObjects[path];
  if (
    (requireDirectPin || pinned) &&
    (pinned?.kind !== "blob" || pinned.gitObject !== actual.gitObject)
  ) {
    throw new Error(`Core source membership differs from the accepted blob pin for ${path}.`);
  }
  if (gitObjectId("blob", bytes) !== actual.gitObject) {
    throw new Error(`Source bytes do not match the pinned blob for ${path}.`);
  }
  return actual.gitObject;
}
