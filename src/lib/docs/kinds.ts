/** The kinds a text field comes in, as the classes of the framework name them. The first one needs no class. */
export const kinds = [
  ["box", "Box"],
  ["filled", "Filled"],
  ["outline", "Outline"],
  ["underline", "Underline"],
  ["ghost", "Ghost"],
  ["solo", "Solo"],
  ["solo-filled", "Solo filled"],
  ["solo-inverted", "Solo inverted"],
] as const;

export type Kind = (typeof kinds)[number][0];

/** Stands in the code where the class of the chosen kind goes. No keyboard writes it, so it is never part of a sample. */
export const kindPlace = "\ue000";

/** And this one where the name of the chosen style goes, such as in a command. */
export const stylePlace = "\ue001";

const controls =
  /^(?:input|textarea|select|search|stepper|code-entry|color-field|file-input|file-input-zone)$/;
const tag = /<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|[^">])*)>/g;
const empty = /^(?:input|img|br|hr)$/;

interface Element {
  name: string;
  names: string[];
  /** Where another class can be added. */
  end: number;
}

/** Marks the outermost field around every control, or the control itself when it stands alone. */
export function withKindPlaces(code: string) {
  const open: Element[] = [];
  const places = new Set<number>();
  for (const { 1: closes, 2: name = "", 3: rest = "", index } of code.matchAll(tag)) {
    if (closes) {
      while (open.length && open.pop()?.name !== name);
      continue;
    }
    const attribute = / class="([^"]*)"/.exec(rest);
    const names = (attribute?.[1] ?? "").replace(/\[\[|\]\]/g, "").split(/\s+/);
    const start = index + "<".length + name.length;
    const end = attribute ? start + attribute.index + attribute[0].length - 1 : -1;
    const element = { name, names, end };
    const around = [...open, element];
    if (
      names.some((one) => controls.test(one)) &&
      // A sample can be about one kind, and then keeps it.
      !around.some(({ names }) =>
        names.some((one) => kinds.some(([kind]) => one === "field-" + kind)),
      )
    ) {
      const outermost = around.find(({ names }) =>
        names.some((one) => one === "field" || controls.test(one)),
      );
      if (outermost) places.add(outermost.end);
    }
    if (!empty.test(name) && !rest.endsWith("/")) open.push(element);
  }
  return [...places]
    .toSorted((first, second) => second - first)
    .reduce((text, place) => text.slice(0, place) + kindPlace + text.slice(place), code);
}
