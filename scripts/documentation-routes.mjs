import indexes from "../src/lib/documentation-indexes.json" with { type: "json" };

const docsRoot = "/docs/";
const originalRoute = /^\/docs\/(?:[a-z][a-z0-9]*(?:-[a-z0-9]+)*\/)*$/;
const versionNamespace = /^\/docs\/[a-z\d][a-z\d.+-]*\/$/i;

export const documentationIndexRoutes = indexes.map(({ route }) => route);

export function normalizeDocumentationPath(path) {
  return path.replace(/\/?$/, "/");
}

export function mapDocumentationRoute(route, docsNamespace) {
  if (route === "/changelog/") return route;
  if (
    !originalRoute.test(route) ||
    (docsNamespace !== docsRoot && !versionNamespace.test(docsNamespace))
  ) {
    throw new Error(`Invalid documentation route ${route} in ${docsNamespace}.`);
  }
  return docsNamespace + route.slice(docsRoot.length);
}

/**
 * @typedef {{id: string, route: string, title: string, kind: string, category: string}} VersionArticle
 * @typedef {{id: string, label: string, status: string, docsNamespace: string, documents: readonly VersionArticle[]}} NavigationVersion
 * @typedef {{id: string, label: string, status: string, selected: boolean, href: string, unavailableArticle?: string}} DocumentationVersionChoice
 */

/**
 * @param {readonly NavigationVersion[]} contexts
 * @param {string} selectedId
 * @param {string} pathname
 * @returns {DocumentationVersionChoice[]}
 */
export function getDocumentationVersionChoices(contexts, selectedId, pathname) {
  const selected = contexts.find(({ id }) => id === selectedId);
  if (!selected) throw new Error(`Unknown documentation version ${selectedId}.`);
  const path = normalizeDocumentationPath(pathname);
  const article = selected.documents.find(
    (entry) => entry.route === path && entry.kind !== "changelog",
  );
  const index = documentationIndexRoutes.find(
    (route) => mapDocumentationRoute(route, selected.docsNamespace) === path,
  );

  return contexts.map((context) => {
    const target = article && context.documents.find(({ id }) => id === article.id);
    const catalog =
      article?.kind === "component" && context.documents.find(({ kind }) => kind === "catalog");
    const section =
      article && indexes.find(({ category, guide }) => !guide && category === article.category);
    const fallback = catalog
      ? catalog.route
      : section
        ? mapDocumentationRoute(section.route, context.docsNamespace)
        : context.docsNamespace;
    const href =
      target?.route ?? (index ? mapDocumentationRoute(index, context.docsNamespace) : fallback);
    return {
      id: context.id,
      label: context.label,
      status: context.status,
      selected: context.id === selected.id,
      href,
      ...(article && !target ? { unavailableArticle: article.title } : {}),
    };
  });
}
