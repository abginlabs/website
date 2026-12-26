import type { DocumentationEntry, DocumentationModel } from "../documentation";

/** One line of the sidebar: the id of a document, with a shorter name when its title is too long for a menu. */
export type Place = string | readonly [id: string, title: string];

export interface Section {
  title: string;
  places: readonly Place[];
  /** Open from the start. Every other group opens only when the page you read is in it. */
  open?: boolean;
  /** The groups before the gap: first the guides, then the components, then what few people need. */
  part: "guides" | "components" | "more";
}

/** The whole sidebar. It is written in the framework, in docs/pages/map.json, and every version has its own. */
export interface DocumentationMap {
  sections: readonly Section[];
  /** Small pages that belong to a bigger one. They have no line of their own; the bigger one tells what they told. */
  partOf: Readonly<Record<string, string>>;
}

const overview = "overview";
const api = "api";

/** Pages that stand above the groups of the sidebar on every page, so the groups leave them out. */
export const inBar: readonly (readonly [title: string, id: string])[] = [
  ["Components", "components"],
  ["Templates", "start"],
];

/** The links above the groups. A version without one of the pages leaves its link out. */
export const barLinks = ({ entries }: DocumentationModel) => [
  ...inBar.flatMap(([title, id]) => {
    const route = entries.find((entry) => entry.id === id)?.route;
    return route ? [[title, route] as const] : [];
  }),
  ["Changelog", "/changelog/"] as const,
];

/** The groups of components, for the page that shows them all. */
export const componentGroups = ({ sections }: DocumentationMap) =>
  sections
    .filter(({ part }) => part === "components")
    .map(({ title, places }) => ({
      title,
      places: places.map((place) => {
        const [id, name] = typeof place === "string" ? [place] : place;
        return { id, name };
      }),
    }));

export interface SidebarLink {
  title: string;
  route: string;
  current: boolean;
}

export interface SidebarGroup {
  title: string;
  part: Section["part"];
  open: boolean;
  links: readonly SidebarLink[];
}

/** The sidebar for one page. A version without one of the documents simply leaves its line out. */
export function sidebarFor(documentation: DocumentationModel, path: string): SidebarGroup[] {
  const { sections, partOf } = documentation.map;
  const documents = new Map<string, Pick<DocumentationEntry, "title" | "route">>(
    [...documentation.entries, ...documentation.pages].map((entry) => [entry.id, entry]),
  );
  const reading = documentation.entries.find(({ route }) => route === path)?.id;
  const marked = reading && partOf[reading] ? documents.get(partOf[reading])?.route : path;
  documents.set(overview, documentation.overview);
  documents.set(api, documentation.apiOverview);

  return sections.flatMap(({ title, part, open = false, places }) => {
    const links = places.flatMap((place) => {
      const [id, name] = typeof place === "string" ? [place] : place;
      const document = documents.get(id);
      if (!document) return [];
      const { route } = document;
      return [{ title: name ?? document.title, route, current: route === marked }];
    });
    const inside = links.some(({ current }) => current);
    return links.length ? [{ title, part, open: open || inside, links }] : [];
  });
}
