import { describe, expect, it } from "vitest";
import registry from "../../content-snapshot/registry.json";
import {
  getDocumentationVersionChoices,
  mapDocumentationRoute,
} from "../../scripts/documentation-routes.mjs";
import {
  buildDocumentationModel,
  buildDocumentationNavigation,
  documentationIndexes,
  navContains,
  type DocumentationEntry,
  type DocumentationNavItem,
} from "../../src/lib/documentation";

const documentationEntries = registry.documents as DocumentationEntry[];
const documentation = buildDocumentationModel(documentationEntries, "/docs/");
const {
  getBreadcrumbs: getDocumentationBreadcrumbs,
  getIndexLinks: getDocumentationIndexLinks,
  getNeighbors: getDocumentationNeighbors,
} = documentation;

function links(items: readonly DocumentationNavItem[]): string[] {
  return items.flatMap((item) => ("route" in item ? [item.route] : links(item.items)));
}

describe("documentation navigation", () => {
  it("uses each registered article and presentation index once", () => {
    const { navigation } = buildDocumentationNavigation([...documentationEntries].reverse());
    const routes = links(navigation);
    expect(new Set(routes).size).toBe(routes.length);
    expect(routes.toSorted()).toEqual(
      [...documentationEntries, ...documentationIndexes].map(({ route }) => route).toSorted(),
    );
    expect(getDocumentationIndexLinks().map(({ route }) => route)).toContain("/docs/components/");
  });

  it("keeps every registered component in the seven catalog groups", () => {
    const { navigation } = buildDocumentationNavigation(documentationEntries);
    const components = navigation.find((item) => item.title === "Components");
    if (!components || "route" in components) throw new Error("Missing component Menu");
    expect(components.items.filter((item) => !("route" in item)).map(({ title }) => title)).toEqual(
      [
        "Actions",
        "Form controls",
        "Data display and layout",
        "Navigation",
        "Feedback",
        "Overlays",
        "Optional presentation components",
      ],
    );
    const componentRoutes = documentationEntries
      .filter(({ kind }) => kind === "component")
      .map(({ route }) => route);
    expect(links(components.items).toSorted()).toEqual(
      ["/docs/components/", ...componentRoutes].toSorted(),
    );
    expect(navContains(components, "/docs/components/tooltip/")).toBe(true);
    expect(navContains(components, "/docs/api/")).toBe(false);
  });

  it("derives component crumbs and leaves unlinked category labels as text", () => {
    expect(getDocumentationBreadcrumbs("/docs/components/button")).toMatchObject([
      { title: "Documentation", route: "/docs/" },
      { title: "Components", route: "/docs/components/" },
      { title: "Actions", route: undefined },
      { title: "Button" },
    ]);
    expect(getDocumentationBreadcrumbs("/docs/components/").map(({ title }) => title)).toEqual([
      "Documentation",
      "Components",
    ]);
    expect(getDocumentationBreadcrumbs("/no-document/")).toEqual([]);
  });

  it("keeps previous and next links reversible and leaves updates outside the sequence", () => {
    const { readingOrder } = buildDocumentationNavigation(documentationEntries);
    expect(readingOrder[0]?.route).toBe("/docs/installation/");
    expect(getDocumentationNeighbors("/docs/installation/").previous).toBeUndefined();
    expect(getDocumentationNeighbors("/docs/components/button").previous?.route).toBe(
      "/docs/components/",
    );
    expect(getDocumentationNeighbors("/changelog/")).toEqual({});
    expect(getDocumentationNeighbors("/docs/")).toEqual({});
    expect(getDocumentationNeighbors("/docs/api/behaviors/").next).toBeUndefined();
    for (const [index, entry] of readingOrder.entries()) {
      const { previous, next } = getDocumentationNeighbors(entry.route);
      expect(previous?.route).toBe(readingOrder[index - 1]?.route);
      expect(next?.route).toBe(readingOrder[index + 1]?.route);
    }
  });
});

const context = (id: string, label: string, status: string, docsNamespace: string) => ({
  id,
  label,
  status,
  docsNamespace,
  documents: documentationEntries.map((article) => ({
    ...article,
    route: mapDocumentationRoute(article.route, docsNamespace),
  })),
});

describe("version-specific documentation navigation", () => {
  const active = context("active-fixture", "0.2.0", "stable", "/docs/");
  const archived = context("archive-fixture", "0.1.0", "archived", "/docs/0.1.0/");
  const development = context(
    "development-fixture",
    "0.3.0-next.1",
    "development candidate",
    "/docs/next/",
  );

  it("keeps Menu links, index routes, breadcrumbs and reading order in the chosen version", () => {
    const model = buildDocumentationModel(archived.documents, archived.docsNamespace);
    const path = "/docs/0.1.0/components/button/";
    expect(
      links(model.navigation)
        .filter((route) => route !== "/changelog/")
        .every((route) => route.startsWith(archived.docsNamespace)),
    ).toBe(true);
    expect(model.apiOverview.route).toBe("/docs/0.1.0/api/");
    expect(model.getNeighbors(path)).toMatchObject({
      previous: { route: "/docs/0.1.0/components/" },
      next: { route: "/docs/0.1.0/components/join/" },
    });
    expect(model.getBreadcrumbs(path)).toMatchObject([
      { title: "Documentation", route: "/docs/0.1.0/" },
      { title: "Components", route: "/docs/0.1.0/components/" },
      { title: "Actions" },
      { title: "Button" },
    ]);
    expect(model.getBreadcrumbs("/docs/components/button/")).toEqual([]);
    expect(() => buildDocumentationModel(active.documents, archived.docsNamespace)).toThrow(
      /article outside/,
    );
  });

  it("switches by article identifier or category index across approved contexts", () => {
    const renamed = {
      ...development,
      documents: development.documents.map((entry) =>
        entry.id === "button"
          ? { ...entry, route: "/docs/next/components/actions/button/" }
          : entry,
      ),
    };
    const contexts = [active, archived, renamed];
    expect(
      getDocumentationVersionChoices(contexts, archived.id, "/docs/0.1.0/components/button"),
    ).toMatchObject([
      { href: "/docs/components/button/", selected: false },
      { href: "/docs/0.1.0/components/button/", selected: true },
      { href: "/docs/next/components/actions/button/", selected: false },
    ]);
    expect(
      getDocumentationVersionChoices(contexts, active.id, "/docs/api/").map(({ href }) => href),
    ).toEqual(["/docs/api/", "/docs/0.1.0/api/", "/docs/next/api/"]);
  });

  it("explains a missing document and offers a target version's component catalog", () => {
    const archiveWithoutButton = {
      ...archived,
      documents: archived.documents.filter(({ id }) => id !== "button"),
    };
    const choices = getDocumentationVersionChoices(
      [active, archiveWithoutButton],
      active.id,
      "/docs/components/button/",
    );
    expect(choices[1]).toMatchObject({
      href: "/docs/0.1.0/components/",
      unavailableArticle: "Button",
      selected: false,
    });
    expect(() => getDocumentationVersionChoices([active], "unknown", "/docs/")).toThrow(
      /Unknown documentation version/,
    );
  });

  it("validates canonical relative route paths and preserves the global changelog", () => {
    expect(mapDocumentationRoute("/docs/", "/docs/next/")).toBe("/docs/next/");
    expect(mapDocumentationRoute("/changelog/", "/docs/next/")).toBe("/changelog/");
    expect(() => mapDocumentationRoute("/docs/../changelog/", "/docs/next/")).toThrow(
      /Invalid documentation route/,
    );
    expect(() => mapDocumentationRoute("/docs/api/", "/docs/next/nested/")).toThrow(
      /Invalid documentation route/,
    );
  });
});
