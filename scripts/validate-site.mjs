import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import {
  canonicalPreviewPresentation,
  isPackageImplementation,
  pinnedCoreUrl,
  sourceLinkRepository,
} from "./content-links.mjs";
import { mapDocumentationRoute } from "./documentation-routes.mjs";
import { readDocumentationVersions } from "./documentation-versions.mjs";

// Use the HTML parser already installed with Astro's pinned Markdown processor.
const markdownRequire = createRequire(import.meta.resolve("@astrojs/markdown-remark"));
const { fromHtml } = await import(
  pathToFileURL(markdownRequire.resolve("hast-util-from-html")).href
);

const validatorOrigin = "https://abgin-docs.invalid";
const indexFile = new URL("../src/lib/documentation-indexes.json", import.meta.url);

function elementsIn(node, callback, ancestors = []) {
  if (node.type === "element") callback(node, ancestors);
  for (const child of node.children ?? []) {
    elementsIn(child, callback, node.type === "element" ? [...ancestors, node] : ancestors);
  }
}

function textIn(node) {
  return node?.type === "text" ? node.value : (node?.children ?? []).map(textIn).join("");
}

function builtRoute(dist, file) {
  const name = relative(dist, file).split("\\").join("/");
  if (name === "index.html") return "/";
  return name.endsWith("/index.html") ? "/" + name.slice(0, -"index.html".length) : "/" + name;
}

function readPage(bytes, route, file, document) {
  const ids = new Set();
  const duplicates = new Set();
  const anchors = [];
  const headings = [];
  const sources = [];
  const entries = [];
  const previews = [];
  const assets = [];
  let title = "";
  let description = "";
  let breadcrumbCount = 0;
  let mainCount = 0;
  elementsIn(fromHtml(bytes.toString("utf8")), (el, ancestors) => {
    const { id, href, name, content, dataDocument, ariaLabel, rel } = el.properties;
    if (typeof id === "string" && id) {
      if (ids.has(id)) duplicates.add(id);
      ids.add(id);
    }
    if (el.tagName === "title") title = textIn(el).trim();
    if (el.tagName === "meta" && name === "description") description = content ?? "";
    if (el.tagName === "main") mainCount++;
    if (el.tagName === "nav" && el.properties.className?.includes("breadcrumbs")) breadcrumbCount++;
    if (/^h[1-6]$/.test(el.tagName) && ancestors.some(({ tagName }) => tagName === "main")) {
      headings.push({ depth: Number(el.tagName[1]), id: id ?? null, text: textIn(el).trim() });
    }
    if (el.tagName === "article" && typeof dataDocument === "string") entries.push(dataDocument);
    if (el.tagName === "iframe" && typeof el.properties.dataCanonicalPreview === "string") {
      previews.push({ location: el.properties.dataCanonicalPreview, title: el.properties.title });
    }
    if (route.startsWith("/examples/")) {
      if (["img", "script"].includes(el.tagName) && typeof el.properties.src === "string") {
        assets.push(el.properties.src);
      }
      if (
        el.tagName === "link" &&
        Array.isArray(rel) &&
        rel.some((value) => ["stylesheet", "modulepreload"].includes(value))
      ) {
        if (typeof href === "string") assets.push(href);
      }
    }
    if (el.tagName !== "a" || typeof href !== "string") return;
    if (ancestors.some(({ tagName }) => tagName === "code" || tagName === "pre")) return;
    if (ancestors.some(({ properties }) => properties.className?.includes("source-note")))
      sources.push(href);
    anchors.push({
      href,
      label: textIn(el).trim(),
      navigation:
        ancestors.findLast(({ tagName }) => tagName === "nav")?.properties.ariaLabel ?? null,
      relations: Array.isArray(rel) ? rel : [],
      accessibleName: typeof ariaLabel === "string" ? ariaLabel : undefined,
    });
  });
  return {
    route,
    file,
    title,
    description,
    mainCount,
    breadcrumbCount,
    bytes: bytes.length,
    ids,
    duplicates: [...duplicates],
    entries,
    sources,
    previews,
    assets,
    anchors,
    headings,
    document,
  };
}

function resolveBuiltTarget(href, route, origin) {
  try {
    const url = new URL(href, new URL(route, origin));
    if (!["http:", "https:", "mailto:"].includes(url.protocol))
      return { error: "Unsupported link protocol" };
    if (url.username || url.password) return { error: "Credentials in a link" };
    if (url.origin !== origin) return { external: url.href };
    return {
      route: decodeURIComponent(url.pathname).replace(/\/index\.html$/, "/"),
      fragment: decodeURIComponent(url.hash.slice(1)),
    };
  } catch {
    return { error: "Invalid or undecodable URL" };
  }
}

function readingSequence(documents, indexes, namespace) {
  const precedingIndexes = new Map(
    indexes
      .filter(({ route }) => route !== namespace)
      .map(({ category, route }) => [category, route]),
  );
  return [...documents]
    .sort((a, b) => a.order - b.order)
    .filter(({ kind }) => kind !== "changelog")
    .flatMap(({ category, route }) => {
      const index = precedingIndexes.get(category);
      precedingIndexes.delete(category);
      return index ? [index, route] : [route];
    });
}

export function inspectSite(
  dist,
  registered,
  origin = validatorOrigin,
  indexes = JSON.parse(readFileSync(indexFile, "utf8")),
) {
  const folder = resolve(dist);
  const contexts = registered.contexts ?? [
    { docsNamespace: "/docs/", exampleNamespace: "/examples/", ...registered },
  ];
  const primary = registered.default ?? contexts[0];
  const pin = primary.lock.documentationRevision;
  const documents = contexts.flatMap((context) => context.documents);
  const documentsByRoute = new Map(documents.map((record) => [record.route, record]));
  const docsOwners = new Map();
  const exampleOwners = new Map();
  const sequences = new Map();
  for (const context of contexts) {
    const mappedIndexes = indexes.map((index) => ({
      ...index,
      route: mapDocumentationRoute(index.route, context.docsNamespace),
    }));
    for (const { route } of [...mappedIndexes, ...context.documents])
      docsOwners.set(route, context);
    for (const route of context.examplePages?.values() ?? []) exampleOwners.set(route, context);
    sequences.set(
      context,
      readingSequence(context.documents, mappedIndexes, context.docsNamespace),
    );
  }
  const pages = new Map();
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
    const file = join(entry.parentPath, entry.name);
    const route = builtRoute(folder, file);
    pages.set(
      route,
      readPage(
        readFileSync(file),
        route,
        relative(folder, file).split("\\").join("/"),
        documentsByRoute.get(route),
      ),
    );
  }
  const errors = [];
  const recordError = (route, message, href) =>
    errors.push({ route, message, ...(href ? { href } : {}) });
  const expected = new Set(docsOwners.keys());
  for (const route of expected)
    if (!pages.has(route)) recordError(route, "Expected static route is missing");
  const expectedExamplePages = new Set(exampleOwners.keys());
  for (const route of expectedExamplePages) {
    if (!pages.has(route)) recordError(route, "Expected example preview is missing");
  }

  const titles = new Map();
  const descriptions = new Map();
  const renderedEntries = new Map();
  const useTitle = (values, value, route, version, type) => {
    const key = `${version.id ?? "default"}\0${value}`;
    if (!value) recordError(route, `Missing ${type}`);
    else if (values.has(key))
      recordError(route, `Duplicate ${type} also used by ${values.get(key)}`);
    else values.set(key, route);
  };

  let internal = 0;
  let fragments = 0;
  let external = 0;
  let pinned = 0;
  const externalDestinations = new Set();
  const localDestinations = new Set();
  for (const page of pages.values()) {
    const {
      route,
      document,
      entries,
      sources,
      headings,
      ids,
      duplicates,
      anchors,
      previews,
      assets,
    } = page;
    const owner = docsOwners.get(route) ?? exampleOwners.get(route);
    const context = owner ?? primary;
    const { lock, examples, exampleNamespace, docsNamespace } = context;
    const repositories = (route === "/changelog/" ? contexts : [context]).map(({ lock }) =>
      sourceLinkRepository(lock),
    );
    const sequence = sequences.get(context);
    if (route.startsWith("/docs/") && !expected.has(route))
      recordError(route, "Unexpected documentation page");
    if (route.startsWith("/examples/") && !expectedExamplePages.has(route)) {
      recordError(route, "Unexpected example document");
    }
    for (const href of assets) {
      const target = resolveBuiltTarget(href, route, origin);
      if (
        !target.route?.startsWith(exampleNamespace + "assets/") ||
        !existsSync(join(folder, target.route))
      ) {
        recordError(route, "Example asset is unavailable or outside the verified output", href);
      }
    }
    for (const preview of previews) {
      const target = resolveBuiltTarget(preview.location, route, origin);
      if (
        !preview.title ||
        exampleOwners.get(target.route) !== context ||
        (target.fragment && !pages.get(target.route)?.ids.has(target.fragment))
      ) {
        recordError(
          route,
          "Expected a named example frame with a verified destination and anchor",
          preview.location,
        );
      }
    }
    if (expected.has(route)) {
      useTitle(titles, page.title, route, context, "page title");
      if (route !== docsNamespace && page.breadcrumbCount !== 1)
        recordError(route, "Expected one breadcrumb");
      useTitle(descriptions, page.description, route, context, "page description");
      if (page.mainCount !== 1 || headings.filter(({ depth }) => depth === 1).length !== 1) {
        recordError(route, "Expected one main landmark and one main level-one heading");
      }
    }
    const position = sequence.indexOf(route);
    const reading = [
      { relation: "prev", target: position > 0 ? sequence[position - 1] : undefined },
      { relation: "next", target: position >= 0 ? sequence[position + 1] : undefined },
    ];
    for (const { relation, target } of reading) {
      const candidates = anchors.filter(({ relations }) => relations.includes(relation));
      if (
        (target && (candidates.length !== 1 || candidates[0].href !== target)) ||
        (!target && candidates.length > 0)
      ) {
        recordError(
          route,
          `Expected ${relation} destination ${target ?? "(none)"}`,
          candidates[0]?.href,
        );
      }
    }
    for (const id of duplicates) recordError(route, `Duplicate element ID ${id}`);
    for (const entry of entries) {
      const key = `${context.id ?? "default"}/${entry}`;
      const occurrences = renderedEntries.get(key) ?? [];
      occurrences.push(route);
      renderedEntries.set(key, occurrences);
    }
    if (document) {
      if (entries.length !== 1 || entries[0] !== document.id)
        recordError(route, `Expected article for ${document.id}`);
      const source = pinnedCoreUrl(lock, document.sourcePath);
      if (sources.length !== 1 || sources[0] !== source)
        recordError(route, "Expected the exact pinned Core source link", source);
      for (const heading of headings.filter(({ depth }) => depth > 1)) {
        if (!heading.id || !ids.has(heading.id))
          recordError(route, `Heading has no anchor: ${heading.text}`);
      }
      if (examples && document.componentId) {
        const associations = examples.examples.flatMap(({ page, components }) => {
          const entry = components[document.componentId];
          return entry
            ? [canonicalPreviewPresentation(page, entry.anchor, exampleNamespace).url]
            : [];
        });
        if (
          associations.length === 0 ||
          !associations.every((location) =>
            previews.some((preview) => preview.location === location),
          )
        ) {
          recordError(route, `Missing verified preview association for ${document.componentId}`);
        }
      }
    }
    for (const { href, relations, navigation } of anchors) {
      const target = resolveBuiltTarget(href, route, origin);
      if (target.error) recordError(route, target.error, href);
      else if (target.external) {
        const source = new URL(target.external);
        const repository = repositories.find(
          (item) =>
            source.href.startsWith(item + "/blob/") || source.href.startsWith(item + "/tree/"),
        );
        if (repository) {
          const [view, version, ...segments] = source.pathname
            .slice(new URL(repository).pathname.length + 1)
            .split("/");
          let path;
          try {
            path = segments.length ? segments.map(decodeURIComponent).join("/") : ".";
          } catch {
            recordError(route, "Invalid pinned Core source path", href);
          }
          const candidates = route === "/changelog/" ? contexts : [context];
          const validSource = candidates.some(
            (candidate) =>
              sourceLinkRepository(candidate.lock) === repository &&
              (isPackageImplementation(path ?? "") && candidate.findPackage
                ? candidate.lock.commitSha === version && candidate.findPackage(path)?.kind === view
                : candidate.lock.documentationRevision === version &&
                  candidate.find(path)?.kind === view),
          );
          if (path && !validSource) {
            recordError(route, "Core link does not match the pinned object", href);
          }
          pinned++;
        } else {
          external++;
          externalDestinations.add(target.external);
        }
      } else {
        internal++;
        localDestinations.add(target.route + (target.fragment ? "#" + target.fragment : ""));
        const destination = pages.get(target.route);
        if (!destination) recordError(route, "Internal route does not exist", href);
        const destinationOwner = docsOwners.get(target.route) ?? exampleOwners.get(target.route);
        if (
          owner &&
          destinationOwner &&
          owner !== destinationOwner &&
          route !== "/changelog/" &&
          target.route !== "/changelog/" &&
          navigation !== "Documentation versions"
        ) {
          recordError(route, "Link crosses documentation version contexts", href);
        }
        if (target.fragment) {
          fragments++;
          if (destination && !destination.ids.has(target.fragment))
            recordError(route, "Internal anchor does not exist", href);
        }
        if (relations.some((rel) => rel === "prev" || rel === "next") && target.route === route) {
          recordError(route, "Reading navigation links to itself", href);
        }
      }
    }
  }

  for (const { id, route } of documents) {
    if (renderedEntries.get(`${docsOwners.get(route).id ?? "default"}/${id}`)?.length !== 1)
      recordError(route, `Article ${id} must be rendered exactly once`);
  }

  const routes = [...pages.values()]
    .sort((a, b) => a.route.localeCompare(b.route))
    .map((page) => ({
      route: page.route,
      file: page.file,
      title: page.title,
      description: page.description,
      bytes: page.bytes,
      versionId: (docsOwners.get(page.route) ?? exampleOwners.get(page.route))?.id,
      kind: page.document?.kind ?? (expected.has(page.route) ? "generated-index" : "website"),
      ...(page.document
        ? {
            id: page.document.id,
            sourcePath: page.document.sourcePath,
            sourceRevision: page.document.sourceRevision,
            frameworkVersion: page.document.frameworkVersion,
            releaseStatus: page.document.releaseStatus,
            category: page.document.category,
            group: page.document.group,
            componentId: page.document.componentId,
          }
        : {}),
      breadcrumbs: page.breadcrumbCount,
      headings: page.headings,
      reading: page.anchors.filter(
        ({ relations }) => relations.includes("prev") || relations.includes("next"),
      ),
    }));
  return {
    routeManifest: {
      revision: pin,
      versions: contexts.map(({ id, docsNamespace, exampleNamespace }) => ({
        id,
        docsNamespace,
        exampleNamespace,
      })),
      staticPages: routes.length,
      documentationRoutes: expected.size,
      routes,
    },
    linkReport: {
      revision: pin,
      pagesScanned: pages.size,
      internalLinks: internal,
      internalFragmentLinks: fragments,
      pinnedCoreLinks: pinned,
      externalLinks: external,
      externalNetworkChecks: false,
      internalDestinations: [...localDestinations].sort(),
      externalDestinations: [...externalDestinations].sort(),
      errors,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values } = parseArgs({
    options: {
      dist: { type: "string", default: "dist" },
      report: { type: "string" },
    },
  });
  const { routeManifest, linkReport } = inspectSite(
    values.dist,
    readDocumentationVersions(),
    process.env.ABGIN_SITE_ORIGIN,
  );
  if (values.report) {
    mkdirSync(values.report, { recursive: true });
    const serialize = (record) => JSON.stringify(record, null, 2) + "\n";
    writeFileSync(join(values.report, "route-manifest.json"), serialize(routeManifest));
    writeFileSync(join(values.report, "link-validation-report.json"), serialize(linkReport));
  }
  if (linkReport.errors.length) {
    for (const { route, message, href } of linkReport.errors)
      console.error(`${route} ${message}${href ? " (" + href + ")" : ""}`);
    process.exitCode = 1;
  } else {
    console.log(
      `Verified ${routeManifest.documentationRoutes} documentation routes, ${linkReport.internalLinks} internal links and ${linkReport.internalFragmentLinks} fragment links across ${routeManifest.staticPages} static pages.`,
    );
  }
}
