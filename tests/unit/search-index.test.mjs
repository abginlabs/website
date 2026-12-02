import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import {
  buildSearchIndex,
  collectSearchPages,
  verifySearchIndex,
} from "../../scripts/search-index.mjs";
import { searchMetadata } from "../../src/lib/search-metadata.ts";

const temp = realpathSync(tmpdir());
let dist;
let manifest;

const docs = "/docs/components/button/";
const archive = "/docs/0.0.9/components/button/";
const changelog = "/changelog/";
const preview = "/examples/button.html";

function fixturePage(route, title, kind, context, category, text) {
  const file = route.endsWith("/") ? route.slice(1) + "index.html" : route.slice(1);
  const destination = join(dist, file);
  mkdirSync(dirname(destination), { recursive: true });
  const attributes =
    kind === "website"
      ? ""
      : Object.entries(searchMetadata(title, category, context ?? undefined))
          .filter(([, value]) => value !== undefined)
          .map(([name, value]) => ` ${name}="${value}"`)
          .join("");
  writeFileSync(
    destination,
    `<!doctype html><html lang="en"><title>${title}</title><body>
      <header><h2 id="navigation">Shared controls</h2></header>
      <main${attributes}>${text}</main>
    </body></html>`,
  );
  const row = {
    route,
    file,
    kind,
    category,
    versionId: context,
    headings: [{ id: "reference" }, { id: "ignore" }],
  };
  const existing = manifest.routes.findIndex((entry) => entry.route === route);
  if (existing < 0) manifest.routes.push(row);
  else manifest.routes[existing] = row;
  return destination;
}

function button(route, context, text) {
  return fixturePage(
    route,
    "Button",
    "component",
    context,
    "Components",
    `<h1 data-pagefind-body>Button</h1>
    <div data-pagefind-body>
      <h2 id="reference">Reference</h2><p>${text}</p>
      <section data-pagefind-ignore="all"><h2 id="ignore">Ignored heading</h2></section>
    </div>`,
  );
}

beforeEach(() => {
  dist = mkdtempSync(join(temp, "abgin-search-test-"));
  manifest = {
    versions: [
      { id: "candidate", docsNamespace: "/docs/" },
      { id: "fixture-archive", docsNamespace: "/docs/0.0.9/" },
    ],
    routes: [],
  };
  button(docs, "candidate", "Candidate technical terms");
  button(archive, "fixture-archive", "Archived technical terms");
  fixturePage(
    changelog,
    "Changelog",
    "changelog",
    null,
    "Changelog",
    "<h1 data-pagefind-body>Changelog</h1><p data-pagefind-body>Shared history.</p>",
  );
  fixturePage(preview, "Preview", "website", "candidate", "Examples", "<p>Example script.</p>");
});

afterEach(() => {
  if (dirname(dist) !== temp || !/^abgin-search-test-[\da-z]+$/i.test(relative(temp, dist))) {
    throw new Error("Unsafe search-test cleanup path.");
  }
  rmSync(dist, { recursive: true, force: true });
});

test("collects distinct verified contexts and only heading IDs inside searchable regions", () => {
  const { routes, excludedRoutes } = collectSearchPages(dist, manifest);
  expect(routes.routes).toEqual({
    [docs]: {
      context: "candidate",
      kind: "documentation",
      title: "Button",
      category: "Components",
      anchors: ["reference"],
    },
    [archive]: {
      context: "fixture-archive",
      kind: "documentation",
      title: "Button",
      category: "Components",
      anchors: ["reference"],
    },
    [changelog]: {
      context: null,
      kind: "changelog",
      title: "Changelog",
      category: "Changelog",
      anchors: [],
    },
  });
  expect(excludedRoutes).toEqual([preview]);
});

test("rejects unverified contexts, headings and markup on excluded routes", () => {
  const row = manifest.routes.find(({ route }) => route === docs);
  row.versionId = "fixture-archive";
  expect(() => collectSearchPages(dist, manifest)).toThrow(/Unverified search scope/);
  row.versionId = "candidate";
  button(docs, "unregistered", "Wrong context filter");
  manifest.routes.find(({ route }) => route === docs).versionId = "candidate";
  expect(() => collectSearchPages(dist, manifest)).toThrow(/Invalid search metadata/);
  button(docs, "candidate", "Candidate technical terms");
  manifest.routes.find(({ route }) => route === docs).headings = [];
  expect(() => collectSearchPages(dist, manifest)).toThrow(/Unverified search heading/);
  button(docs, "candidate", "Candidate technical terms");
  fixturePage(
    preview,
    "Preview",
    "website",
    "candidate",
    "Examples",
    "<p data-pagefind-body>Example source.</p>",
  );
  expect(() => collectSearchPages(dist, manifest)).toThrow(/Unexpected search markup/);
});

test("rebuilds static files after changed content or a removed document", async () => {
  const folder = join(dist, "pagefind");
  const initial = collectSearchPages(dist, manifest);
  const firstBuild = await buildSearchIndex(dist, initial);
  expect(verifySearchIndex(folder, initial)).toEqual(firstBuild);
  expect(firstBuild.indexedPages).toBe(3);
  expect(firstBuild.assets.some(({ file }) => file.includes("-ui"))).toBe(false);
  const repeatBuild = await buildSearchIndex(dist, initial);
  expect(repeatBuild.assets).toEqual(firstBuild.assets);

  button(docs, "candidate", "Replacement term: updated glossary.");
  const changed = collectSearchPages(dist, manifest);
  expect(() => verifySearchIndex(folder, changed)).toThrow(/search index is stale/);
  const rebuilt = await buildSearchIndex(dist, changed);
  const initialFragments = firstBuild.assets.filter(({ file }) => file.startsWith("fragment/"));
  expect(rebuilt.assets.filter(({ file }) => file.startsWith("fragment/"))).not.toEqual(
    initialFragments,
  );

  const archived = manifest.routes.find(({ route }) => route === archive);
  rmSync(join(dist, archived.file));
  manifest.routes = manifest.routes.filter(({ route }) => route !== archive);
  manifest.versions = manifest.versions.filter(({ id }) => id !== "fixture-archive");
  const remaining = collectSearchPages(dist, manifest);
  expect(() => verifySearchIndex(folder, remaining)).toThrow(/route manifest is stale/);
  const clean = await buildSearchIndex(dist, remaining);
  expect(clean.indexedPages).toBe(2);
  expect(clean.indexedRoutes).not.toHaveProperty(archive);
  expect(clean.assets.filter(({ file }) => file.startsWith("fragment/"))).toHaveLength(2);
  expect(verifySearchIndex(folder, remaining)).toEqual(clean);
});
