import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, test } from "vitest";
import {
  pinnedCoreUrl,
  resolveCoreLink,
  sourceLinkRepository,
} from "../../scripts/content-links.mjs";
import { abginMarkdown, coreLinks, validateMarkdown } from "../../scripts/content-markdown.mjs";
import { readContentLinkContext } from "../../scripts/content.mjs";
import { inspectSite } from "../../scripts/validate-site.mjs";

const context = readContentLinkContext();
const { lock } = context;
const core = sourceLinkRepository(lock);
const commit = lock.documentationRevision;

test("repository-relative links keep queries and fragments and choose the verified object kind", () => {
  const relative = (href, source = "docs/INSTALLATION.md") =>
    resolveCoreLink(href, source, context);
  expect(relative("components/button.md?view=classes#states")).toBe(
    "/docs/components/button/?view=classes#states",
  );
  expect(relative("components/README.md")).toBe("/docs/components/");
  expect(relative("docs/BACKGROUND.md#using-the-image-with-optical-glass", "CHANGELOG.md")).toBe(
    "/docs/glass/background/#using-the-image-with-optical-glass",
  );
  expect(relative("../examples/html")).toBe(`${core}/tree/${commit}/examples/html`);
  expect(relative("../examples/html/")).toBe(`${core}/tree/${commit}/examples/html`);
  expect(relative("spec/COMPONENT_STANDARD.md#configuration-attributes")).toBe(
    `${core}/blob/${commit}/docs/spec/COMPONENT_STANDARD.md#configuration-attributes`,
  );
  expect(relative("#states")).toBe("#states");
  expect(relative("?mode=glass#states")).toBe("?mode=glass#states");
  expect(relative("https://example.com/archive")).toBe("https://example.com/archive");
});

test.each([
  "javascript:alert(1)",
  "data:text/html,test",
  "../../../outside.md",
  "%2e%2e/%2e%2e/outside.md",
  "..%5c..%5coutside.md",
  "components/not-a-real-guide.md",
  "components/%ZZ.md",
])("rejects an unsafe or unresolved source URL %s", (href) => {
  expect(() => resolveCoreLink(href, "docs/INSTALLATION.md", context)).toThrow();
});

test("Markdown rejects live HTML and images but displays fenced HTML as code", async () => {
  expect(() =>
    validateMarkdown(
      { type: "root", children: [{ type: "html", value: "<iframe></iframe>" }] },
      "docs/INSTALLATION.md",
      context,
    ),
  ).toThrow(/Raw HTML/);
  expect(() =>
    validateMarkdown(
      { type: "root", children: [{ type: "image", url: "https://example.org/a.jpg" }] },
      "docs/INSTALLATION.md",
      context,
    ),
  ).toThrow(/imported images/);

  const render = await createMarkdownProcessor({
    smartypants: false,
    syntaxHighlight: false,
    remarkPlugins: [coreLinks],
    rehypePlugins: [abginMarkdown],
  });
  const result = await render.render(
    "# Example\n\n## `Foo` – café!\n\n## `Foo` – café!\n\n" +
      '```html\n<script src="/test.js"></script>\n```',
    {
      fileURL: new URL("../../content-snapshot/installation.md", import.meta.url),
      frontmatter: { sourcePath: "docs/INSTALLATION.md" },
    },
  );
  const [, first, second] = result.metadata.headings;
  expect(first.text).toBe("Foo – café!");
  expect(second.slug).toBe(first.slug + "-1");
  expect(result.code).toMatch(/(?:&lt;|&#x3C;)script/);
  expect(result.code).not.toContain("<script");
});

describe("static output validation", () => {
  const indexes = [{ route: "/docs/", title: "Documentation", category: "Getting started" }];
  const record = context.documents.find(({ id }) => id === "installation");
  const fixture = { lock, documents: [record], find: context.find };
  const origin = "https://preview.example";

  function inspect(href, duplicateId = false) {
    const folder = mkdtempSync(join(tmpdir(), "abgin-link-test-"));
    try {
      mkdirSync(join(folder, "docs/installation"), { recursive: true });
      const base = (title, body) =>
        `<!doctype html><title>${title}</title><meta name="description" content="About ${title}"><main><h1>${title}</h1>${body}</main>`;
      writeFileSync(
        join(folder, "docs/index.html"),
        base("Documentation", `<a href="${href}">Read</a>`),
      );
      writeFileSync(
        join(folder, "docs/installation/index.html"),
        base(
          "Install",
          `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/docs/">Documentation</a></nav>
          <article data-document="installation">
            <h2 id="theme">Theme</h2>${duplicateId ? '<p id="theme">Duplicate</p>' : ""}
            <p class="source-note"><a href="${pinnedCoreUrl(lock, record.sourcePath)}">Source</a></p>
            <pre><code>&lt;a href="/misspelled/"&gt;Example&lt;/a&gt;</code></pre>
          </article>`,
        ),
      );
      return inspectSite(folder, fixture, origin, indexes);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }

  test("validates decoded anchors on the approved origin and ignores example text", () => {
    const { routeManifest, linkReport } = inspect(origin + "/docs/installation/?v=1#%74heme");
    expect(routeManifest.documentationRoutes).toBe(2);
    expect(linkReport.internalFragmentLinks).toBe(1);
    expect(linkReport.pinnedCoreLinks).toBe(1);
    expect(linkReport.errors).toEqual([]);
  });

  test("reports a missing route, missing fragment, and duplicate ID independently", () => {
    expect(inspect("/docs/missing/").linkReport.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: "Internal route does not exist" }),
      ]),
    );
    expect(inspect("/docs/installation/#missing", true).linkReport.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: "Internal anchor does not exist" }),
        expect.objectContaining({ message: "Duplicate element ID theme" }),
      ]),
    );
  });
});
