// Builds the website: first with the newest Abgin, then the documentation of every older version, each with the packages
// it had, so its samples look and work as they did. The older ones go into the same folder, under `/docs/<version>/`.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readDocumentationVersions } from "./documentation-versions.mjs";
import { screenAddress } from "./reading-version.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = createRequire(import.meta.url).resolve("astro/package.json");
const astro = join(dirname(manifest), "bin", "astro.mjs");

const build = (environment = {}) =>
  execFileSync(process.execPath, [astro, "build", "--force"], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, ...environment },
  });

const { contexts } = readDocumentationVersions(root);
const dist = join(root, "dist");
build();

for (const { id, docsNamespace, exampleNamespace, configuredRoot } of contexts) {
  if (configuredRoot === ".") continue;
  build({ ABGIN_VERSION: id });
  const built = join(root, ".review", "versions", id);
  // Everything else it built belongs to the newest version.
  const places = [
    [docsNamespace],
    [exampleNamespace],
    ["/_astro/"],
    ["/docs/files/", docsNamespace + "files/"],
    ["/screen/", screenAddress(docsNamespace)],
  ];
  for (const [from, to = from] of places)
    if (existsSync(join(built, from)))
      cpSync(join(built, from), join(dist, to), { recursive: true });
  rmSync(built, { recursive: true });
}

const versions = readdirSync(join(dist, "docs")).filter((name) => /^\d/.test(name));
if (versions.length) console.log(`The documentation of ${versions.join(", ")} is there too.`);
