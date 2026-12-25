import { openDocuments } from "../../../scripts/documents.mjs";
import { reading } from "../documentation-context";
import type { ComponentGuide } from "./sample";

// The pages of the version this website shows. They are written in the repository of the framework, in docs/pages.
// See scripts/documents.mjs.

const documents = openDocuments(reading.documents, reading.version);
if (!documents) throw new Error(`There are no pages for Abgin ${reading.version} in documents.`);

const guides = new Map(
  documents.ids.map((id) => [id, documents.read(id) as ComponentGuide] as const),
);

/** The page of a component, or of anything else that has one. */
export const guideFor = (id: string) => guides.get(id);

/** The icons these pages draw, by name. They come with the pages, so an old page keeps its own. */
export const drawings: Readonly<Record<string, string>> = Object.assign(
  {},
  ...[...guides.values()].map(({ icons }) => icons),
);
