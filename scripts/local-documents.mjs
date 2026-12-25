// Shows the documentation as it is written in the framework's folder right now, with the packages built there:
//
//   npm run docs:local                    the framework is in ../abgin-framework or ../abgin
//   npm run docs:local -- <folder> [...]  it is somewhere else; what follows goes to `astro dev`, such as --port 4322
//
// Save a page there, and the browser shows it. After a change in a component, build the packages there.

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, rmSync, watch } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { takeFromFramework } from "./documents.mjs";
import { readingVersion } from "./reading-version.mjs";

const pagesIn = (framework) => join(framework, "docs", "pages");

/** Takes the pages again, also those that wait for a release. */
function take({ framework, documents, version }) {
  rmSync(documents, { recursive: true, force: true });
  takeFromFramework(framework, documents, version, { unreleased: true });
}

/** Part of the dev server: shows a page again when somebody saves it. */
export function followPages(reading) {
  return {
    name: "abgin-local-documents",
    hooks: {
      "astro:server:setup": ({ server, logger }) => {
        let soon;
        const watcher = watch(pagesIn(reading.framework), { recursive: true }, () => {
          clearTimeout(soon);
          soon = setTimeout(() => {
            try {
              take(reading);
            } catch (error) {
              logger.error(`The pages could not be read: ${error.message}`);
              return;
            }
            for (const { moduleGraph, hot } of Object.values(server.environments)) {
              moduleGraph.invalidateAll();
              hot.send({ type: "full-reload", path: "*" });
            }
            logger.info("Read the pages again.");
          }, 200);
        });
        server.httpServer?.once("close", () => watcher.close());
      },
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const given = process.argv.slice(2);
  const folder = given[0]?.startsWith("-") ? undefined : given.shift();
  const framework = (folder ? [resolve(folder)] : ["../abgin-framework", "../abgin"])
    .map((path) => resolve(root, path))
    .find((path) => existsSync(pagesIn(path)));
  assert(
    framework,
    "There is no framework with docs/pages here. Name its folder: npm run docs:local -- <folder>",
  );
  assert(
    existsSync(join(framework, "packages", "css", "dist")),
    `Build the packages first, in ${framework}: pnpm run build`,
  );
  const environment = { ...process.env, ABGIN_FRAMEWORK: framework };
  take(readingVersion(root, environment));
  const astro = createRequire(import.meta.url).resolve("astro/package.json");
  spawn(process.execPath, [join(dirname(astro), "bin", "astro.mjs"), "dev", ...given], {
    cwd: root,
    stdio: "inherit",
    env: environment,
  }).on("exit", (code) => {
    process.exitCode = code ?? 1;
  });
}
