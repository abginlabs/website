import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { readDocumentationVersions } from "./documentation-versions.mjs";
import { inspectSite } from "./validate-site.mjs";

const markdownRequire = createRequire(import.meta.resolve("@astrojs/markdown-remark"));
const { fromHtml } = await import(
  pathToFileURL(markdownRequire.resolve("hast-util-from-html")).href
);
const metadataFields =
  "title[data-search-title], category[data-search-category], kind[data-search-kind]";
const includeCharacters = "-@/";
const vendorUI = /^pagefind-(?:component-ui|modular-ui|ui|highlight)(?:[.-]|$)/;
const routeFile = "routes.json";
const integrityFile = "integrity.json";
const json = (value) => JSON.stringify(value) + "\n";
const digest = (value) => createHash("sha256").update(value).digest("hex");
const byFilename = (a, b) => a.file.localeCompare(b.file, "en");

function describeAsset(file, content) {
  return {
    file,
    bytes: content.length,
    gzipBytes: gzipSync(content).length,
    sha256: digest(content),
  };
}

function visibleText(node) {
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(visibleText).join("");
}

function inspectSearchMarkup(content) {
  const searchBodies = [];
  const metadata = [];
  const anchors = [];
  let about;
  let names;
  function visit(node, inBody = false) {
    if (node.type === "element") {
      const { id, dataPagefindFilter, dataSearchNames } = node.properties;
      if (dataPagefindFilter !== undefined) metadata.push(node.properties);
      if (typeof dataSearchNames === "string") names = dataSearchNames.split(" ");
      if (node.tagName === "meta" && node.properties.name === "description")
        about = node.properties.content;
      if (Object.hasOwn(node.properties, "dataPagefindBody")) {
        searchBodies.push(visibleText(node).trim());
        inBody = true;
      }
      if (Object.hasOwn(node.properties, "dataPagefindIgnore")) inBody = false;
      if (inBody && typeof id === "string" && /^h[1-6]$/.test(node.tagName)) anchors.push(id);
    }
    for (const child of node.children ?? []) visit(child, inBody);
  }
  visit(fromHtml(content));
  return { searchBodies, metadata, anchors, about, names };
}

export function collectSearchPages(dist, routeManifest) {
  const pages = [];
  const excludedRoutes = [];
  const contexts = new Map(
    routeManifest.versions.map(({ id, docsNamespace }) => [id, docsNamespace]),
  );
  for (const row of routeManifest.routes) {
    const { route } = row;
    const content = readFileSync(join(dist, row.file), "utf8");
    const { searchBodies, metadata, anchors, about, names } = inspectSearchMarkup(content);
    // A page that only leads to another one is no result.
    if (row.kind === "website" || row.moved) {
      if (searchBodies.length || metadata.length) {
        throw new Error(`Unexpected search markup on excluded route ${route}.`);
      }
      excludedRoutes.push(route);
      continue;
    }

    const kind = row.kind === "changelog" ? "changelog" : "documentation";
    const context = kind === "documentation" ? row.versionId : null;
    if (
      kind === "changelog"
        ? route !== "/changelog/"
        : !contexts.has(context) || !route.startsWith(contexts.get(context))
    ) {
      throw new Error(`Unverified search scope on ${route}.`);
    }
    const expectedFilter = context
      ? "kind[data-search-kind], context[data-search-context]"
      : "kind[data-search-kind]";
    const [marker] = metadata;
    const title = marker?.dataSearchTitle;
    const category = marker?.dataSearchCategory;
    if (
      metadata.length !== 1 ||
      marker.dataPagefindFilter !== expectedFilter ||
      marker.dataPagefindMeta !== metadataFields ||
      marker.dataSearchKind !== kind ||
      (marker.dataSearchContext ?? null) !== context ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      (row.category && category !== row.category)
    ) {
      throw new Error(`Invalid search metadata on ${route}.`);
    }
    if (!searchBodies.length || searchBodies.some((body) => !body)) {
      throw new Error(`Missing searchable content on ${route}.`);
    }
    const verifiedHeadings = new Set(row.headings.map(({ id }) => id));
    if (anchors.some((anchor) => !verifiedHeadings.has(anchor))) {
      throw new Error(`Unverified search heading on ${route}.`);
    }
    pages.push({
      route,
      content,
      metadata: { context, kind, title, category, about, names, anchors },
    });
  }
  if (!pages.length || pages.filter(({ metadata }) => metadata.kind === "changelog").length !== 1) {
    throw new Error("The search index requires verified documentation and one Changelog route.");
  }
  if ([...contexts.keys()].some((id) => !pages.some(({ metadata }) => metadata.context === id))) {
    throw new Error("The search index is missing a documentation context.");
  }
  const routes = {
    routes: Object.fromEntries(pages.map(({ route, metadata }) => [route, metadata])),
  };
  const sourceDigest = digest(
    json([includeCharacters, routes, pages.map(({ content }) => digest(content))]),
  );
  return { pages, routes, excludedRoutes, sourceDigest };
}

function getAssets(folder) {
  const assets = [];
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const path = join(entry.parentPath, entry.name);
    const file = relative(folder, path).replaceAll("\\", "/");
    if (file === integrityFile) continue;
    if (!entry.isFile() || vendorUI.test(file)) {
      throw new Error(`Unexpected search asset ${file}.`);
    }
    assets.push(describeAsset(file, readFileSync(path)));
  }
  return assets.sort(byFilename);
}

function inspectAssets(folder, pageCount) {
  const assets = getAssets(folder);
  const files = new Set(assets.map(({ file }) => file));
  const entryFile = "pagefind-entry.json";
  for (const required of ["pagefind.js", entryFile, routeFile]) {
    if (!files.has(required)) throw new Error(`Missing search asset ${required}.`);
  }
  for (const prefix of ["filter/", "fragment/", "index/"]) {
    if (!assets.some(({ file, bytes }) => file.startsWith(prefix) && bytes > 0)) {
      throw new Error(`The Pagefind ${prefix} files are missing.`);
    }
  }
  const entry = JSON.parse(readFileSync(join(folder, entryFile), "utf8"));
  if (
    typeof entry.version !== "string" ||
    entry.languages?.en?.page_count !== pageCount ||
    !files.has(`pagefind.${entry.languages.en.hash}.pf_meta`) ||
    !files.has(`wasm.${entry.languages.en.wasm}.pagefind`)
  ) {
    throw new Error("The Pagefind entry does not cover the expected English pages or assets.");
  }
  return { pagefindVersion: entry.version, assets };
}

export function verifySearchIndex(folder, input) {
  const manifest = readFileSync(join(folder, routeFile), "utf8");
  if (manifest !== json(input.routes)) throw new Error("The search route manifest is stale.");
  const { assets, pagefindVersion } = inspectAssets(folder, input.pages.length);
  const expected = json({ pagefindVersion, sourceDigest: input.sourceDigest, assets });
  const integrity = readFileSync(join(folder, integrityFile));
  if (integrity.toString("utf8") !== expected) {
    throw new Error(
      "The search index is stale or its assets do not match the generated inventory.",
    );
  }
  const output = [...assets, describeAsset(integrityFile, integrity)].sort(byFilename);
  return {
    engine: "Pagefind",
    pagefindVersion,
    includeCharacters,
    indexedPages: input.pages.length,
    indexedRoutes: input.routes.routes,
    excludedRoutes: input.excludedRoutes,
    sourceDigest: input.sourceDigest,
    outputBytes: output.reduce((sum, { bytes }) => sum + bytes, 0),
    outputGzipBytes: output.reduce((sum, { gzipBytes }) => sum + gzipBytes, 0),
    assets: output,
  };
}

function checkPagefindErrors(errors, operation) {
  if (errors?.length) throw new Error(`Pagefind ${operation}: ${errors.join(", ")}`);
}

async function generatePagefindFiles(pages) {
  const pagefind = await import("pagefind");
  try {
    const { index, errors } = await pagefind.createIndex({ includeCharacters });
    checkPagefindErrors(errors, "index creation");
    for (const { route, content, metadata } of pages) {
      const result = await index.addHTMLFile({ url: route, content });
      checkPagefindErrors(result.errors, `route ${route}`);
      const { file } = result;
      if (
        file?.url !== route ||
        !file.uniqueWords ||
        file.meta?.title !== metadata.title ||
        file.meta.category !== metadata.category ||
        file.meta.kind !== metadata.kind
      ) {
        throw new Error(`Pagefind reported invalid metadata, URL or content for ${route}.`);
      }
    }
    const result = await index.getFiles();
    checkPagefindErrors(result.errors, "file export");
    return result.files;
  } finally {
    await pagefind.close();
  }
}

export async function buildSearchIndex(dist, input) {
  const files = await generatePagefindFiles(input.pages);
  const output = realpathSync(dist);
  const folder = join(output, "pagefind");
  const work = mkdtempSync(join(output, ".abgin-search-"));
  const next = join(work, "next");
  const previous = join(work, "previous");
  mkdirSync(next);
  let keepBackup = false;
  try {
    const paths = new Set();
    for (const { path, content } of files) {
      const file = path.replaceAll("\\", "/");
      if (vendorUI.test(file)) continue;
      if (
        !/^[\w.-]+(?:\/[\w.-]+)*$/.test(file) ||
        file.split("/").some((part) => part === "." || part === "..") ||
        paths.has(file) ||
        [routeFile, integrityFile].includes(file)
      ) {
        throw new Error(`Pagefind returned an invalid or duplicate asset path: ${file}.`);
      }
      paths.add(file);
      const target = join(next, file);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, content);
    }
    writeFileSync(join(next, routeFile), json(input.routes));
    const { assets, pagefindVersion } = inspectAssets(next, input.pages.length);
    writeFileSync(
      join(next, integrityFile),
      json({ pagefindVersion, sourceDigest: input.sourceDigest, assets }),
    );
    verifySearchIndex(next, input);
    const installed = lstatSync(folder, { throwIfNoEntry: false });
    if (installed && !installed.isDirectory()) {
      throw new Error("The generated search output must be a directory.");
    }
    // Keep a verified staging copy so a failed installation can restore the old index.
    if (installed) cpSync(folder, previous, { recursive: true });
    try {
      rmSync(folder, { recursive: true, force: true });
      cpSync(next, folder, { recursive: true });
      return verifySearchIndex(folder, input);
    } catch (error) {
      try {
        rmSync(folder, { recursive: true, force: true });
        if (installed) cpSync(previous, folder, { recursive: true });
      } catch (restoreError) {
        keepBackup = Boolean(installed) && existsSync(previous);
        throw new AggregateError(
          [error, restoreError],
          keepBackup
            ? `Cannot restore the search output. Backup: ${previous}`
            : "Cannot clean failed search output.",
          { cause: restoreError },
        );
      }
      throw error;
    }
  } finally {
    if (!keepBackup) rmSync(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      dist: { type: "string", default: "dist" },
      report: { type: "string" },
    },
  });
  const [command] = positionals;
  if (positionals.length !== 1 || !["build", "verify"].includes(command)) {
    throw new Error(
      "Use search-index.mjs build or verify with optional --dist and --report paths.",
    );
  }
  const { routeManifest, linkReport } = inspectSite(
    values.dist,
    readDocumentationVersions(),
    process.env.ABGIN_SITE_ORIGIN,
  );
  if (linkReport.errors.length) throw new Error("Search requires a verified static site.");
  const input = collectSearchPages(values.dist, routeManifest);
  const report =
    command === "build"
      ? await buildSearchIndex(values.dist, input)
      : verifySearchIndex(join(values.dist, "pagefind"), input);
  if (values.report) {
    mkdirSync(dirname(resolve(values.report)), { recursive: true });
    writeFileSync(values.report, JSON.stringify(report, null, 2) + "\n");
  }
  console.log(
    `Verified Pagefind ${report.pagefindVersion} with ${report.indexedPages} indexed routes and ${report.assets.length} static search assets.`,
  );
}
