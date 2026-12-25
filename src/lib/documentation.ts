import { mapDocumentationRoute } from "../../scripts/documentation-routes.mjs";
import type { DocumentationMap } from "./docs/map";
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
  /** The document in the repository of the framework. */
  sourcePath?: string;
}

export interface DocumentationLink {
  title: string;
  route: string;
  description: string;
}

export interface DocumentationIndex extends DocumentationLink {
  category: string;
}

/** A page about something that has no document of its own in the framework, such as the colors. */
export interface DocumentationPage extends DocumentationIndex {
  id: string;
  /** The document in the repository of the framework that says more. */
  sourcePath?: string;
}

export const documentationIndexes: readonly DocumentationIndex[] = indexes;

export interface DocumentationSource {
  docsNamespace: string;
  documents: readonly DocumentationEntry[];
  pages: readonly DocumentationPage[];
  map: DocumentationMap;
}

export function buildDocumentationModel({
  docsNamespace,
  documents: entries,
  pages,
  map,
}: DocumentationSource) {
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

  return { entries, pages, map, indexes, overview: rootIndex, apiOverview };
}

export type DocumentationModel = ReturnType<typeof buildDocumentationModel>;
