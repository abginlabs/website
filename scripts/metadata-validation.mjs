import { deepStrictEqual } from "node:assert";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { readDocumentationVersions } from "./documentation-versions.mjs";
import {
  createReferenceMetadata,
  framework,
  getApiReference,
  packedMetadata,
  publicApi,
  readPackageManifest,
  readPublicFile,
} from "./reference-metadata.mjs";

const snapshotRoot = new URL("../content-snapshot/", import.meta.url);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export function readGuideClasses(markdown) {
  const prose = markdown.replace(/^```[\s\S]*?^```[ \t]*$/gm, "");
  const classes = new Set();
  // A guide can name its classes in more than one table. The first column of each one is headed "Class".
  for (const [table] of prose.matchAll(/^\|[ \t]*Class(?:es)?[ \t]*\|.*(?:\r?\n\|.*)+/gim)) {
    for (const [, cell] of table.matchAll(/^\|[ \t]*([^|\n]+)\|/gm)) {
      for (const [, name] of cell.matchAll(/\x60([a-z0-9-]+)\x60/g)) classes.add(name);
    }
  }
  return [...classes].sort();
}

export function validateGuideClasses(markdown, componentId, shippedClasses) {
  const documented = readGuideClasses(markdown);
  const shipped = new Set(shippedClasses);
  assert(documented.length, "A Classes table is missing from the " + componentId + " guide.");
  const unsupported = documented.filter((name) => !shipped.has(name));
  if (unsupported.length) {
    throw new Error(
      "The " +
        componentId +
        " guide lists classes absent from the candidate: " +
        unsupported.join(", "),
    );
  }
  const undocumented = shippedClasses.filter((name) => !documented.includes(name));
  // A table with a class too few is a gap to fill in Abgin. It must not keep a released version from this site.
  if (undocumented.length) {
    console.warn(
      "The " + componentId + " Classes table omits shipped classes: " + undocumented.join(", "),
    );
  }
  return documented;
}

function readSnapshot(file) {
  return readFileSync(new URL(file, snapshotRoot), "utf8");
}

function validatePackageDeclarations({ publicApi, framework, readPackageManifest }) {
  deepStrictEqual(
    publicApi.packages.map(({ name }) => name).sort(),
    Object.keys(framework.packages).sort(),
    "Public API package names must match the candidate",
  );
  const declarations = [];
  for (const { name, exports, declarations: reviewed } of publicApi.packages) {
    const { manifest, directory } = readPackageManifest(name);
    assert(manifest.name === name, "The installed manifest name differs from " + name + ".");
    assert(
      manifest.version === framework.packages[name].version,
      "The installed " + name + " version differs from the candidate.",
    );
    deepStrictEqual(manifest.exports, exports, name + " exports differ from the pinned public API");
    const typedEntries = Object.keys(exports).filter((entry) => exports[entry]?.types);
    deepStrictEqual(
      typedEntries.sort(),
      Object.keys(reviewed).sort(),
      name + " typed entry points differ from the pinned inventory",
    );
    for (const [entry, symbols] of Object.entries(reviewed)) {
      declarations.push({ name, entry, symbols, path: join(directory, exports[entry].types) });
    }
  }

  const program = ts.createProgram(
    declarations.map(({ path }) => path),
    {
      module: ts.ModuleKind.NodeNext,
      noEmit: true,
      skipLibCheck: true,
      types: [],
    },
  );
  const checker = program.getTypeChecker();
  for (const { name, entry, path, symbols } of declarations) {
    const file = program.getSourceFile(path);
    const module = file && checker.getSymbolAtLocation(file);
    assert(module, "Unable to inspect the installed declaration for " + name + " " + entry + ".");
    const exported = checker
      .getExportsOfModule(module)
      .map((symbol) => symbol.getName())
      .sort();
    deepStrictEqual(
      exported,
      symbols,
      name + " " + entry + " declarations differ from the pinned public API",
    );
  }
  return declarations.length;
}

function validateStylesheets(components, optionalSheets, { publicApi, readPublicFile }) {
  const stylesheetContents = [
    readPublicFile("@abgin/css/standard.css"),
    readPublicFile("@abgin/styles/glass.css"),
    ...components.map(({ css }) => readPublicFile("@abgin/css/" + css)),
    ...Object.entries(optionalSheets).map(([name, classes]) => {
      const stylesheet = readPublicFile("@abgin/css/" + name);
      const family = name.slice(0, -".css".length);
      const listed = new Set(
        [...stylesheet.matchAll(/\.([a-z][a-z0-9-]+)(?![a-z0-9-])/g)]
          .map(([, candidate]) => candidate)
          .filter((name) => name === family || name.startsWith(family + "-")),
      );
      deepStrictEqual(
        [...listed].sort(),
        [...classes].sort(),
        name + " classes differ from the pinned public API",
      );
      return stylesheet;
    }),
  ];

  const customProperties = new Set(
    stylesheetContents.flatMap((source) =>
      (source.match(/--ab-[\w-]+/g) ?? []).filter((name) => !name.startsWith("--ab-private-")),
    ),
  );
  deepStrictEqual(
    [...customProperties].sort(),
    publicApi.customProperties,
    "The packed CSS properties differ from the pinned public API",
  );
}

export function verifyReferenceMetadata(
  registry = JSON.parse(readSnapshot("registry.json")),
  context,
) {
  const exposed = context
    ? createReferenceMetadata(context)
    : { readPublicFile, readPackageManifest, getApiReference };
  const inventories = {
    ...exposed,
    framework: context?.lock ?? framework,
    publicApi: context?.publicApi ?? publicApi,
  };
  const {
    publicApi: api,
    readPublicFile: readFromVersion,
    getApiReference: getVersionApi,
  } = inventories;
  const { components, classes, surfaces, styles } = context?.metadata ?? packedMetadata;
  assert(api.schema === "abgin-public-api/1", "Unexpected public API inventory schema.");
  assert(
    components.version === 1 && classes.version === 2 && surfaces.version === 1,
    "Unexpected packed CSS manifest version.",
  );
  const names = components.components.map(({ name }) => name).sort();
  const guides = registry.documents.filter(({ kind }) => kind === "component");
  deepStrictEqual(
    names,
    guides.map(({ componentId }) => componentId).sort(),
    "The component guides must cover each packed component once",
  );
  deepStrictEqual(
    names,
    Object.keys(classes.components).sort(),
    "The packed component and class inventories disagree",
  );
  deepStrictEqual(
    names,
    Object.keys(api.classes).sort(),
    "The pinned class inventory omits a packed component",
  );
  deepStrictEqual(
    classes.utilities,
    api.utilities,
    "Packed utility classes differ from the pinned public API",
  );

  const guideById = new Map(guides.map((entry) => [entry.componentId, entry]));
  const componentSurfaces = [];
  let documentedClasses = 0;
  let optionalComponents = 0;
  for (const component of components.components) {
    const { name, base, optional, module, javascript, requires } = component;
    const guide = guideById.get(name);
    const classEntry = classes.components[name];
    assert(
      /^[a-z][a-z0-9-]+$/.test(guide.id),
      "Invalid component snapshot identifier " + guide.id + ".",
    );
    assert(
      classEntry.classes.includes(base),
      "The " + name + " base class is missing from the class manifest.",
    );
    assert(
      (optional === true) === guide.optional,
      "Guide optional status differs from the packed component " + name + ".",
    );
    if (optional) optionalComponents += 1;
    deepStrictEqual(
      classEntry.classes,
      api.classes[name],
      "Packed classes differ from the pinned public API for " + name,
    );
    deepStrictEqual(
      classEntry.requires ?? [],
      requires,
      "Packed component and class dependencies disagree for " + name,
    );
    assert(
      requires.every((requirement) => names.includes(requirement)),
      "Unknown dependency in the " + name + " metadata.",
    );
    for (const surface of component.surfaces) {
      assert(
        classEntry.classes.includes(surface.selector.slice(1)),
        "Unrecognized surface selector " + surface.selector + " for " + name + ".",
      );
      componentSurfaces.push(surface);
    }
    for (const { patches } of Object.values(styles.designs)) {
      if (patches[name]) readFromVersion(patches[name]);
    }
    assert(
      (javascript === "none") === !module,
      "JavaScript requirement and entry point disagree for " + name + ".",
    );
    if (module) readFromVersion(module);
    const file = context
      ? context.articleSources.get(guide.sourcePath).toString("utf8")
      : readSnapshot(guide.id + ".md");
    documentedClasses += validateGuideClasses(file, name, classEntry.classes).length;
  }
  const sortedSurfaces = (values) =>
    [...values].sort((a, b) => a.selector.localeCompare(b.selector, "en"));
  deepStrictEqual(
    sortedSurfaces(componentSurfaces),
    sortedSurfaces(surfaces.surfaces),
    "Packed surfaces differ from the component roles",
  );

  validateStylesheets(components.components, api.optionalStylesheets, inventories);
  const declarationEntries = validatePackageDeclarations(inventories);
  const apiReference = getVersionApi();
  return {
    componentGuides: guides.length,
    bundledComponents: guides.length - optionalComponents,
    optionalComponents,
    documentedClasses,
    surfaces: surfaces.surfaces.length,
    customProperties: api.customProperties.length,
    packages: api.packages.length,
    declarationEntries,
    displayedSignatures: apiReference.signatures.length,
    configurationAttributes: api.attributes.length,
    optionalStylesheets: apiReference.optionalStylesheets.length,
    events: api.events.length,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [command = "verify", ...options] = process.argv.slice(2);
  if (command !== "verify" || options.length)
    throw new Error("Run node scripts/metadata-validation.mjs verify.");
  const { contexts } = readDocumentationVersions();
  const reports = contexts.map((context) => ({
    context: context.id,
    ...verifyReferenceMetadata(context.registry, context),
  }));
  console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2));
}
