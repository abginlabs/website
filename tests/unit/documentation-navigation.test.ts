import { describe, expect, it } from "vitest";
import {
  getDocumentationVersionChoices,
  mapDocumentationRoute,
} from "../../scripts/documentation-routes.mjs";
import { barLinks, sidebarFor } from "../../src/lib/docs/map";
import { buildDocumentationModel } from "../../src/lib/documentation";
import { documentationVersions } from "../../src/lib/documentation-context";

const { default: newest } = documentationVersions;
const documentationEntries = newest.documents;
const documentation = buildDocumentationModel(newest);
const open = (path: string) =>
  sidebarFor(documentation, path)
    .filter((group) => group.open)
    .map(({ title }) => title);

describe("documentation sidebar", () => {
  it("has every article once, or shows it inside a bigger one", () => {
    const routes = sidebarFor(documentation, "/docs/").flatMap(({ links }) =>
      links.map(({ route }) => route),
    );
    expect(new Set(routes).size).toBe(routes.length);
    // The top bar has the list of all components, the templates and the changelog.
    const bar = barLinks(documentation).map(([, route]) => route);
    expect(bar).toEqual(["/docs/components/", "/docs/start/", "/changelog/"]);
    const expected = documentationEntries
      .filter(({ id, route }) => !bar.includes(route) && !newest.map.partOf[id])
      .map(({ route }) => route);
    // A few pages are about something that isn't a component.
    const own = documentation.pages.map(({ route }) => route);
    expect(own).toContain("/docs/components/input-kinds/");
    expect(routes.toSorted()).toEqual(["/docs/", "/docs/api/", ...own, ...expected].toSorted());
  });

  it("starts with the components closed and opens the group of the page you read", () => {
    expect(open("/docs/")).toEqual(["Get started"]);
    expect(open("/docs/components/button/")).toEqual(["Get started", "Actions"]);
  });

  it("marks the bigger page while a small one is read", () => {
    const current = sidebarFor(documentation, "/docs/components/button-extra/")
      .flatMap(({ links }) => links)
      .filter((link) => link.current);
    expect(current.map(({ title }) => title)).toEqual(["Button"]);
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
  pages: newest.pages.map((page) => ({
    ...page,
    route: mapDocumentationRoute(page.route, docsNamespace),
  })),
  map: newest.map,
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

  it("keeps the sidebar in the chosen version", () => {
    const model = buildDocumentationModel(archived);
    const links = sidebarFor(model, "/docs/0.1.0/components/button/").flatMap(
      (group) => group.links,
    );
    expect(links.every(({ route }) => route.startsWith(archived.docsNamespace))).toBe(true);
    expect(links.find(({ current }) => current)?.title).toBe("Button");
    expect(model.apiOverview.route).toBe("/docs/0.1.0/api/");
    expect(() => buildDocumentationModel({ ...archived, documents: active.documents })).toThrow(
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
    expect(
      getDocumentationVersionChoices(contexts, active.id, "/docs/styling/colors/")[1]?.href,
    ).toBe("/docs/0.1.0/styling/colors/");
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
