import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { posix } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { gitObjectId } from "./content-source.mjs";

const require = createRequire(import.meta.url);
const markdownRequire = createRequire(import.meta.resolve("@astrojs/markdown-remark"));
const viteRequire = createRequire(import.meta.resolve("vite"));
const { fromHtml } = await import(
  /* @vite-ignore */ pathToFileURL(markdownRequire.resolve("hast-util-from-html")).href
);
const postcss = viteRequire("postcss");

const root = "examples/documentation/";
const inventoryPath = "examples.json";
const namePattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const pagePattern = /^[a-z][a-z0-9-]*\.html$/;
const sourcePattern =
  /^(?:src\/(?:catalog\/)?[a-z][a-z0-9-]*\.(?:css|js|ts)|assets\/[a-z][a-z0-9-]*\.(?:png|webp|jpg))$/;
const quickSourcePattern =
  /^quick-start\/(?:[a-z][a-z0-9-]*\/)*[a-z][a-z0-9-]*\.(?:css|js|ts|png|webp|jpg)$/;
const packagePattern = /^@abgin\/(?:core|css|glass|styles|ui)(?:\/[a-z0-9][a-z0-9./-]*)?$/;
// Icons are written into the page. A drawing holds shapes only, with no links, pictures or scripts.
const drawingTags = new Set([
  "circle",
  "ellipse",
  "g",
  "line",
  "path",
  "polygon",
  "polyline",
  "rect",
  "title",
]);
// A style attribute may only hand a component one of Abgin's own custom properties, in OKLCH or as a number.
const stylePattern = /^--ab-[a-z0-9-]+:\s*(?:oklch\([\d.%\s/-]+\)|-?[\d.]+(?:[a-z]+|%)?);?$/;
const localExtensions = {
  image: /\.(?:png|webp|jpg)$/,
  module: /\.(?:js|ts|css)$/,
  script: /\.(?:js|ts)$/,
  style: /\.css$/,
};
const interactions = new Set(["static", "native", "enhanced", "optical"]);
const featureImports = new Map([
  ["background", "@abgin/css/background.css"],
  ["prose", "@abgin/css/prose.css"],
  ["clipboard", "@abgin/ui/clipboard"],
]);
const quickPages = ["quick-start/index.html", "quick-start/enhanced.html"];
const quickManifest = "quick-start/package.json";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function fields(value, required, optional = []) {
  return (
    isRecord(value) &&
    required.every((key) => Object.hasOwn(value, key)) &&
    Object.keys(value).every((key) => required.includes(key) || optional.includes(key))
  );
}

function json(bytes, name) {
  try {
    return JSON.parse(bytes.toString("utf8"));
  } catch (cause) {
    throw new Error(`Invalid JSON in ${name}.`, { cause });
  }
}

function visitElements(node, enter) {
  if (node.type === "element") enter(node);
  for (const child of node.children ?? []) visitElements(child, enter);
  if (node.content) visitElements(node.content, enter);
}

function htmlDependencies(source, path) {
  const tree = fromHtml(source, { scriptingEnabled: false });
  const ids = new Set();
  const dependencies = [];
  const links = [];
  const classes = new Set();
  visitElements(tree, ({ tagName, properties, children }) => {
    if (tagName === "svg") {
      visitElements({ children }, (shape) => {
        if (
          !drawingTags.has(shape.tagName) ||
          shape.properties.href ||
          shape.properties.xLinkHref
        ) {
          throw new Error(`Unapproved content in a drawing in ${path}.`);
        }
      });
    }
    if (typeof properties.id === "string" && properties.id) {
      if (ids.has(properties.id)) throw new Error(`Duplicate HTML ID ${properties.id} in ${path}.`);
      ids.add(properties.id);
    }
    for (const name of properties.className ?? []) classes.add(name);
    if (
      ["iframe", "embed", "object", "base", "style", "math"].includes(tagName) ||
      Object.keys(properties).some((key) => /^on/i.test(key)) ||
      (properties.style && !stylePattern.test(properties.style)) ||
      (tagName === "meta" && properties.httpEquiv)
    ) {
      throw new Error(`Unapproved embedded content or executable attribute in ${path}.`);
    }
    if (tagName === "script") {
      const { src, type } = properties;
      if (
        typeof src !== "string" ||
        type !== "module" ||
        !/^\.\.?\//.test(src) ||
        children.some((node) => node.value?.trim())
      ) {
        throw new Error(`Use a declared local module script in ${path}.`);
      }
      dependencies.push({ value: src, kind: "script" });
      return;
    }
    if (tagName === "link") {
      if (
        properties.rel?.length !== 1 ||
        properties.rel[0] !== "stylesheet" ||
        typeof properties.href !== "string"
      ) {
        throw new Error(`Unapproved link resource in ${path}.`);
      }
      dependencies.push({ value: properties.href, kind: "style" });
      return;
    }
    if (tagName === "a" && typeof properties.href === "string") links.push(properties.href);
    if (
      ["srcSet", "poster", "srcDoc", "ping", "action", "formAction", "xLinkHref"].some((key) =>
        Object.hasOwn(properties, key),
      )
    ) {
      throw new Error(`Unapproved resource attribute in ${path}.`);
    }
    if (Object.hasOwn(properties, "src")) {
      if (!["img", "source"].includes(tagName) || typeof properties.src !== "string") {
        throw new Error(`Unapproved resource element in ${path}.`);
      }
      dependencies.push({ value: properties.src, kind: "image" });
    }
  });
  return { ids, dependencies, links, classes };
}

function styleDependencies(source, path) {
  const css = postcss.parse(source, { from: path });
  const dependencies = [];
  css.walkAtRules((rule) => {
    if (rule.name.toLowerCase() !== "import") return;
    const entry = /^(['"])([^'"]+)\1$/.exec(rule.params.trim());
    if (!entry) throw new Error(`Use a quoted stylesheet import in ${path}.`);
    dependencies.push({ value: entry[2], kind: "style" });
  });
  css.walkDecls((rule) => {
    const urls = [...rule.value.matchAll(/\burl\(\s*(?:"([^"]+)"|'([^']+)'|([^'")\s]+))\s*\)/gi)];
    if (
      urls.length !== [...rule.value.matchAll(/\burl\s*\(/gi)].length ||
      /(?:image-set|image)\s*\(/i.test(rule.value) ||
      rule.value.includes("\\")
    ) {
      throw new Error(`Unsupported stylesheet resource syntax in ${path}.`);
    }
    for (const match of urls) {
      dependencies.push({ value: match[1] ?? match[2] ?? match[3], kind: "image" });
    }
  });
  return dependencies;
}

function scriptDependencies(source, path) {
  const script = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  if (script.parseDiagnostics.length) throw new Error(`Invalid module syntax in ${path}.`);
  const dependencies = [];
  function add(specifier) {
    if (!specifier || !ts.isStringLiteral(specifier)) {
      throw new Error(`Use a literal module import in ${path}.`);
    }
    dependencies.push({ value: specifier.text, kind: "module" });
  }
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier)
      add(node.moduleSpecifier);
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)
      add(node.arguments[0]);
    if (
      ts.isImportEqualsDeclaration(node) ||
      (ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        ["require", "eval", "Function"].includes(node.expression.text))
    ) {
      throw new Error(`Use reviewed static or literal dynamic imports in ${path}.`);
    }
    ts.forEachChild(node, visit);
  }
  visit(script);
  return dependencies;
}

function resolveLocal(path, dependency) {
  if (!/^\.\.?\//.test(dependency) || !/^[a-z0-9./-]+$/.test(dependency)) {
    throw new Error(`Invalid local dependency ${dependency} in ${path}.`);
  }
  const resolved = posix.normalize(posix.join(posix.dirname(path), dependency));
  if (resolved.startsWith("../") || resolved === "..") {
    throw new Error(`Dependency escapes the example root in ${path}: ${dependency}.`);
  }
  return resolved;
}

function verifyPackageImport(value, kind, path, resolvePackage) {
  if (
    !packagePattern.test(value) ||
    value.split("/").some((part) => part === "." || part === ".." || !part) ||
    (kind === "style" && !value.endsWith(".css")) ||
    !["module", "style"].includes(kind)
  ) {
    throw new Error(`Unapproved package import ${value} in ${path}.`);
  }
  try {
    return resolvePackage(value);
  } catch (cause) {
    throw new Error(`The accepted package does not export ${value} in ${path}.`, { cause });
  }
}

function inspectExampleGraph(entries, allows, getFile, resolvePackage) {
  const visited = new Set();
  const imports = new Set();
  const documents = new Map();
  function walk(path) {
    if (visited.has(path)) return;
    visited.add(path);
    // Image files remain opaque to the source validator.
    const bytes = getFile(path);
    if (localExtensions.image.test(path)) return;
    const source = bytes.toString("utf8");
    let dependencies = [];
    if (path.endsWith(".html")) {
      const doc = htmlDependencies(source, path);
      documents.set(path, doc);
      dependencies = doc.dependencies;
    } else if (path.endsWith(".css")) dependencies = styleDependencies(source, path);
    else if (/\.[jt]s$/.test(path)) dependencies = scriptDependencies(source, path);
    for (const { value, kind } of dependencies) {
      if (value.startsWith("@")) {
        verifyPackageImport(value, kind, path, resolvePackage);
        imports.add(value);
        continue;
      }
      const target = resolveLocal(path, value);
      if (!allows(target) || !localExtensions[kind].test(target)) {
        throw new Error(`Undeclared or inappropriate example dependency ${target} in ${path}.`);
      }
      walk(target);
    }
  }
  for (const entry of entries) walk(entry);
  return { imports, documents, visited };
}

function checkLinks(documents) {
  for (const [path, { links }] of documents) {
    for (const href of links) {
      if (/^(?:https:\/\/|mailto:)/i.test(href)) {
        const url = new URL(href);
        if (url.username || url.password)
          throw new Error(`Credentials in example link in ${path}.`);
        continue;
      }
      const [, destination, fragment] = /^([^#?]*)(?:\?[^#]*)?(?:#(.*))?$/.exec(href);
      const target = destination ? resolveLocal(path, destination) : path;
      const document = documents.get(target);
      if (!document || (fragment && !document.ids.has(fragment))) {
        throw new Error(`Unknown example link destination ${href} in ${path}.`);
      }
    }
  }
}

function verifySpecimens({
  example,
  page,
  imports,
  bytes,
  catalog,
  classes,
  coverage,
  features,
  resolvePackage,
}) {
  const allowedClasses = new Set(classes);
  for (const path of example.sources) {
    if (path.endsWith(".css")) {
      postcss.parse(bytes(path).toString("utf8")).walkRules((rule) => {
        for (const match of rule.selector.matchAll(/\.([a-z][a-z0-9-]*)\b/g))
          allowedClasses.add(match[1]);
      });
    }
  }
  for (const capability of ["background", "prose"]) {
    const entry = featureImports.get(capability);
    if (!imports.has(entry)) continue;
    for (const match of readFileSync(resolvePackage(entry), "utf8").matchAll(
      /\.([a-z][a-z0-9-]*)\b/g,
    )) {
      allowedClasses.add(match[1]);
    }
  }
  for (const name of page.classes) {
    if (!allowedClasses.has(name))
      throw new Error(`Unknown example class ${name} in ${example.id}.`);
  }
  for (const [id, specimen] of Object.entries(example.components)) {
    const component = catalog.get(id);
    if (!component) throw new Error(`Unknown example component ${id} in ${example.id}.`);
    if (
      !fields(specimen, ["anchor", "interaction"]) ||
      !interactions.has(specimen.interaction) ||
      typeof specimen.anchor !== "string" ||
      !namePattern.test(specimen.anchor)
    ) {
      throw new Error(`Invalid interaction for ${id} in ${example.id}.`);
    }
    const renderedByBehavior = specimen.interaction === "enhanced" && imports.has(component.module);
    if (
      !page.ids.has(specimen.anchor) ||
      (!page.classes.has(component.base) && !renderedByBehavior)
    ) {
      throw new Error(`Missing component anchor or specimen for ${id} in ${example.id}.`);
    }
    const bundled = imports.has("@abgin/css/abgin.css") || imports.has("@abgin/css/standard.css");
    if (!imports.has(`@abgin/css/${component.css}`) && (component.optional || !bundled)) {
      throw new Error(`Missing approved stylesheet for ${id} in ${example.id}.`);
    }
    if (
      component.module &&
      (component.javascript === "required" || specimen.interaction === "enhanced") &&
      !imports.has(component.module)
    ) {
      throw new Error(`Missing public behavior ${component.module} in ${example.id}.`);
    }
    if (
      specimen.interaction === "optical" &&
      !["@abgin/glass/loader", "@abgin/glass/webgl", "@abgin/css/surfaces.json"].every((entry) =>
        imports.has(entry),
      )
    ) {
      throw new Error(`Missing public optical setup in ${example.id}.`);
    }
    coverage.add(id);
  }
  for (const [id, anchor] of Object.entries(example.features ?? {})) {
    if (
      !featureImports.has(id) ||
      typeof anchor !== "string" ||
      !namePattern.test(anchor) ||
      !page.ids.has(anchor) ||
      !imports.has(featureImports.get(id))
    ) {
      throw new Error(`Unknown feature or missing feature anchor for ${id} in ${example.id}.`);
    }
    features.add(id);
  }
}

export function validateExamples(
  { read, find },
  {
    resolvePackage = require.resolve,
    components = require("@abgin/css/components.json"),
    classIndex = require("@abgin/css/classes.json"),
    frameworkVersion,
    requireFeatureExamples = true,
    requireQuickStart = true,
    publicPackages = false,
  } = {},
) {
  const files = new Map();
  const buffers = new Map();
  function bytes(path) {
    if (buffers.has(path)) return buffers.get(path);
    const fullPath = root + path;
    const object = find(fullPath);
    if (object?.kind !== "blob" || object.mode !== "100644") {
      throw new Error(`Expected an approved regular Git blob for ${fullPath}.`);
    }
    const contents = read(fullPath);
    if (!Buffer.isBuffer(contents) || gitObjectId("blob", contents) !== object.gitObject) {
      throw new Error(`Pinned example bytes differ for ${fullPath}.`);
    }
    buffers.set(path, contents);
    files.set(fullPath, {
      path: fullPath,
      gitObject: object.gitObject,
      sha256: createHash("sha256").update(contents).digest("hex"),
      bytes: contents.length,
    });
    return contents;
  }

  const inventory = json(bytes(inventoryPath), inventoryPath);
  if (
    !fields(inventory, ["version", "examples"]) ||
    inventory.version !== 1 ||
    !Array.isArray(inventory.examples) ||
    !inventory.examples.length
  ) {
    throw new Error("Expected version 1 of the approved example inventory.");
  }
  const catalog = new Map(components.components.map((entry) => [entry.name, entry]));
  const classes = [
    ...classIndex.utilities,
    ...Object.values(classIndex.components).flatMap((entry) => entry.classes),
  ];
  const coverage = new Set();
  const features = new Set();
  const ids = new Set();
  const documents = new Map();
  const examples = inventory.examples.map((example) => {
    if (
      !fields(example, ["id", "page", "sources", "components"], ["features"]) ||
      typeof example.id !== "string" ||
      !namePattern.test(example.id) ||
      typeof example.page !== "string" ||
      !pagePattern.test(example.page) ||
      example.page === "index.html" ||
      !Array.isArray(example.sources) ||
      !example.sources.every((path) => typeof path === "string" && sourcePattern.test(path)) ||
      !isRecord(example.components) ||
      (Object.hasOwn(example, "features") && !isRecord(example.features))
    ) {
      throw new Error("Invalid example inventory record or source path.");
    }
    if (ids.has(example.id) || documents.has(example.page)) {
      throw new Error(`Duplicate example ID or page in ${example.id}.`);
    }
    ids.add(example.id);
    const allowed = new Set([example.page, ...example.sources]);
    if (allowed.size !== 1 + example.sources.length)
      throw new Error(`Duplicate source in ${example.id}.`);
    const {
      imports,
      documents: page,
      visited,
    } = inspectExampleGraph([example.page], (path) => allowed.has(path), bytes, resolvePackage);
    const unused = [...allowed].filter((path) => !visited.has(path));
    if (unused.length) throw new Error(`Unused canonical example sources: ${unused.join(", ")}.`);
    verifySpecimens({
      example,
      page: page.get(example.page),
      imports,
      bytes,
      catalog,
      classes,
      coverage,
      features,
      resolvePackage,
    });
    documents.set(example.page, page.get(example.page));
    return { ...example, imports: [...imports].sort() };
  });
  const missing = [...catalog.keys()].filter((id) => !coverage.has(id));
  if (missing.length) throw new Error(`Missing example coverage: ${missing.join(", ")}.`);
  if (requireFeatureExamples && features.size !== featureImports.size)
    throw new Error("Missing required optional feature examples.");

  const indexSources = new Set(examples.flatMap(({ sources }) => sources));
  const index = inspectExampleGraph(
    ["index.html"],
    (path) => indexSources.has(path),
    bytes,
    resolvePackage,
  );
  documents.set("index.html", index.documents.get("index.html"));
  checkLinks(documents);
  const hasQuickStart = [...quickPages, quickManifest].some((path) => find(root + path));
  const quickStart =
    requireQuickStart || hasQuickStart
      ? validateQuickStart(bytes, resolvePackage, frameworkVersion, publicPackages)
      : { pages: [], sources: [], imports: [] };

  return {
    version: 1,
    componentCount: coverage.size,
    examples,
    files: [...files.keys()].sort().map((path) => files.get(path)),
    quickStart,
  };
}

function validateQuickStart(bytes, resolvePackage, frameworkVersion, publicPackages) {
  const quick = inspectExampleGraph(
    quickPages,
    (path) => quickSourcePattern.test(path),
    bytes,
    resolvePackage,
  );
  checkLinks(quick.documents);
  const manifest = json(bytes(quickManifest), quickManifest);
  if (
    !fields(manifest, ["name", "private", "type", "scripts", "dependencies", "devDependencies"]) ||
    manifest.private !== true ||
    manifest.type !== "module" ||
    !fields(manifest.scripts, ["dev", "build"]) ||
    !/^vite --host 127\.0\.0\.1 --port \d+ --strictPort$/.test(manifest.scripts.dev) ||
    manifest.scripts.build !== "vite build" ||
    !fields(manifest.dependencies, ["@abgin/css"]) ||
    !isQuickStartDependency(
      manifest.dependencies["@abgin/css"],
      frameworkVersion,
      publicPackages,
    ) ||
    !fields(manifest.devDependencies, ["vite"]) ||
    !/^\d+\.\d+\.\d+$/.test(manifest.devDependencies.vite)
  ) {
    throw new Error("Invalid private Quick Start package manifest.");
  }

  return {
    pages: quickPages,
    sources: [
      ...quickPages,
      ...[...quick.visited].filter((path) => !quickPages.includes(path)).sort(),
      quickManifest,
    ],
    imports: [...quick.imports].sort(),
  };
}

function isQuickStartDependency(specifier, frameworkVersion, publicPackages) {
  if (!frameworkVersion)
    return /^file:\.\/package-candidates\/abgin-css-\d+\.\d+\.\d+\.tgz$/.test(specifier);
  return (
    specifier === `file:./package-candidates/abgin-css-${frameworkVersion}.tgz` ||
    (publicPackages && specifier === frameworkVersion)
  );
}
