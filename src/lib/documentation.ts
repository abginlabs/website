import { mapDocumentationRoute } from "../../scripts/documentation-routes.mjs";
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
  /** A page of the website's own: the name of its file in `src/samples`, and the document in the repository behind it. */
  guide?: string;
  source?: string;
}

export const documentationIndexes: readonly DocumentationIndex[] = indexes;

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

  /** The website's own pages, by the name of their file. */
  const pages: Readonly<Record<string, string>> = Object.fromEntries(
    indexes.flatMap(({ guide, route }) => (guide ? [[guide, route]] : [])),
  );
  return { entries, indexes, overview: rootIndex, apiOverview, pages };
}

export type DocumentationModel = ReturnType<typeof buildDocumentationModel>;
