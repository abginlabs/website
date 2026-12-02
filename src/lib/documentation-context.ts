import type api from "../../content-snapshot/public-api.json";
import type lock from "../../framework.lock.json";
import { getDocumentationVersionChoices } from "../../scripts/documentation-routes.mjs";
import { readDocumentationVersions } from "../../scripts/documentation-versions.mjs";
import type { packedMetadata } from "../../scripts/reference-metadata.mjs";
import type { CanonicalExampleCatalog } from "./canonical-examples";
import { buildDocumentationModel, type DocumentationEntry } from "./documentation";

export interface DocumentationContext extends CanonicalExampleCatalog {
  id: string;
  label: string;
  status: "development candidate" | "prerelease" | "stable" | "archived";
  configuredRoot: string;
  docsNamespace: string;
  snapshotRoot: string;
  documents: DocumentationEntry[];
  registry: { documents: { id: string; file: string }[] };
  lock: typeof lock;
  publicApi: typeof api;
  metadata: typeof packedMetadata;
  resolvePackage: (specifier: string) => string;
}

export const documentationVersions = readDocumentationVersions(process.cwd()) as {
  default: DocumentationContext;
  latestStable?: DocumentationContext;
  development?: DocumentationContext;
  changelog?: DocumentationContext;
  contexts: DocumentationContext[];
};

export function documentationPage(versionId: string, pathname: string) {
  const context = documentationVersions.contexts.find(({ id }) => id === versionId);
  if (!context) throw new Error(`Unknown documentation version ${versionId}.`);
  const documentation = buildDocumentationModel(context.documents, context.docsNamespace);
  return {
    context,
    documentation,
    versions: getDocumentationVersionChoices(documentationVersions.contexts, versionId, pathname),
  };
}
