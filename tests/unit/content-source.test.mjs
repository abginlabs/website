import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import {
  gitObjectId,
  readSourceIdentities,
  readSourceLock,
  readSourceProof,
  verifyBlob,
} from "../../scripts/content-source.mjs";

function object(kind, bytes) {
  return { id: gitObjectId(kind, bytes), bytes, encoded: bytes.toString("base64") };
}

const blob = (text) => object("blob", Buffer.from(text));
function tree(entries) {
  return object(
    "tree",
    Buffer.concat(
      entries.flatMap(([mode, name, child]) => [
        Buffer.from(mode + " " + name + "\0"),
        Buffer.from(child.id, "hex"),
      ]),
    ),
  );
}

function commit(root) {
  const author = "Abgin fixture <fixture@example.invalid> 1700000000 +0000\n";
  return object(
    "commit",
    Buffer.from(
      "tree " +
        root.id +
        "\nauthor " +
        author +
        "committer " +
        author +
        "\nDocumentation fixture\n",
    ),
  );
}

function makeSources(body) {
  const guide = blob(body);
  const api = blob("{}\n");
  const index = blob("# Components\n");
  const components = tree([
    ["100644", "README.md", index],
    ["100644", "button.md", guide],
  ]);
  const docs = tree([
    ["40000", "components", components],
    ["100644", "public-api.json", api],
  ]);
  const root = tree([["40000", "docs", docs]]);
  return { root, commit: commit(root), guide, index, api, components, docs };
}

function fixture() {
  const packageSource = makeSources("# Button in candidate\n");
  const documentationSource = makeSources("# Button in approved documentation\n");
  const lock = {
    commitSha: packageSource.commit.id,
    sourceTree: packageSource.root.id,
    documentationRevision: documentationSource.commit.id,
    documentationSourceTree: documentationSource.root.id,
    frameworkVersion: "0.1.0",
    releaseStatus: "private development candidate",
    documentationSourceObjects: {
      "docs/components/": { kind: "tree", gitObject: documentationSource.components.id },
      "docs/components/README.md": { kind: "blob", gitObject: documentationSource.index.id },
      "docs/public-api.json": { kind: "blob", gitObject: documentationSource.api.id },
    },
  };
  const proof = {
    version: 2,
    commits: {
      [packageSource.commit.id]: packageSource.commit.encoded,
      [documentationSource.commit.id]: documentationSource.commit.encoded,
    },
    trees: Object.fromEntries(
      [documentationSource.root, documentationSource.docs, documentationSource.components].map(
        ({ id, encoded }) => [id, encoded],
      ),
    ),
  };
  return { lock, proof, packageSource, documentationSource };
}

test("separately verifies package and documentation commits and finds only the approved doc blobs", () => {
  const { lock, proof, packageSource, documentationSource } = fixture();
  const valid = readSourceProof(readSourceLock(lock), proof);
  expect(valid.identities).toEqual({
    separated: true,
    package: { revision: lock.commitSha, tree: lock.sourceTree },
    documentation: { revision: lock.documentationRevision, tree: lock.documentationSourceTree },
  });
  const path = "docs/components/button.md";
  expect(verifyBlob(documentationSource.guide.bytes, path, lock, valid, false)).toBe(
    documentationSource.guide.id,
  );
  expect(() => verifyBlob(packageSource.guide.bytes, path, lock, valid, false)).toThrow(
    /Source bytes/,
  );
});

test("rejects missing and substituted commit records", () => {
  const { lock, proof, packageSource } = fixture();
  expect(() => readSourceProof(lock, { ...proof, commits: undefined })).toThrow(/commit objects/);
  const remaining = { ...proof.commits };
  delete remaining[lock.commitSha];
  expect(() => readSourceProof(lock, { ...proof, commits: remaining })).toThrow(/missing commit/);
  expect(() =>
    readSourceProof(lock, {
      ...proof,
      commits: { ...proof.commits, [lock.documentationRevision]: packageSource.commit.encoded },
    }),
  ).toThrow(/Portable commit bytes/);
});

test("rejects an intact commit proof paired with the wrong recorded tree", () => {
  const { lock, proof } = fixture();
  expect(() =>
    readSourceProof({ ...lock, documentationSourceTree: lock.sourceTree }, proof),
  ).toThrow(/documentation commit .* does not identify its recorded tree/);
  expect(() =>
    readSourceProof({ ...lock, sourceTree: lock.documentationSourceTree }, proof),
  ).toThrow(/package commit .* does not identify its recorded tree/);
});

test("rejects substituting a legacy tree proof or an unrelated documentation tree", () => {
  const { lock, proof, packageSource } = fixture();
  expect(() => readSourceProof(lock, { version: 1, trees: proof.trees })).toThrow(/invalid format/);
  const trees = Object.fromEntries(
    [packageSource.root, packageSource.docs, packageSource.components].map(({ id, encoded }) => [
      id,
      encoded,
    ]),
  );
  expect(() => readSourceProof(lock, { ...proof, trees })).toThrow(/missing tree/);
});

test("legacy locks still require a shared revision and verify existing snapshots unchanged", () => {
  const lock = JSON.parse(readFileSync("framework.lock.json", "utf8"));
  const proof = JSON.parse(readFileSync("content-snapshot/source-proof.json", "utf8"));
  expect(readSourceProof(readSourceLock(lock), proof).find("docs/INSTALLATION.md")?.kind).toBe(
    "blob",
  );
  const { lock: split } = fixture();
  const legacy = { ...split };
  delete legacy.documentationSourceTree;
  expect(() => readSourceIdentities(legacy)).toThrow(/requires documentationSourceTree/);
});
