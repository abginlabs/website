import {
  mapDocumentationRoute,
  normalizeDocumentationPath,
} from "../../scripts/documentation-routes.mjs";
import indexes from "./documentation-indexes.json";

export interface DocumentationEntry {
  id: string;
  route: string;
  title: string;
  description: string;
  kind: "guide" | "catalog" | "component" | "changelog";
  category: string;
  group?: string;
  order: number;
  componentId?: string;
}

export interface DocumentationLink {
  title: string;
  route: string;
  description: string;
}

export interface DocumentationIndex extends DocumentationLink {
  category: string;
}

export interface DocumentationGroup {
  title: string;
  index?: DocumentationLink;
  items: readonly DocumentationNavItem[];
}

export type DocumentationNavItem = DocumentationLink | DocumentationGroup;

export const documentationIndexes: readonly DocumentationIndex[] = indexes;

function groupBy<Entry>(items: readonly Entry[], key: (entry: Entry) => string) {
  const groups = new Map<string, Entry[]>();
  for (const item of items) {
    const name = key(item);
    const group = groups.get(name);
    if (group) group.push(item);
    else groups.set(name, [item]);
  }
  return groups;
}

export function buildDocumentationNavigation(
  entries: readonly DocumentationEntry[],
  sectionIndexes: readonly DocumentationIndex[] = documentationIndexes,
) {
  const ordered = [...entries].sort((a, b) => a.order - b.order);
  const articles = ordered.filter((entry) => entry.kind !== "changelog");
  const releaseNotes = ordered.filter((entry) => entry.kind === "changelog");
  const sections = groupBy(articles, (entry) => entry.category);
  const [overview] = sectionIndexes;
  if (!overview) throw new Error("Missing documentation overview.");
  const navigation: DocumentationNavItem[] = [{ ...overview, title: "Overview" }];
  const readingOrder: DocumentationLink[] = [];

  for (const [title, records] of sections) {
    const catalog = records.find((entry) => entry.kind === "catalog");
    const index = sectionIndexes.find((entry) => entry.category === title);
    if (catalog) {
      const componentGroups = groupBy(
        records.filter((entry) => entry.kind === "component"),
        (entry) => entry.group ?? title,
      );
      navigation.push({
        title,
        index: catalog,
        items: [
          { ...catalog, title: "All components" },
          ...Array.from(componentGroups, ([name, items]) => ({ title: name, items })),
          ...records.filter((entry) => entry.kind !== "catalog" && entry.kind !== "component"),
        ],
      });
    } else if (index) {
      navigation.push({
        title,
        index,
        items: [{ ...index, title: "Overview" }, ...records],
      });
      readingOrder.push(index);
    } else if (records.length === 1 && records[0]) {
      navigation.push(records[0]);
    } else {
      navigation.push({ title, items: records });
    }
    readingOrder.push(...records);
  }
  return { navigation: [...navigation, ...releaseNotes], readingOrder };
}

interface Breadcrumb {
  title: string;
  route?: string;
}

function breadcrumbPath(items: readonly DocumentationNavItem[], route: string): Breadcrumb[] {
  for (const item of items) {
    if ("route" in item) {
      if (item.route === route) return [{ title: item.title }];
    } else if (item.index?.route === route) {
      return [{ title: item.index.title }];
    } else {
      const children = breadcrumbPath(item.items, route);
      if (children.length) return [{ title: item.title, route: item.index?.route }, ...children];
    }
  }
  return [];
}

export function navContains(item: DocumentationNavItem, path: string): boolean {
  return "route" in item
    ? item.route === path
    : item.items.some((child) => navContains(child, path));
}

export function buildDocumentationModel(
  entries: readonly DocumentationEntry[],
  docsNamespace: string,
) {
  const indexes = documentationIndexes.map((entry) => ({
    ...entry,
    route: mapDocumentationRoute(entry.route, docsNamespace),
  }));
  const rootIndex = indexes.find(({ route }) => route === docsNamespace);
  const apiOverview = indexes.find(
    ({ route }) => route === mapDocumentationRoute("/docs/api/", docsNamespace),
  );
  if (!rootIndex || !apiOverview)
    throw new Error(`Missing documentation indexes in ${docsNamespace}.`);
  if (entries.some(({ route, kind }) => kind !== "changelog" && !route.startsWith(docsNamespace))) {
    throw new Error(`Documentation navigation contains an article outside ${docsNamespace}.`);
  }
  const overview = rootIndex;
  const { navigation, readingOrder } = buildDocumentationNavigation(entries, indexes);

  function getNeighbors(route: string) {
    const index = readingOrder.findIndex(
      (entry) => entry.route === normalizeDocumentationPath(route),
    );
    if (index === -1) return {};
    return { previous: readingOrder[index - 1], next: readingOrder[index + 1] };
  }

  function getBreadcrumbs(route: string): Breadcrumb[] {
    const path = normalizeDocumentationPath(route);
    if (path === overview.route) return [{ title: overview.title }];
    const trail = breadcrumbPath(navigation, path);
    return trail.length ? [overview, ...trail] : [];
  }

  function getIndexLinks() {
    return navigation.flatMap((item) => {
      if ("route" in item) return item.route === overview.route ? [] : [item];
      if (item.index) return [item.index];
      return item.items.filter((link): link is DocumentationLink => "route" in link);
    });
  }

  return {
    entries,
    indexes,
    overview,
    apiOverview,
    navigation,
    getNeighbors,
    getBreadcrumbs,
    getIndexLinks,
  };
}

export type DocumentationModel = ReturnType<typeof buildDocumentationModel>;
