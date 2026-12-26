import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import { createReadStream, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { abginVersion } from "./scripts/abgin-vite.mjs";
import { buildExampleDocuments } from "./scripts/build-examples.mjs";
import { abginMarkdown, coreLinks } from "./scripts/content-markdown.mjs";
import { readDocumentationVersions } from "./scripts/documentation-versions.mjs";
import { followPages } from "./scripts/local-documents.mjs";
import { readingVersion } from "./scripts/reading-version.mjs";

const origin = process.env.ABGIN_SITE_ORIGIN;
if (origin) {
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.origin !== origin) {
    throw new Error("ABGIN_SITE_ORIGIN must be an HTTPS origin, such as the approved site origin.");
  }
}

const exampleRoute = "/examples/";
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
};

const reading = readingVersion();
const ui = JSON.parse(readFileSync(join(reading.packages, "ui", "package.json"), "utf8"));

async function buildExamples(output) {
  const { contexts } = readDocumentationVersions(process.cwd());
  const context = contexts.find(({ id }) => id === reading.id);
  if (context.examples) await buildExampleDocuments(output, context);
}

/** The built file for a request path, or nothing when the path leaves the folder or is missing. */
function exampleFile(output, pathname) {
  const root = resolve(output);
  try {
    let file = resolve(root, "." + decodeURIComponent(pathname));
    if (file !== root && !file.startsWith(root + sep)) return undefined;
    if (statSync(file).isDirectory()) file = join(file, "index.html");
    return statSync(file).isFile() ? file : undefined;
  } catch {
    return undefined;
  }
}

export default defineConfig({
  site: origin,
  output: "static",
  ...(reading.older && { outDir: `.review/versions/${reading.id}` }),
  trailingSlash: "always",
  build: { format: "directory" },
  server: { host: "127.0.0.1" },
  devToolbar: { enabled: false },
  // The example previews are built in `.review`. Windows refuses to move a folder that is being watched.
  vite: {
    plugins: [abginVersion(reading)],
    server: {
      watch: { ignored: ["**/.review/**"] },
      ...(reading.framework && { fs: { allow: [".", reading.framework] } }),
    },
    ...(reading.framework && { cacheDir: ".review/local-vite" }),
    // Prepared in one go, so a behavior that a sample loads later is the same one that mounts by itself.
    optimizeDeps: { include: Object.keys(ui.exports).map((path) => "@abgin/ui" + path.slice(1)) },
  },
  integrations: [
    ...(reading.framework ? [followPages(reading)] : []),
    {
      name: "abgin-apps",
      hooks: {
        // They use what the newest Abgin has. The older versions are built again for their documentation only.
        "astro:config:setup": ({ injectRoute }) => {
          if (reading.older) return;
          injectRoute({
            pattern: "/themes/generator",
            entrypoint: "./src/apps/theme-generator.astro",
          });
          injectRoute({ pattern: "/themes", entrypoint: "./src/apps/themes.astro" });
          injectRoute({ pattern: "/styles", entrypoint: "./src/apps/styles.astro" });
          injectRoute({ pattern: "/laravel", entrypoint: "./src/apps/laravel.astro" });
          injectRoute({ pattern: "/react", entrypoint: "./src/apps/react.astro" });
          injectRoute({ pattern: "/vue", entrypoint: "./src/apps/vue.astro" });
          injectRoute({ pattern: "/widgets", entrypoint: "./src/apps/widgets.astro" });
          injectRoute({
            pattern: "/widgets/generator",
            entrypoint: "./src/apps/widget-generator.astro",
          });
        },
      },
    },
    {
      name: "abgin-canonical-examples",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          await buildExamples(fileURLToPath(dir));
        },
        // `astro dev` has no build output, so every example frame would show "Page not found".
        // Build the same verified example documents once into a temporary folder and serve them.
        "astro:server:setup": ({ server, logger }) => {
          const output = mkdtempSync(join(tmpdir(), "abgin-dev-examples-"));
          const ready = buildExamples(output).then(
            () => true,
            (error) => {
              logger.error(`The example previews could not be built: ${error.message}`);
              return false;
            },
          );
          server.httpServer?.once("close", () => rmSync(output, { recursive: true, force: true }));
          server.middlewares.use(async (request, response, next) => {
            const { pathname } = new URL(request.url ?? "/", "http://localhost");
            if (!pathname.startsWith(exampleRoute) || !(await ready)) return next();
            const file = exampleFile(output, pathname);
            if (!file) return next();
            response.setHeader(
              "Content-Type",
              contentTypes[extname(file)] ?? "application/octet-stream",
            );
            response.setHeader("Cache-Control", "no-store");
            createReadStream(file).pipe(response);
          });
        },
      },
    },
  ],
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      smartypants: false,
      remarkPlugins: [coreLinks],
      rehypePlugins: [abginMarkdown],
    }),
  },
});
