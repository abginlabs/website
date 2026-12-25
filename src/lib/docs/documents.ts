import { openDocuments } from "../../../scripts/documents.mjs";
import { mapDocumentationRoute } from "../../../scripts/documentation-routes.mjs";
import { documentationPage, reading } from "../documentation-context";
import type { ComponentGuide } from "./sample";

// The pages of the version this website shows. They are written in the repository of the framework, in docs/pages.
// See scripts/documents.mjs.

const documents = openDocuments(reading.documents, reading.version);
if (!documents) throw new Error(`There are no pages for Abgin ${reading.version} in documents.`);

const { docsNamespace } = documentationPage(reading.id, "/docs/").context;

/** A link to another page stays in the version people read. */
function inVersion(href: string) {
  const [, route = "", rest = ""] = /^(\/docs\/[^?#]*)(.*)$/.exec(href) ?? [];
  return route ? mapDocumentationRoute(route, docsNamespace) + rest : href;
}

function read(id: string): ComponentGuide {
  const guide = documents?.read(id) as ComponentGuide;
  const samples = guide.samples.map(({ more, ...sample }) => ({
    ...sample,
    ...(more && { more: [more[0], inVersion(more[1])] as const }),
  }));
  return { ...guide, samples };
}

const guides = new Map(documents.ids.map((id) => [id, read(id)] as const));

/** The page of a component, or of anything else that has one. */
export const guideFor = (id: string) => guides.get(id);

/** The icons these pages draw, by name. They come with the pages, so an old page keeps its own. */
export const drawings: Readonly<Record<string, string>> = Object.assign(
  {},
  ...[...guides.values()].map(({ icons }) => icons),
);
