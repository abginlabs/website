import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import ts from "typescript";
import classes from "@abgin/css/classes.json" with { type: "json" };
import components from "@abgin/css/components.json" with { type: "json" };
import surfaces from "@abgin/css/surfaces.json" with { type: "json" };
import tokens from "@abgin/css/tokens.json" with { type: "json" };
import styles from "@abgin/styles/styles.json" with { type: "json" };
import publicApi from "../content-snapshot/public-api.json" with { type: "json" };
import framework from "../framework.lock.json" with { type: "json" };

const require = createRequire(import.meta.url);

export { framework, publicApi };
export const packedMetadata = { components, classes, surfaces, tokens, styles };

export function packageEntryPoints(entry) {
  return Object.keys(entry.exports)
    .filter((name) => name !== "./package.json")
    .map((name) => (name === "." ? entry.name : entry.name + name.slice(1)));
}

/** @param {{ publicApi: typeof publicApi, metadata: typeof packedMetadata, resolvePackage: (specifier: string) => string }} context */
export function createReferenceMetadata({ publicApi, metadata: packedMetadata, resolvePackage }) {
  const componentsById = new Map(
    packedMetadata.components.components.map((component) => [component.name, component]),
  );
  const publicProperties = new Set(publicApi.customProperties);

  function readPublicFile(specifier) {
    return readFileSync(resolvePackage(specifier), "utf8");
  }

  function readPackageManifest(name) {
    const file = resolvePackage(name + "/package.json");
    return { manifest: JSON.parse(readFileSync(file, "utf8")), directory: dirname(file) };
  }

  function getComponentReference(componentId) {
    const component = componentsById.get(componentId);
    if (!component) throw new Error("No packed Abgin component is named " + componentId + ".");
    const { base, native, optional, javascript, module, requires, css, modifiers, surfaces } =
      component;
    const stylesheets = {
      standard: "@abgin/css/" + css,
      styles: Object.values(packedMetadata.styles.designs).flatMap(({ label, patches }) =>
        patches[componentId] ? [{ label, entryPoint: patches[componentId] }] : [],
      ),
    };
    const supportedClasses = packedMetadata.classes.components[componentId].classes;
    const declaredProperties = new Set(
      [...readPublicFile(stylesheets.standard).matchAll(/(--ab-[a-z0-9-]+)\s*:/g)].map(
        ([, property]) => property,
      ),
    );
    return {
      componentId,
      baseClass: base,
      native,
      bundled: optional !== true,
      classes: supportedClasses,
      javascript,
      behaviorModule: module,
      requires,
      stylesheets,
      modifierFamilies: Object.entries(modifiers)
        .filter(([, values]) => values === true || (Array.isArray(values) && values.length))
        .map(([family, values]) => ({ family, values })),
      surfaces,
      customProperties: [...declaredProperties].filter(
        (property) => property.startsWith("--ab-" + base + "-") && publicProperties.has(property),
      ),
    };
  }

  function readThemeToken(name) {
    const { system, themes } = packedMetadata.tokens;
    const light = themes.light.tokens[name] ?? system[name];
    const dark = themes.dark.tokens[name] ?? system[name];
    if (!publicProperties.has(name) || !light || !dark) {
      throw new Error("The pinned token " + name + " is missing from the packed theme metadata.");
    }
    return { name, light, dark };
  }

  function readPublicSignature(packageName, entryPoint, symbol) {
    const publicPackage = publicApi.packages.find(({ name }) => name === packageName);
    if (!publicPackage?.declarations[entryPoint]?.includes(symbol)) {
      throw new Error(
        "The pinned API does not list " + symbol + " in " + packageName + " " + entryPoint + ".",
      );
    }

    const { manifest, directory } = readPackageManifest(packageName);
    const target = manifest.exports[entryPoint]?.types;
    if (!target || target !== publicPackage.exports[entryPoint]?.types) {
      throw new Error(
        "The packed declaration path differs for " + packageName + " " + entryPoint + ".",
      );
    }

    const file = join(directory, target);
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const declaration = source.statements.find(
      (statement) =>
        ts.isFunctionDeclaration(statement) &&
        statement.name?.text === symbol &&
        statement.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword),
    );
    if (!declaration)
      throw new Error(
        "The packed signature for " + symbol + " is missing from " + entryPoint + ".",
      );
    return {
      symbol,
      entryPoint: packageName + (entryPoint === "." ? "" : entryPoint.slice(1)),
      declaration: declaration.getText(source),
    };
  }

  function getApiReference() {
    const signatures = [
      ["@abgin/core", "./config", "configure"],
      ["@abgin/core", "./config", "resolve"],
      ["@abgin/css", "./select", "selectCss"],
      ["@abgin/ui", "./clipboard", "mountClipboard"],
      ["@abgin/glass", "./loader", "createGlassLoader"],
    ]
      .filter(([name, entry, symbol]) =>
        publicApi.packages
          .find((record) => record.name === name)
          ?.declarations[entry]?.includes(symbol),
      )
      .map(([name, entry, symbol]) => readPublicSignature(name, entry, symbol));

    return {
      packages: publicApi.packages.map((entry) => ({
        name: entry.name,
        entryPoints: packageEntryPoints(entry),
      })),
      signatures,
      attributes: publicApi.attributes,
      optionalStylesheets: Object.entries(publicApi.optionalStylesheets).map(([name, classes]) => ({
        entryPoint: "@abgin/css/" + name,
        classes,
      })),
      tokens: [
        "--ab-color-base-100",
        "--ab-color-base-content",
        "--ab-color-primary",
        "--ab-space",
        "--ab-radius-control",
        "--ab-control-height-md",
      ]
        .filter((name) => publicProperties.has(name))
        .map(readThemeToken),
      events: publicApi.events,
    };
  }
  return {
    readPublicFile,
    readPackageManifest,
    getComponentReference,
    readThemeToken,
    readPublicSignature,
    getApiReference,
  };
}

export const {
  readPublicFile,
  readPackageManifest,
  getComponentReference,
  readThemeToken,
  readPublicSignature,
  getApiReference,
} = createReferenceMetadata({
  publicApi,
  metadata: packedMetadata,
  resolvePackage: require.resolve,
});
