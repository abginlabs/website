import { createRequire } from "node:module";
import { expect, test } from "vitest";
import { gitObjectId } from "../../scripts/content-source.mjs";
import { validateExamples } from "../../scripts/examples.mjs";

const require = createRequire(import.meta.url);
const { components } = require("@abgin/css/components.json");
const root = "examples/documentation/";
const page = "fixture.html";
const script = "src/catalog/fixture.ts";
const style = "src/catalog.css";
const htmlPage = (content) =>
  `<!doctype html><html lang="en"><head><title>Fixture</title></head><body>${content}</body></html>`;
const cssLink = (path) => `<link rel="stylesheet" href="${path}">`;

function fixture({ publicPackages = false } = {}) {
  const frameworkVersion = "0.1.0";
  const optional = components
    .filter(({ optional }) => optional)
    .map(({ css }) => cssLink(`@abgin/css/${css}`))
    .join("");
  const styles =
    cssLink("@abgin/css/standard.css") +
    cssLink("@abgin/css/prose.css") +
    cssLink("@abgin/css/background.css") +
    cssLink(`./${style}`) +
    optional;
  const specimens = components
    .map(({ name, base }) => `<div id="${name}" class="${base}"></div>`)
    .join("");
  const nodeImports = [
    "@abgin/glass/loader",
    "@abgin/glass/webgl",
    "@abgin/css/surfaces.json",
    "@abgin/ui/clipboard",
    ...components.flatMap((entry) => (entry.module ? [entry.module] : [])),
  ];
  const inventory = {
    version: 1,
    examples: [
      {
        id: "fixture",
        page,
        sources: [style, script],
        components: Object.fromEntries(
          components.map((entry) => [
            entry.name,
            {
              anchor: entry.name,
              interaction:
                entry.name === "navbar"
                  ? "optical"
                  : entry.javascript === "required"
                    ? "enhanced"
                    : "native",
            },
          ]),
        ),
        features: { background: "background", prose: "prose", clipboard: "code" },
      },
    ],
  };
  const files = new Map([
    [
      page,
      htmlPage(
        styles +
          specimens +
          '<div id="background" class="background"></div><article id="prose" class="prose"></article>' +
          `<script type="module" src="./${script}"></script>`,
      ),
    ],
    [script, nodeImports.map((entry) => `import "${entry}";`).join("\n")],
    [style, "main { display: block; }"],
    ["index.html", htmlPage(`<a href="./${page}#button">Button example</a>`)],
    ["quick-start/index.html", htmlPage(cssLink("./style.css"))],
    [
      "quick-start/enhanced.html",
      htmlPage(cssLink("./style.css") + '<script src="./enhanced.js" type="module"></script>'),
    ],
    ["quick-start/style.css", '@import "@abgin/css/standard.css";'],
    ["quick-start/enhanced.js", 'import { tabs } from "@abgin/ui/tabs";'],
    [
      "quick-start/package.json",
      JSON.stringify({
        name: "abgin-quick-start",
        private: true,
        type: "module",
        scripts: { dev: "vite --host 127.0.0.1 --port 4314 --strictPort", build: "vite build" },
        dependencies: {
          "@abgin/css": publicPackages
            ? frameworkVersion
            : `file:./package-candidates/abgin-css-${frameworkVersion}.tgz`,
        },
        devDependencies: { vite: "8.3.8" },
      }),
    ],
  ]);
  const overrides = new Map();
  function run() {
    files.set("examples.json", JSON.stringify(inventory));
    const read = (path) => Buffer.from(files.get(path.slice(root.length)));
    const find = (path) => {
      if (!files.has(path.slice(root.length))) return;
      return {
        kind: "blob",
        mode: "100644",
        gitObject: gitObjectId("blob", read(path)),
        ...overrides.get(path.slice(root.length)),
      };
    };
    return validateExamples({ read, find }, { frameworkVersion, publicPackages });
  }
  return { files, inventory, overrides, run };
}

test.each([
  ["candidate", false],
  ["public", true],
])(
  "validates example coverage and resolves the %s Quick Start dependencies",
  (_label, publicPackages) => {
    const source = fixture({ publicPackages });
    source.files.set(
      "quick-start/style.css",
      '@import "@abgin/css/standard.css";\n@import "./layout/example.css";',
    );
    source.files.set("quick-start/layout/example.css", "main { padding-block-start: 1rem; }");
    const result = source.run();
    expect(result.componentCount).toBe(components.length);
    expect(result.examples[0].features.clipboard).toBe("code");
    expect(result.examples[0].imports).toContain("@abgin/glass/webgl");
    expect(result.quickStart.sources).toContain("quick-start/layout/example.css");
    expect(result.files).toContainEqual(
      expect.objectContaining({
        path: root + page,
        gitObject: gitObjectId("blob", Buffer.from(source.files.get(page))),
        sha256: expect.stringMatching(/^[a-f0-9]{64}$/),
      }),
    );
    expect(source.run()).toEqual(result);
  },
);

test.each([
  [
    "the unsupported inventory revision",
    (source) => {
      source.inventory.version = 2;
    },
    /version 1/,
  ],
  [
    "duplicate example IDs",
    (source) => {
      source.inventory.examples.push(source.inventory.examples[0]);
    },
    /Duplicate example ID or page/,
  ],
  [
    "a missing source association",
    (source) => {
      delete source.inventory.examples[0].components.button;
    },
    /Missing example coverage: button/,
  ],
  [
    "an unknown associated component",
    (source) => {
      source.inventory.examples[0].components.ghost = { anchor: "button", interaction: "native" };
    },
    /Unknown example component/,
  ],
  [
    "an unsupported interaction",
    (source) => {
      source.inventory.examples[0].components.button.interaction = "automatic";
    },
    /Invalid interaction/,
  ],
  [
    "a missing anchor",
    (source) => {
      source.inventory.examples[0].components.button.anchor = "does-not-exist";
    },
    /Missing component anchor/,
  ],
  [
    "duplicate HTML IDs",
    (source) => {
      source.files.set(
        page,
        source.files.get(page).replace("</body>", '<p id="button"></p></body>'),
      );
    },
    /Duplicate HTML ID/,
  ],
  [
    "an escaping source path",
    (source) => {
      source.inventory.examples[0].sources.push("../unauthorized.ts");
    },
    /source path/,
  ],
  [
    "a symlink instead of a regular source blob",
    (source) => {
      source.overrides.set(script, { mode: "120000" });
    },
    /approved regular Git blob/,
  ],
  [
    "a source blob that differs from its pin",
    (source) => {
      source.overrides.set(script, { gitObject: "0".repeat(40) });
    },
    /Pinned example bytes differ/,
  ],
  [
    "an absent local source",
    (source) => {
      source.files.delete(script);
    },
    /approved regular Git blob/,
  ],
  [
    "an undeclared local import",
    (source) => {
      source.files.set(script, 'import "./other.ts";');
    },
    /Undeclared or inappropriate example dependency/,
  ],
  [
    "an import outside the catalog",
    (source) => {
      source.files.set(script, 'import "../../../outside.ts";');
    },
    /escapes the example root/,
  ],
  [
    "an unknown public export",
    (source) => {
      source.files.set(script, 'import "@abgin/core/made-up";');
    },
    /does not export/,
  ],
  [
    "an arbitrary remote script",
    (source) => {
      source.files.set(
        page,
        source.files.get(page).replace(`./${script}`, "https://example.invalid/fixture.js"),
      );
    },
    /declared local module script/,
  ],
  [
    "an inline event handler",
    (source) => {
      source.files.set(
        page,
        source.files.get(page).replace('<div id="button"', '<div onclick="void 0" id="button"'),
      );
    },
    /Unapproved embedded content or executable attribute/,
  ],
  [
    "a computed dynamic import",
    (source) => {
      source.files.set(script, 'const entry = "./other.ts"; import(entry);');
    },
    /literal module import/,
  ],
  [
    "an unknown local navigation anchor",
    (source) => {
      source.files.set(
        "index.html",
        htmlPage(`<a href="./${page}#absent">Broken example link</a>`),
      );
    },
    /Unknown example link destination/,
  ],
  [
    "an unexpected Quick Start lifecycle command",
    (source) => {
      const manifest = JSON.parse(source.files.get("quick-start/package.json"));
      manifest.scripts.preinstall = "node other.js";
      source.files.set("quick-start/package.json", JSON.stringify(manifest));
    },
    /Invalid private Quick Start package manifest/,
  ],
])("rejects %s", (_label, change, error) => {
  const source = fixture();
  change(source);
  expect(source.run).toThrow(error);
});
