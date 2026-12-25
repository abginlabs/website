import { join } from "node:path";
import { openChangelog } from "../../../scripts/documents.mjs";
import { reading } from "../documentation-context";
import { guideFor } from "./documents";
import type { DocumentationMap } from "./map";

/** The pages a change is about, and what is different. A word between backticks is code. */
export interface Change {
  pages: readonly string[];
  text: string;
}

/** One version on the changelog. The framework writes them, in docs/pages/releases. */
export interface Release {
  version: string;
  /** The day it came out. The one that is still being made says `next`. */
  date?: string | undefined;
  /** What the version is about, in one sentence. */
  lead?: string;
  /** New pages. A group that is new as a whole is here with its first page only. */
  added: readonly string[];
  improved: readonly Change[];
  fixed: readonly Change[];
  /** What people have to replace. */
  renamed: readonly (readonly [before: string, now: string])[];
}

const here = openChangelog(join(process.cwd(), "documents"), reading.version) as Release[];
/** Where people write the pages, they see everything that is written, also what is still to come. */
const local = reading.framework ? (openChangelog(reading.documents) as Release[]) : [];
const written = local.length ? local : here;

/** The newest version first, with the day it really came out. It has its place here even when nobody wrote about it. */
export function releases(date?: string): Release[] {
  if (local.length) return written;
  const [newest, ...older] = written;
  if (newest?.version === reading.version)
    return [{ ...newest, date: date ?? newest.date }, ...older];
  return [
    { version: reading.version, date, added: [], improved: [], fixed: [], renamed: [] },
    ...written,
  ];
}

/** The pages with a tile on the changelog. */
export const addedPages = written.flatMap(({ added }) => added);

/**
 * What a page is called among pages of other groups. The first page of a group that has its own, such as the widgets,
 * stands for the group and says how many there are.
 */
export function pageNames({ sections }: DocumentationMap) {
  const names = new Map<string, string>();
  for (const { title, part, places } of sections) {
    const [first] = places;
    const ownPage = typeof first === "object" && first[1] === "Overview" ? first[0] : undefined;
    for (const place of places) {
      const [id, short] = typeof place === "string" ? [place] : place;
      // “Number” says enough in the group of the widgets, but not here.
      const name = ownPage ? guideFor(id)?.title : (short ?? guideFor(id)?.title);
      if (name) names.set(id, name);
    }
    if (ownPage)
      names.set(
        ownPage,
        part === "components" ? `${places.length - 1} ${title.toLowerCase()}` : title,
      );
  }
  return names;
}
