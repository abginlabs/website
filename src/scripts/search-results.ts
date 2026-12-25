export type SearchScope =
  { kind: "documentation"; context: string; namespace: string } | { kind: "changelog" };

interface SearchRoute {
  context: string | null;
  kind: SearchScope["kind"];
  anchors: string[];
  title?: string;
  category?: string;
  /** What the page is about, in one sentence. */
  about?: string;
  /** The classes that the page explains. */
  names?: string[];
}

export type SearchRoutes = Record<string, SearchRoute>;

interface PagefindExcerpt {
  url: string;
  excerpt: string;
}

export interface PagefindDocument extends PagefindExcerpt {
  meta: Record<string, string>;
  sub_results: (PagefindExcerpt & { title: string })[];
}

export interface SearchResult {
  route: string;
  href: string;
  title: string;
  category: string;
  heading?: string;
  excerpt: string;
}

export function normalizeSearchQuery(value: string) {
  return value.trim().replace(/\s+/gu, " ").normalize().slice(0, 160).trimEnd();
}

// Pagefind otherwise broadens unquoted identifiers to constituent word matches.
const technicalIdentifier = /^(?=[A-Za-z0-9@-])(?=.*[.@:/_-])[A-Za-z0-9_@./:-]*[A-Za-z0-9_]$/;
export function pagefindQuery(query: string) {
  return technicalIdentifier.test(query) ? `"${query}"` : query;
}

export function searchFilters(scope: SearchScope): Record<string, string> {
  return scope.kind === "changelog"
    ? { kind: "changelog" }
    : { kind: "documentation", context: scope.context };
}

const canonicalRoute = /^\/(?:[A-Za-z0-9._+-]+\/)+$/;
function safeRoute(route: string) {
  return (
    canonicalRoute.test(route) && !route.split("/").some((part) => part === "." || part === "..")
  );
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readSearchRoutes(manifest: unknown): SearchRoutes {
  if (!record(manifest) || !record(manifest["routes"])) throw new Error("Invalid search routes");
  return Object.fromEntries(
    Object.entries(manifest["routes"]).map(([route, value]) => {
      if (
        !safeRoute(route) ||
        !record(value) ||
        !Array.isArray(value["anchors"]) ||
        !value["anchors"].every((anchor) => typeof anchor === "string")
      ) {
        throw new Error("Invalid search route entry");
      }
      const { context, kind, anchors, title, category, about, names } = value;
      const documentation = route.startsWith("/docs/") && kind === "documentation";
      const changelog = route === "/changelog/" && kind === "changelog";
      if (
        !(documentation && typeof context === "string" && context.length > 0) &&
        !(changelog && context === null)
      ) {
        throw new Error("Invalid search route scope");
      }
      return [
        route,
        {
          context,
          kind,
          anchors,
          ...(typeof title === "string" && { title }),
          ...(typeof category === "string" && { category }),
          ...(typeof about === "string" && { about }),
          ...(Array.isArray(names) && names.every((name) => typeof name === "string") && { names }),
        },
      ];
    }),
  );
}

export function resolveSearchDestination(value: string, routes: SearchRoutes, scope: SearchScope) {
  const fragmentIndex = value.indexOf("#");
  const route = fragmentIndex === -1 ? value : value.slice(0, fragmentIndex);
  const entry = Object.hasOwn(routes, route) && routes[route];
  if (!entry || !safeRoute(route) || entry.kind !== scope.kind) return;
  if (scope.kind === "documentation") {
    if (entry.context !== scope.context || !route.startsWith(scope.namespace)) return;
  } else if (route !== "/changelog/" || entry.context !== null) {
    return;
  }
  if (fragmentIndex === -1) return { route, href: route };
  try {
    const anchor = decodeURIComponent(value.slice(fragmentIndex + 1));
    if (!anchor || !entry.anchors.includes(anchor)) return;
    return { route, href: `${route}#${encodeURIComponent(anchor)}` };
  } catch {
    return;
  }
}

/** The lists that explain a class or a setting. A page has one of the two. */
const lists = [
  ["All classes", "all-classes"],
  ["All settings", "all-settings"],
] as const;

/** The page that a component or a class belongs to. Many pages use a button, but one is about it, so it comes first. */
export function ownResult(
  query: string,
  routes: SearchRoutes,
  scope: SearchScope,
): SearchResult | undefined {
  const name = query.replace(/^"([^"]+)"$/, "$1").toLowerCase();
  for (const [route, { title, category = "", about = "", names, anchors }] of Object.entries(
    routes,
  )) {
    const list = names?.includes(name.replace(/^\./, ""))
      ? lists.find(([, anchor]) => anchors.includes(anchor))
      : undefined;
    const [heading, anchor] = list ?? [];
    if (!title || (!heading && title.toLowerCase() !== name)) continue;
    const place = resolveSearchDestination(route + (anchor ? `#${anchor}` : ""), routes, scope);
    if (place) return { ...place, title, category, excerpt: about, ...(heading && { heading }) };
  }
  return undefined;
}

export function toSearchResult(
  data: PagefindDocument,
  query: string,
  routes: SearchRoutes,
  scope: SearchScope,
): SearchResult | undefined {
  const destination = resolveSearchDestination(data.url, routes, scope);
  if (!destination) return;
  const route = destination.route;
  const entry = routes[route];
  if (!entry) return;
  const title = entry.title || data.meta["title"];
  if (!title) return;
  const result = {
    ...destination,
    title,
    category: entry.category || data.meta["category"] || "",
    excerpt: data.excerpt,
  };
  const phrase = query.replace(/^"([^"]+)"$/, "$1");
  if (normalizeSearchQuery(title).toLowerCase() === phrase.toLowerCase()) return result;

  for (const section of data.sub_results) {
    const target = resolveSearchDestination(section.url, routes, scope);
    if (target?.route === route && target.href !== route && section.title && section.excerpt) {
      return { ...result, href: target.href, heading: section.title, excerpt: section.excerpt };
    }
  }
  return result;
}

export function uniqueSearchResults(results: (SearchResult | undefined)[], seen: Set<string>) {
  return results.filter((result): result is SearchResult => {
    if (!result || seen.has(result.route)) return false;
    seen.add(result.route);
    return true;
  });
}

const entities = new Map([
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["apos", "'"],
  ["nbsp", "\u00a0"],
]);

function decodeExcerptText(text: string) {
  return text.replace(/&(#(?:x[0-9a-f]{1,6}|[0-9]{1,7})|[a-z]+);/gi, (whole, entity: string) => {
    if (!entity.startsWith("#")) return entities.get(entity) ?? whole;
    const hex = entity[1]?.toLowerCase() === "x";
    const point = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    if (point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff)) {
      return String.fromCodePoint(point);
    }
    return whole;
  });
}

// Pagefind emits literal <mark> tokens and entity-encoded excerpt text.
export function excerptParts(excerpt: string) {
  const parts: { text: string; marked: boolean }[] = [];
  let marked = false;
  for (const token of excerpt.split(/(<mark>|<\/mark>)/g)) {
    if (token === "<mark>") marked = true;
    else if (token === "</mark>") marked = false;
    else if (token) parts.push({ text: decodeExcerptText(token), marked });
  }
  return parts;
}
