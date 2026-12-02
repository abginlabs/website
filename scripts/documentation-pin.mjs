import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isObjectId, isSourcePath, readSourceLock } from "./content-source.mjs";
import { validateExamples } from "./examples.mjs";

export function proposedDocumentationLock(lock, core, revision, review) {
  if (!isObjectId(revision)) throw new Error("Supply the full approved documentation commit SHA.");
  const git = (...args) =>
    execFileSync("git", ["--no-optional-locks", "-C", core, ...args], {
      maxBuffer: 16 * 1024 * 1024,
    });
  const commit = git("rev-parse", "--verify", `${revision}^{commit}`).toString().trim();
  const tree = git("rev-parse", "--verify", `${revision}^{tree}`).toString().trim();
  if (commit !== revision || tree !== review.git?.candidate_tree) {
    throw new Error("The approved documentation commit must match the reviewed candidate tree.");
  }

  const references = new Map(
    git("ls-tree", "-r", "-t", "-z", tree)
      .toString("utf8")
      .split("\0")
      .filter(Boolean)
      .map((entry) => {
        const tab = entry.indexOf("\t");
        const [mode, kind, gitObject] = entry.slice(0, tab).split(" ");
        return [entry.slice(tab + 1), { mode, kind, gitObject }];
      }),
  );
  const find = (path) => references.get(path.replace(/\/$/, ""));
  const read = (path) => {
    const source = find(path);
    if (source?.kind !== "blob" || source.mode === "120000")
      throw new Error(`Missing regular reviewed file ${path}.`);
    return git("cat-file", "blob", source.gitObject);
  };

  if (!Array.isArray(review.files) || review.files.length === 0)
    throw new Error("The approved review manifest is missing its changed files.");
  for (const { path, sha256, size, change } of review.files) {
    if (!isSourcePath(path)) throw new Error(`Invalid reviewed file ${path}.`);
    if (change === "deleted") {
      if (find(path)) throw new Error(`The reviewed deletion differs: ${path}.`);
      continue;
    }
    const bytes = read(path);
    if (bytes.length !== size || createHash("sha256").update(bytes).digest("hex") !== sha256) {
      throw new Error(`The reviewed source differs: ${path}.`);
    }
  }

  const examples = validateExamples({ read, find });
  const paths = new Set([
    ...Object.keys(lock.documentationSourceObjects),
    ...examples.files.map(({ path }) => path),
  ]);
  const documentationSourceObjects = Object.fromEntries(
    [...paths].sort().map((path) => {
      const source = find(path);
      if (
        !source ||
        (source.kind !== "tree" && source.mode !== "100644" && source.mode !== "100755")
      ) {
        throw new Error(`Missing pinned documentation source ${path}.`);
      }
      return [path, { gitObject: source.gitObject, kind: source.kind }];
    }),
  );
  return readSourceLock({
    ...lock,
    documentationRevision: revision,
    documentationSourceTree: tree,
    documentationSourceObjects,
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [core, revision, manifest, ...extra] = process.argv.slice(2);
  try {
    if (!core || !revision || !manifest || extra.length) {
      throw new Error(
        "Use node scripts/documentation-pin.mjs <core-checkout> <approved-commit> <review-manifest.json>.",
      );
    }
    const root = new URL("../", import.meta.url);
    const lock = JSON.parse(readFileSync(new URL("framework.lock.json", root), "utf8"));
    const review = JSON.parse(readFileSync(resolve(manifest), "utf8"));
    console.log(JSON.stringify(proposedDocumentationLock(lock, core, revision, review), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
