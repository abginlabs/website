import { describe, expect, it, vi } from "vitest";
import {
  createSearchQueue,
  createSearchRequests,
  withinSearchTime,
} from "../../src/scripts/search-engine";
import {
  excerptParts,
  normalizeSearchQuery,
  ownResult,
  pagefindQuery,
  readSearchRoutes,
  resolveSearchDestination,
  searchFilters,
  toSearchResult,
  uniqueSearchResults,
  type PagefindDocument,
  type SearchScope,
} from "../../src/scripts/search-results";

const button = "/docs/components/button/";
const olderButton = "/docs/versions/0.0.9/components/button/";
const input = "/docs/components/input/";
const changelog = "/changelog/";
const current = { kind: "documentation", context: "candidate", namespace: "/docs/" } as const;
const older = {
  kind: "documentation",
  context: "0.0.9",
  namespace: "/docs/versions/0.0.9/",
} as const;
const releases = { kind: "changelog" } as const;

const routes = readSearchRoutes({
  routes: {
    [button]: {
      kind: "documentation",
      context: current.context,
      anchors: ["classes", "café"],
      title: "Button",
      category: "Components",
    },
    [input]: { kind: "documentation", context: current.context, anchors: ["classes"] },
    [olderButton]: { kind: "documentation", context: older.context, anchors: ["old-classes"] },
    [changelog]: { kind: "changelog", context: null, anchors: ["unreleased"] },
  },
});

const sample: PagefindDocument = {
  url: button,
  meta: { title: "Unexpected title", category: "Unexpected category" },
  excerpt: "About the button.",
  sub_results: [
    { url: `${olderButton}#old-classes`, title: "Old classes", excerpt: "Old excerpt." },
    { url: `${input}#classes`, title: "Other classes", excerpt: "Other excerpt." },
    { url: `${button}#no-such-anchor`, title: "Unknown classes", excerpt: "Unknown excerpt." },
    { url: `${button}#classes`, title: "Classes", excerpt: "Button <mark>classes</mark>." },
  ],
};

describe("search result validation", () => {
  it("applies separate filters and route membership for each version and the changelog", () => {
    expect(searchFilters(current)).toEqual({ kind: "documentation", context: "candidate" });
    expect(searchFilters(older)).toEqual({ kind: "documentation", context: "0.0.9" });
    expect(searchFilters(releases)).toEqual({ kind: "changelog" });
    for (const [scope, paths] of [
      [current, [button, input]],
      [older, [olderButton]],
      [releases, [changelog]],
    ] as [SearchScope, string[]][]) {
      for (const path of [button, input, olderButton, changelog]) {
        expect(resolveSearchDestination(path, routes, scope)?.href).toBe(
          paths.includes(path) ? path : undefined,
        );
      }
    }
  });

  it("requires a canonical same-origin route and a real heading from that route", () => {
    for (const destination of [
      `https://docs.example${button}`,
      `/${button}`,
      `${button}?scope=candidate`,
      `${button}#no-such-heading`,
      `${button}#%zz`,
      `${button}#`,
      "/docs/examples/unapproved/",
      "/docs/fixtures/isolated/",
      "/docs/components/preview/",
      "javascript:alert(1)",
    ]) {
      expect(resolveSearchDestination(destination, routes, current)).toBeUndefined();
    }
    expect(resolveSearchDestination(`${button}#café`, routes, current)).toEqual({
      route: button,
      href: `${button}#caf%C3%A9`,
    });
  });

  it("rejects malformed or out-of-scope search manifests", () => {
    expect(() => readSearchRoutes({})).toThrow("Invalid search routes");
    for (const [path, entry] of [
      ["/docs/../", { kind: "documentation", context: "candidate", anchors: [] }],
      ["/private/", { kind: "documentation", context: "candidate", anchors: [] }],
      ["/changelog/", { kind: "changelog", context: "candidate", anchors: [] }],
      [button, { kind: "documentation", context: null, anchors: [] }],
      [button, { kind: "documentation", context: "candidate", anchors: [false] }],
    ]) {
      expect(() => readSearchRoutes({ routes: { [String(path)]: entry } })).toThrow();
    }
  });

  it("links relevant sections and falls back to the parent for article matches", () => {
    expect(toSearchResult(sample, "classes", routes, current)).toEqual({
      route: button,
      href: `${button}#classes`,
      title: "Button",
      category: "Components",
      heading: "Classes",
      excerpt: "Button <mark>classes</mark>.",
    });
    expect(toSearchResult(sample, "BUTTON", routes, current)?.href).toBe(button);
    expect(toSearchResult(sample, '"Button"', routes, current)?.href).toBe(button);
    expect(
      toSearchResult(
        { ...sample, sub_results: sample.sub_results.slice(0, -1) },
        "classes",
        routes,
        current,
      )?.href,
    ).toBe(button);
    expect(
      toSearchResult({ ...sample, url: olderButton }, "classes", routes, current),
    ).toBeUndefined();
  });

  it("puts the page of a component first, for its name and for its classes", () => {
    const own = readSearchRoutes({
      routes: {
        [button]: {
          kind: "documentation",
          context: current.context,
          anchors: ["all-classes"],
          title: "Button",
          category: "Components",
          about: "Starts an action.",
          names: ["btn", "btn-primary"],
        },
      },
    });
    const page = { route: button, title: "Button", category: "Components" };
    const excerpt = "Starts an action.";
    expect(ownResult("button", own, current)).toEqual({ ...page, href: button, excerpt });
    for (const query of ["btn-primary", ".btn-primary", '"btn-primary"'])
      expect(ownResult(query, own, current)).toEqual({
        ...page,
        href: button + "#all-classes",
        heading: "All classes",
        excerpt,
      });
    const settings = readSearchRoutes({
      routes: {
        [button]: {
          kind: "documentation",
          context: current.context,
          anchors: ["all-settings"],
          title: "Colors",
          names: ["--ab-color-muted"],
        },
      },
    });
    expect(ownResult("--ab-color-muted", settings, current)).toMatchObject({
      href: button + "#all-settings",
      heading: "All settings",
    });
    expect(ownResult("butt", own, current)).toBeUndefined();
    expect(ownResult("button", own, older)).toBeUndefined();
    expect(ownResult("button", own, releases)).toBeUndefined();
  });

  it("deduplicates article rows across result batches", () => {
    const result = toSearchResult(sample, "classes", routes, current);
    const earlierRows = new Set<string>();
    expect(uniqueSearchResults([result, undefined, result], earlierRows)).toEqual([result]);
    expect(
      uniqueSearchResults([toSearchResult(sample, "button", routes, current)], earlierRows),
    ).toEqual([]);
  });
});

describe("search input and excerpt handling", () => {
  it("keeps punctuation and quotes in the query presented to Pagefind", () => {
    expect(normalizeSearchQuery('  "data-tooltip"\t@abgin/core\nmenu-item  ')).toBe(
      '"data-tooltip" @abgin/core menu-item',
    );
    expect(normalizeSearchQuery(" <mark> [action]+=#id </mark> ")).toBe(
      "<mark> [action]+=#id </mark>",
    );
    expect(normalizeSearchQuery("  ")).toBe("");
    expect(normalizeSearchQuery("a".repeat(200))).toHaveLength(160);
  });

  it("requests exact matches for standalone technical identifiers", () => {
    for (const identifier of [
      "btn-fixture-archive",
      "--ab-background-tint",
      "abgin:select",
      "@abgin/glass/loader",
    ]) {
      expect(pagefindQuery(identifier)).toBe(`"${identifier}"`);
    }
    for (const query of [
      '"btn-primary"',
      "Tailwind integration",
      "CreateScope",
      "Button.",
      "<mark>",
    ]) {
      expect(pagefindQuery(query)).toBe(query);
    }
  });

  it("highlights literal Pagefind markers and emits everything else as text", () => {
    expect(
      excerptParts(
        'Use <mark>aria&#x2d;label</mark> &amp; &lt;mark&gt;<img src=x onerror="alert(1)">',
      ),
    ).toEqual([
      { text: "Use ", marked: false },
      { text: "aria-label", marked: true },
      { text: ' & <mark><img src=x onerror="alert(1)">', marked: false },
    ]);
    expect(excerptParts("<mark onclick=x>name</mark> &#128640;")).toEqual([
      { text: "<mark onclick=x>name", marked: false },
      { text: " 🚀", marked: false },
    ]);
  });

  it("discards asynchronous responses from superseded requests", async () => {
    const requests = createSearchRequests();
    const first = requests.next();
    const previous = Promise.resolve().then(() => requests.current(first));
    const second = requests.next();
    expect(await previous).toBe(false);
    expect(requests.current(second)).toBe(true);
    requests.next();
    expect(requests.current(second)).toBe(false);
  });

  it("reports stalled search data and lets the next request resolve", async () => {
    vi.useFakeTimers();
    try {
      const stalled = withinSearchTime(new Promise(() => undefined), 50);
      const failure = expect(stalled).rejects.toThrow("Search timed out");
      await vi.advanceTimersByTimeAsync(50);
      await failure;
      await expect(withinSearchTime(Promise.resolve("ready"), 50)).resolves.toBe("ready");
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("serializes fragment consumption without blocking the next query after an error", async () => {
    const enqueue = createSearchQueue();
    const first = Promise.withResolvers<string>();
    let secondStarted = false;
    const failed = enqueue(() => first.promise);
    const second = enqueue(async () => {
      secondStarted = true;
      return "new excerpt";
    });
    await Promise.resolve();
    expect(secondStarted).toBe(false);
    const failure = expect(failed).rejects.toThrow("unavailable excerpt");
    first.reject(new Error("unavailable excerpt"));
    await failure;
    await expect(second).resolves.toBe("new excerpt");
    expect(secondStarted).toBe(true);
  });
});
