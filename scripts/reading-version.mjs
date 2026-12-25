// Which version of Abgin the website shows. It is the newest one, unless somebody asks for another:
//
//   ABGIN_VERSION=v0-4-0       an older version, by its name in documentation-versions.json (scripts/build.mjs does it)
//   ABGIN_FRAMEWORK=../abgin   the framework as it is in that folder now (npm run docs:local does it)

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readDocumentationRegistry } from "./documentation-versions.mjs";

/** The small screen that some samples stand on. Every version has its own, with the stylesheets it had. */
export const screenAddress = (docsNamespace) =>
  docsNamespace === "/docs/" ? "/screen/" : docsNamespace + "screen/";

export function readingVersion(root = process.cwd(), environment = process.env) {
  const { ABGIN_VERSION: id, ABGIN_FRAMEWORK: framework } = environment;
  const { versions } = readDocumentationRegistry(root);
  const record = versions.find((one) => (id ? one.id === id : one.root === "."));
  assert(
    record,
    `There is no version ${id ?? "in the folder of the website"} in documentation-versions.json.`,
  );
  const folder = join(root, record.root);
  const lock = JSON.parse(readFileSync(join(folder, "framework.lock.json"), "utf8"));
  return {
    id: record.id,
    version: lock.frameworkVersion,
    framework: framework ? resolve(root, framework) : undefined,
    documents: join(root, framework ? ".review/local-documents" : "documents"),
    packages: framework
      ? resolve(root, framework, "packages")
      : join(folder, "node_modules", "@abgin"),
    installed: !framework && record.root === ".",
    /** Whether this is an older version, which gets only its documentation. */
    older: record.root !== ".",
  };
}
