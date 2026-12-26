// Where a page of the documentation leads when you have read it: to what goes well with it, and to the next page.
import type { DocumentationModel } from "../documentation";
import { guideFor } from "./documents";

export interface Onward {
  title: string;
  text: string;
  href: string;
}

/** The two components people most often need beside another one. A new component without a line here gets along with the
    next pages of its group. */
const beside: Readonly<Record<string, string>> = {
  button: "join dropdown",
  join: "button segmented",
  chip: "badge segmented",
  fab: "button tabbar",
  link: "button breadcrumbs",
  segmented: "tabs radio",
  swap: "toggle button",
  tile: "card move-drop",
  "input-kinds": "input field",
  input: "field input-group",
  "code-entry": "field input",
  "date-field": "calendar field",
  field: "input select",
  "file-input": "field progress",
  "input-group": "input button",
  search: "command data-table",
  stepper: "input range",
  textarea: "field input-group",
  calendar: "date-field picker",
  checkbox: "toggle field",
  "color-field": "color-well field",
  "color-well": "color-field picker",
  combobox: "select search",
  knob: "range meter",
  picker: "select date-field",
  radio: "segmented checkbox",
  range: "knob stepper",
  rating: "stat range",
  select: "combobox field",
  toggle: "checkbox list",
  accordion: "card tree",
  shell: "sidebar navbar",
  card: "button list",
  carousel: "page-control card",
  divider: "list stack",
  footer: "navbar link",
  hero: "button navbar",
  screen: "appbar tabbar",
  stack: "card avatar",
  avatar: "indicator list",
  badge: "indicator chip",
  chart: "stat meter",
  chat: "avatar input-group",
  code: "kbd tabs",
  countdown: "stat progress",
  cutout: "avatar tile",
  "data-table": "table pagination",
  "display-text": "hero stat",
  icon: "button link",
  kbd: "command tooltip",
  list: "swipe card",
  stat: "chart badge",
  swipe: "list sheet",
  table: "data-table pagination",
  timeline: "steps list",
  tree: "sidebar accordion",
  appbar: "screen tabbar",
  breadcrumbs: "navbar link",
  "look-switch": "toggle dropdown",
  "navbar-mega": "navbar menu",
  menu: "dropdown context-menu",
  navbar: "navbar-mega search",
  "page-control": "carousel tabs",
  pagination: "table data-table",
  sidebar: "shell menu",
  steps: "timeline progress",
  tabbar: "screen appbar",
  tabs: "segmented page-control",
  toolbar: "button dropdown",
  alert: "toast modal",
  "empty-state": "data-table button",
  indicator: "badge avatar",
  meter: "progress stat",
  progress: "spinner meter",
  refresh: "list spinner",
  skeleton: "card spinner",
  spinner: "progress skeleton",
  status: "indicator badge",
  toast: "alert button",
  command: "search kbd",
  "context-menu": "menu dropdown",
  drawer: "sidebar sheet",
  dropdown: "menu popover",
  modal: "sheet drawer",
  popover: "tooltip dropdown",
  sheet: "modal drawer",
  tooltip: "popover kbd",
};

/** The pages of the website that take up what a page of the documentation is about. */
const theStyles = { title: "The six styles", text: "See each one at its best.", href: "/styles/" };
const themeGenerator = {
  title: "Theme generator",
  text: "Start from a color you love and take the theme with you.",
  href: "/themes/generator/",
};
const widgetGenerator = {
  title: "Widget generator",
  text: "Make a widget yours and copy its HTML.",
  href: "/widgets/generator/",
};

export function onwardFrom({ map, entries, pages, overview, apiOverview }: DocumentationModel) {
  const known = [
    ...entries,
    ...pages,
    { ...overview, id: "overview" },
    { ...apiOverview, id: "api" },
  ];
  const places = map.sections.flatMap(({ title: group, part, places }) =>
    places.flatMap((place) => {
      const [id, name] = typeof place === "string" ? [place] : place;
      const page = known.find((one) => one.id === id);
      return page
        ? [
            {
              id,
              group,
              part,
              route: page.route,
              title: name ?? page.title,
              about: page.description,
            },
          ]
        : [];
    }),
  );
  type Place = (typeof places)[number];
  const line = ({ id, title, route, about }: Place, text?: string): Onward => ({
    title,
    href: route,
    text: text ?? guideFor(id)?.lead ?? about,
  });
  const find = (id: string) => places.find((place) => place.id === id);
  const page = (id: string, text: string) => {
    const one = find(id) ?? known.find((one) => one.id === id);
    return one ? [{ title: one.title, text, href: one.route }] : [];
  };

  return (route: string): Onward[] => {
    const at = places.findIndex((place) => place.route === route);
    const here = places[at];
    if (here?.id === "installation") {
      return [
        ...page("button", "Your first component. Copy it into your page."),
        ...page("components", "Every component, with its code."),
        ...page("styles", "Choose what your page is made of."),
      ];
    }
    if (!here) {
      return [
        ...page("installation", "Add Abgin to a page or an app."),
        ...page("components", "Every component, with its code."),
        ...page("start", "Begin with a whole app."),
      ].filter(({ href }) => href !== route);
    }
    const next = places[at + 1];
    const last = next
      ? [line(next, next.group === here.group ? `Next in ${here.group}` : `Next: ${next.group}`)]
      : page("components", "Every component, with its code.");
    if (here.id === "styles") return [theStyles, ...last];
    if (here.id === "themes") return [themeGenerator, ...last];
    if (here.part !== "components") return last;
    if (here.id.startsWith("widget")) return [widgetGenerator, ...last];

    const own = (beside[here.id]?.split(" ") ?? []).flatMap((id) => find(id) ?? []);
    const others = places.filter(({ group, id }) => group === here.group && id !== here.id);
    const after = others.filter((place) => places.indexOf(place) > at + 1);
    const related = [...own, ...after, ...others]
      .filter((place, index, all) => place !== next && all.indexOf(place) === index)
      .slice(0, 2);
    return [...related.map((place) => line(place)), ...last];
  };
}
