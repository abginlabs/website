import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import { buildExampleDocuments } from "./scripts/build-examples.mjs";
import { abginMarkdown, coreLinks } from "./scripts/content-markdown.mjs";
import { readDocumentationVersions } from "./scripts/documentation-versions.mjs";

const origin = process.env.ABGIN_SITE_ORIGIN;
if (origin) {
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.origin !== origin) {
    throw new Error("ABGIN_SITE_ORIGIN must be an HTTPS origin, such as the approved site origin.");
  }
}

export default defineConfig({
  site: origin,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  server: { host: "127.0.0.1" },
  devToolbar: { enabled: false },
  integrations: [
    {
      name: "abgin-canonical-examples",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          const versions = readDocumentationVersions(process.cwd());
          const output = fileURLToPath(dir);
          await buildExampleDocuments(output, versions.default);
          for (const context of versions.contexts) {
            if (context.id !== versions.default.id) await buildExampleDocuments(output, context);
          }
        },
      },
    },
  ],
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: { theme: "github-dark-high-contrast" },
    processor: unified({
      smartypants: false,
      remarkPlugins: [coreLinks],
      rehypePlugins: [abginMarkdown],
    }),
  },
});
