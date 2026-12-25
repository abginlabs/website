import { expect, test, type Page } from "@playwright/test";
import versions from "../../documentation-versions.json" with { type: "json" };
import { pagefindQuery } from "../../src/scripts/search-results";

type SearchFilters = { kind: "documentation"; context: string } | { kind: "changelog" };

async function search(
  page: Page,
  queries: readonly string[],
  filters: SearchFilters = { kind: "documentation", context: versions.default },
) {
  await page.goto("/docs/");
  return page.evaluate(
    async ({ prepared, filters }) => {
      interface Entry {
        url: string;
        sub_results: { url: string }[];
      }
      const path = "/pagefind/pagefind.js";
      const index = (await import(path)) as {
        search(
          query: string,
          options: { filters: SearchFilters },
        ): Promise<{ results: { data(): Promise<Entry> }[] }>;
      };
      const entries: Record<string, Entry[]> = {};
      for (const { query, term } of prepared) {
        const { results } = await index.search(term, { filters });
        entries[query] = await Promise.all(
          results.slice(0, 8).map(async (match) => {
            const entry = await match.data();
            return { url: entry.url, sub_results: entry.sub_results.map(({ url }) => ({ url })) };
          }),
        );
      }
      return entries;
    },
    { prepared: queries.map((query) => ({ query, term: pagefindQuery(query) })), filters },
  );
}

const component = (name: string) => "/docs/components/" + name + "/";
const configuration = "/docs/api/configuration/";
const behaviors = "/docs/api/behaviors/";
const background = "/docs/glass/background/";
const renderer = "/docs/glass/renderer/";
const api = "/docs/api/";

test(
  "ranks matching component names and technical identifiers at their official destination",
  { tag: "@page" },
  async ({ page }) => {
    const componentNames = ["Drawer", "Tooltip", "Table", "Modal", "Navbar"];
    const expected = {
      ...Object.fromEntries(componentNames.map((name) => [name, [component(name.toLowerCase())]])),
      "drawer-end": [component("drawer")],
      "--ab-background-tint": [background],
      "--ab-background-scrim": [background],
      "--ab-modal-size": [component("modal")],
      "@abgin/ui/modal": [component("modal"), api, behaviors],
      "@abgin/ui/drawer": [component("drawer"), api, behaviors],
      "@abgin/glass/loader": [renderer, api],
      "data-style": [configuration, api],
      "data-theme": [configuration, api, "/docs/styling/css/"],
      createScope: [configuration, behaviors, api],
      mountClipboard: [component("code"), behaviors, api],
      "abgin:select": [component("tabs"), api, behaviors],
      "@abgin/css/background.css": [background, api],
      dRaWeR: [component("drawer")],
    };
    const matches = await search(page, Object.keys(expected));
    for (const [query, routes] of Object.entries(expected)) {
      expect(routes, query).toContain(matches[query]?.[0]?.url);
    }
    expect(matches["drawer-end"]?.[0]?.sub_results.map(({ url }) => url)).toContain(
      component("drawer") + "#all-classes",
    );
  },
);

test(
  "finds guide content for developer tasks and keeps the Changelog in its shared scope",
  { tag: "@page" },
  async ({ page }) => {
    const expected = {
      "install Abgin": ["/docs/installation/"],
      "Tailwind integration": ["/docs/integrations/tailwind/", "/docs/installation/"],
      "copy code": [component("code"), behaviors],
      "keyboard navigation": [behaviors, component("menu"), component("drawer"), component("tabs")],
      "reduced transparency": [configuration, background, renderer],
      "optical rendering": [renderer, background],
      "background photo": [background, renderer],
      '"keeps the words easy to read"': [background],
    };
    const unmatched = "florpzmurk24719";
    const unmatchedIdentifier = "btn-nonexistent-24719";
    const changelogQuery = '"standalone browser distribution"';
    const matches = await search(page, [
      ...Object.keys(expected),
      unmatched,
      unmatchedIdentifier,
      changelogQuery,
    ]);
    for (const [query, routes] of Object.entries(expected)) {
      const destinations = matches[query]?.map(({ url }) => url) ?? [];
      expect(
        destinations.some((url) => routes.includes(url)),
        query,
      ).toBe(true);
      expect(
        destinations.every((url) => url.startsWith("/docs/")),
        query,
      ).toBe(true);
    }
    expect(matches[unmatched]).toHaveLength(0);
    expect(matches[unmatchedIdentifier]).toHaveLength(0);
    expect(matches[changelogQuery]?.every(({ url }) => url.startsWith("/docs/"))).toBe(true);

    const changelog = await search(page, ['"low-contrast text"', changelogQuery], {
      kind: "changelog",
    });
    for (const [query, anchor] of [
      ['"low-contrast text"', "release-0.1.0"],
      [changelogQuery, "010-candidate"],
    ] as const) {
      const destinations = changelog[query];
      expect(destinations?.map(({ url }) => url)).toEqual(["/changelog/"]);
      // A hit lands on the release or on its New, Improved, or Fixed group.
      expect(
        destinations?.[0]?.sub_results.some(({ url }) =>
          new RegExp("^/changelog/#" + anchor + "[-a-z0-9]*$").test(url),
        ),
        query,
      ).toBe(true);
    }
  },
);
