import type api from "../../content-snapshot/public-api.json";
import type lock from "../../framework.lock.json";
import { getDocumentationVersionChoices } from "../../scripts/documentation-routes.mjs";
import { readDocumentationVersions } from "../../scripts/documentation-versions.mjs";
import { readingVersion } from "../../scripts/reading-version.mjs";
import type { packedMetadata } from "../../scripts/reference-metadata.mjs";
import type { CanonicalExampleCatalog } from "./canonical-examples";
import {
  buildDocumentationModel,
  type DocumentationEntry,
  type DocumentationSource,
} from "./documentation";

export interface DocumentationContext extends CanonicalExampleCatalog, DocumentationSource {
  id: string;
  label: string;
  status: "development candidate" | "prerelease" | "stable" | "archived";
  configuredRoot: string;
  snapshotRoot: string;
  documents: DocumentationEntry[];
  registry: { documents: { id: string; file: string }[] };
  lock: typeof lock;
  /** The release on GitHub. A private candidate has none. */
  release?: { date?: string };
  publicApi: typeof api;
  metadata: typeof packedMetadata;
  resolvePackage: (specifier: string) => string;
}

/** The version of Abgin this website is built with, and where its pages and packages are. */
export const reading = readingVersion();

export const documentationVersions = readDocumentationVersions(process.cwd(), {
  documents: reading.documents,
}) as {
  default: DocumentationContext;
  latestStable?: DocumentationContext;
  development?: DocumentationContext;
  changelog?: DocumentationContext;
  contexts: DocumentationContext[];
};

export function documentationPage(versionId: string, pathname: string) {
  const context = documentationVersions.contexts.find(({ id }) => id === versionId);
  if (!context) throw new Error(`Unknown documentation version ${versionId}.`);
  const documentation = buildDocumentationModel(context);
  return {
    context,
    documentation,
    // The dev server has one version only.
    versions: getDocumentationVersionChoices(
      import.meta.env.DEV ? [context] : documentationVersions.contexts,
      versionId,
      pathname,
    ),
  };
}
