// The website shows one version of Abgin at a time: its packages, and the pages that belong to it. This Vite plugin
// hands both to the code in `src`. An older version is the same website, built once more with the packages it had.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { openDocuments } from "./documents.mjs";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const slashes = (path) => path.replaceAll("\\", "/");
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `@abgin/css/components/card.css` and all the others, as files in the folder of the packages. */
function packageAliases(packages) {
  return readdirSync(packages).flatMap((directory) => {
    const manifest = readJson(join(packages, directory, "package.json"));
    return Object.entries(manifest.exports ?? {}).map(([name, target]) => {
      const file = typeof target === "string" ? target : target.default;
      const parts = (manifest.name + name.slice(1)).split("*").map(escaped);
      const path = slashes(join(packages, directory, file)).replace("*", "$1");
      return {
        find: new RegExp(`^${parts.join("(.+)")}(\\?.*)?$`),
        replacement: path + (parts.length > 1 ? "$2" : "$1"),
      };
    });
  });
}

/** The demos of the chosen version. Each one is fetched when its page is open. */
const demos = ({ documents, version }) =>
  `export const demos = {\n${(openDocuments(documents, version)?.demos ?? [])
    .map(
      ([id, file]) => `  ${JSON.stringify(id)}: () => import(${JSON.stringify(slashes(file))}),\n`,
    )
    .join("")}};\n`;

/** Where the browser finds the pictures of the samples, by the name of the file. */
function pictures({ documents }) {
  const names = readdirSync(join(documents, "pictures"));
  return [
    ...names.map(
      (name, index) =>
        `import picture${index} from ${JSON.stringify(slashes(join(documents, "pictures", name)) + "?url")};`,
    ),
    `export const pictures = { ${names.map((name, index) => `${JSON.stringify(name)}: picture${index}`).join(", ")} };`,
  ].join("\n");
}

const modules = new Map([
  ["virtual:abgin/demos", demos],
  ["virtual:abgin/pictures", pictures],
]);

/** `installed` says that the packages are those in the website's own `node_modules`, which Vite finds by itself. */
export function abginVersion({ packages, installed, ...reading }) {
  return {
    name: "abgin-version",
    enforce: "pre",
    config: () => ({
      resolve: {
        alias: [
          // For patterns that find many files at once, such as `~abgin/css/dist/themes/*.css`.
          { find: /^~abgin\//, replacement: slashes(packages) + "/" },
          // The theme Khazar is called Caspian from the release after 0.5.1 on.
          ...(existsSync(join(packages, "css/dist/themes/caspian.css"))
            ? []
            : [
                {
                  find: "@abgin/css/themes/caspian.css",
                  replacement: slashes(join(packages, "css/dist/themes/khazar.css")),
                },
              ]),
          ...(installed ? [] : packageAliases(packages)),
        ],
      },
    }),
    resolveId: (id) => (modules.has(id) ? "\0" + id : undefined),
    load: (id) => modules.get(id.slice(1))?.(reading),
  };
}
