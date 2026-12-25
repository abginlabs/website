import { posix } from "node:path";
import partOf from "../src/lib/docs/part-of.json" with { type: "json" };
import { documentationIndexRoutes, mapDocumentationRoute } from "./documentation-routes.mjs";

// Compact frames retain the entire named specimen while giving small examples less surrounding space.
const compactPreviewHeights = new Map([
  ["reading.html#badge", 104],
  ["reading.html#button", 124],
  ["reading.html#divider", 92],
  ["reading.html#link", 128],
  ["feedback.html#alert", 180],
  ["code.html#kbd", 328],
]);

export function canonicalPreviewPresentation(page, anchor, namespace = "/examples/") {
  const fragment = "#" + anchor;
  const height = compactPreviewHeights.get(page + fragment);
  const compact = height ? "&view=compact" : "";
  return {
    url: `${namespace}${page}?embed=1&focus=${anchor}${compact}${fragment}`,
    height,
  };
}

function unescaped(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new Error(`Invalid percent encoding in ${JSON.stringify(value)}.`);
  }
}

function unsafeCharacters(value) {
  return (
    value.includes("\\") ||
    Array.from(value).some((part) => {
      const code = part.charCodeAt(0);
      return code < 32 || code === 127;
    })
  );
}

const rehearsalSourceOrigin = "https://local-rehearsal.invalid/";

export function isRehearsalSourceReference(url) {
  return url.startsWith(rehearsalSourceOrigin);
}

export function sourceLinkRepository(lock) {
  const repository = lock.sourceRepository.replace(/\.git$/, "");
  return lock.candidatePurpose === "rehearsal"
    ? repository.replace("https://github.com/", rehearsalSourceOrigin)
    : repository;
}

export function pinnedCoreUrl(lock, sourcePath, kind = "blob") {
  const repository = sourceLinkRepository(lock);
  const reference = lock.documentationRevision;
  const path =
    sourcePath === "." ? "" : "/" + sourcePath.split("/").map(encodeURIComponent).join("/");
  return `${repository}/${kind}/${reference}${path}`;
}

export const isPackageImplementation = (path) => /^packages\/[^/]+\/src(?:\/|$)/.test(path);

export function pinnedPackageUrl(lock, sourcePath, kind = "blob") {
  return pinnedCoreUrl({ ...lock, documentationRevision: lock.commitSha }, sourcePath, kind);
}

export function resolveCoreLink(url, sourcePath, context) {
  const { lock, documents, find, examplePages, docsNamespace, exampleNamespace } = context;
  if (typeof url !== "string" || url !== url.trim() || unsafeCharacters(url)) {
    throw new Error(`Invalid documentation link in ${sourcePath}: ${JSON.stringify(url)}.`);
  }
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith("//")) {
    if (!/^(?:https?:|mailto:|\/\/)/i.test(url)) {
      throw new Error(`Unsupported link protocol in ${sourcePath}: ${url}.`);
    }
    const external = new URL(url, "https://docs.invalid");
    if (external.username || external.password) {
      throw new Error(`Credentials are invalid in a documentation link in ${sourcePath}.`);
    }
    return url;
  }
  const suffixStart = url.search(/[?#]/);
  const originalPath = suffixStart < 0 ? url : url.slice(0, suffixStart);
  const suffix = suffixStart < 0 ? "" : url.slice(suffixStart);
  if (!originalPath) return url;

  const path = unescaped(originalPath);
  if (unsafeCharacters(path) || path.startsWith("/") !== originalPath.startsWith("/")) {
    throw new Error(`Invalid source link path in ${sourcePath}: ${url}.`);
  }
  if (path.startsWith("/")) {
    if (path.startsWith("//") || path.split("/").includes("..")) {
      throw new Error(`Invalid Website link path in ${sourcePath}: ${url}.`);
    }
    if (docsNamespace && path.startsWith("/docs/")) {
      const routes = new Set([
        ...documentationIndexRoutes.map((route) => mapDocumentationRoute(route, docsNamespace)),
        ...documents.map(({ route }) => route),
      ]);
      const normalized = path.replace(/\/?$/, "/");
      const local = docsNamespace + normalized.slice("/docs/".length);
      if (routes.has(normalized)) return normalized + suffix;
      if (routes.has(local)) return local + suffix;
      throw new Error(`No documentation route ${path} in ${docsNamespace} (${sourcePath}).`);
    }
    if (exampleNamespace && path.startsWith("/examples/")) {
      const routes = new Set(examplePages.values());
      const local = exampleNamespace + path.slice("/examples/".length);
      if (routes.has(path)) return url;
      if (routes.has(local)) return local + suffix;
      throw new Error(`No example route ${path} in ${exampleNamespace} (${sourcePath}).`);
    }
    return url;
  }

  const target = posix.normalize(posix.join(posix.dirname(sourcePath), path)).replace(/\/$/, "");
  if (target === ".." || target.startsWith("../")) {
    throw new Error(`Link escapes the pinned Core tree in ${sourcePath}: ${url}.`);
  }

  if (isPackageImplementation(target) && context.findPackage) {
    const implementation = context.findPackage(target);
    if (!implementation || !["blob", "tree"].includes(implementation.kind)) {
      throw new Error(`No verified package implementation ${target} for ${sourcePath}.`);
    }
    return pinnedPackageUrl(lock, target, implementation.kind) + suffix;
  }

  const object = find(target);
  if (!object || (object.kind !== "tree" && object.kind !== "blob")) {
    throw new Error(
      `Link has no file or directory in the pinned Core tree in ${sourcePath}: ${url}.`,
    );
  }
  const document = documents.find((record) => record.sourcePath === target);
  // A small page that the website tells on the page of its component. An older version still has it.
  const bigger =
    context.configuredRoot === "." && documents.find(({ id }) => id === partOf[document?.id]);
  if (bigger) return bigger.route;
  return (
    (document?.route ?? examplePages?.get(target) ?? pinnedCoreUrl(lock, target, object.kind)) +
    suffix
  );
}
