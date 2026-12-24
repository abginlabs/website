import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalPreviewPresentation } from "./content-links.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceFolder = "examples/documentation/";
const init = readFileSync(
  new URL("../src/scripts/example-document.js", import.meta.url),
  "utf8",
).replaceAll("\r\n", "\n");
const signature = createHash("sha256").update(init).digest("base64");
const presentationFile = "example-document.css";
const policy = [
  "default-src 'none'",
  `script-src 'self' 'sha256-${signature}'`,
  "style-src 'self'",
  // The source check only lets a style attribute set one of Abgin's own custom properties.
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");

export function prepareExampleHtml(source, { localAppearance, compactPresentation }) {
  const marker = /<head\s*>/i;
  if (!marker.test(source)) throw new Error("An example entry must contain a head element.");
  // Build-only presentation wrapper. All source and Clipboard views still read the exact verified original Blob.
  return source.replace(marker, (head) =>
    [
      head,
      `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
      `<script${localAppearance ? " data-local-appearance" : ""}>${init}</script>`,
      ...(compactPresentation ? [`<link rel="stylesheet" href="./${presentationFile}">`] : []),
    ].join("\n"),
  );
}

export async function buildExampleDocuments(outDirectory, context) {
  const { examples, sources, exampleNamespace, resolvePackage } = context;
  if (!examples) return;
  const destination = join(outDirectory, exampleNamespace.slice(1));
  if (existsSync(destination))
    throw new Error(`The ${exampleNamespace} path is reserved for verified previews.`);
  const review = join(root, ".review");
  mkdirSync(review, { recursive: true });
  const temporary = mkdtempSync(join(review, "example-build-"));
  const publicOutput = join(temporary, "built");
  const entries = new Map([
    ["index.html", false],
    ...examples.examples.map(({ page, components }) => [
      page,
      Object.values(components).some(({ interaction }) => interaction === "optical"),
    ]),
    ...examples.quickStart.pages.map((page) => [page, true]),
  ]);
  const compactPages = new Set(
    examples.examples
      .filter(({ page, components }) =>
        Object.values(components).some(
          ({ anchor }) => canonicalPreviewPresentation(page, anchor).height,
        ),
      )
      .map(({ page }) => page),
  );

  try {
    if (compactPages.size) {
      writeFileSync(
        join(temporary, presentationFile),
        readFileSync(new URL("../src/styles/example-document.css", import.meta.url)),
      );
    }
    for (const [sourcePath, bytes] of sources) {
      const path = sourcePath.slice(sourceFolder.length);
      const target = join(temporary, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(
        target,
        entries.has(path)
          ? prepareExampleHtml(bytes.toString("utf8"), {
              localAppearance: entries.get(path),
              compactPresentation: compactPages.has(path),
            })
          : bytes,
      );
    }
    const { build } = await import("vite");
    await build({
      configFile: false,
      root: temporary,
      base: "./",
      publicDir: false,
      resolve: {
        alias: [
          {
            find: /^(?:abgin|@abgin\/(?:abgin|core|css|glass|icons|styles|tailwind|ui))(?:\/.*)?$/,
            replacement: "$&",
            customResolver(id) {
              return resolvePackage(id);
            },
          },
        ],
      },
      build: {
        outDir: publicOutput,
        emptyOutDir: false,
        assetsInlineLimit: 0,
        rolldownOptions: { input: [...entries.keys()].map((path) => join(temporary, path)) },
      },
    });
    for (const path of entries.keys()) {
      if (!existsSync(join(publicOutput, path))) throw new Error(`Missing built example ${path}.`);
    }
    mkdirSync(dirname(destination), { recursive: true });
    renameSync(publicOutput, destination);
    console.log(
      `Built ${entries.size} verified example documents in ${relative(root, destination)}.`,
    );
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
