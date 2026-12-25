import type { DocumentationEntry, DocumentationModel } from "../documentation";
import parts from "./part-of.json" with { type: "json" };

/** One line of the sidebar: the id of a document, with a shorter name when its title is too long for a menu. */
type Place = string | readonly [id: string, title: string];

interface Section {
  title: string;
  places: readonly Place[];
  /** Open from the start. Every other group opens only when the page you read is in it. */
  open?: boolean;
  /** The groups before the gap: first the guides, then the components, then what few people need. */
  part: "guides" | "components" | "more";
}

const overview = "overview";
const api = "api";

/** The whole sidebar. A new document must get a place here; a test looks after that. */
export const sections: readonly Section[] = [
  {
    title: "Get started",
    part: "guides",
    open: true,
    places: [
      [overview, "Introduction"],
      ["installation", "Installation"],
      ["styles", "Styles and themes"],
      ["themes", "Customize"],
      "right-to-left",
      "accessibility",
      "contribute",
    ],
  },
  {
    title: "Foundations",
    part: "guides",
    places: [
      ["text", "Typography"],
      ["prose", "Article text"],
      "colors",
      ["grouping", "Spacing"],
      "shape",
      "motion",
      ["icons", "Icons"],
      ["background", "Backgrounds"],
      ["renderer", "Glass engine"],
    ],
  },
  {
    title: "Actions",
    part: "components",
    places: ["button", "join", "chip", ["fab", "FAB"], "link", "segmented", "swap", "tile"],
  },
  {
    title: "Text fields",
    part: "components",
    places: [
      "input-kinds",
      "input",
      "code-entry",
      "date-field",
      "field",
      "file-input",
      "input-group",
      "search",
      "stepper",
      "textarea",
    ],
  },
  {
    title: "Choices and pickers",
    part: "components",
    places: [
      "calendar",
      "checkbox",
      "color-field",
      "color-well",
      "combobox",
      "knob",
      "picker",
      "radio",
      "range",
      "rating",
      "select",
      "toggle",
    ],
  },
  {
    title: "Layout",
    part: "components",
    places: [
      "accordion",
      "shell",
      "card",
      "carousel",
      "divider",
      "footer",
      "hero",
      "screen",
      "stack",
    ],
  },
  {
    title: "Data display",
    part: "components",
    places: [
      "avatar",
      "badge",
      "chat",
      "code",
      "countdown",
      "cutout",
      "data-table",
      "display-text",
      "icon",
      "kbd",
      "list",
      "stat",
      "swipe",
      "table",
      "timeline",
      "tree",
    ],
  },
  {
    title: "Navigation",
    part: "components",
    places: [
      "appbar",
      "breadcrumbs",
      "look-switch",
      "navbar-mega",
      "menu",
      "navbar",
      "page-control",
      "pagination",
      "sidebar",
      "steps",
      "tabbar",
      "tabs",
      "toolbar",
    ],
  },
  {
    title: "Feedback",
    part: "components",
    places: [
      "alert",
      "empty-state",
      "indicator",
      "meter",
      "progress",
      "refresh",
      "skeleton",
      "spinner",
      "status",
      "toast",
    ],
  },
  {
    title: "Overlays",
    part: "components",
    places: [
      "command",
      "context-menu",
      "drawer",
      "dropdown",
      "modal",
      "popover",
      "sheet",
      "tooltip",
    ],
  },
  {
    title: "Advanced",
    part: "more",
    places: [
      "how-its-built",
      "testing",
      "benchmarks",
      ["write-a-style", "Write a style"],
      ["tailwind", "Tailwind"],
      "use-with-ai",
    ],
  },
  {
    title: "Reference",
    part: "more",
    places: [
      [api, "API"],
      ["css", "@abgin/css"],
      ["configuration", "@abgin/core"],
      ["behaviors", "@abgin/ui"],
      ["standalone", "@abgin/abgin"],
    ],
  },
];

/** Small pages that belong to a bigger one. They have no line of their own; the bigger one tells what they told. */
export const partOf: Readonly<Record<string, string>> = parts;

/** Pages that people reach from the top bar on every page, so the sidebar leaves them out. */
export const inBar: readonly (readonly [title: string, id: string])[] = [
  ["Components", "components"],
  ["Templates", "start"],
];

/** The links of the top bar. A version without one of the pages leaves its link out. */
export const barLinks = ({ entries }: DocumentationModel) => [
  ...inBar.flatMap(([title, id]) => {
    const route = entries.find((entry) => entry.id === id)?.route;
    return route ? [[title, route] as const] : [];
  }),
  ["Changelog", "/changelog/"] as const,
];

/** The groups of components, for the page that shows them all. */
export const componentGroups = sections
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
  const documents = new Map<string, Pick<DocumentationEntry, "title" | "route">>(
    documentation.entries.map((entry) => [entry.id, entry]),
  );
  const reading = documentation.entries.find(({ route }) => route === path)?.id;
  const marked = reading && partOf[reading] ? documents.get(partOf[reading])?.route : path;
  for (const { guide, title, route } of documentation.indexes)
    if (guide) documents.set(guide, { title, route });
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
