import manifest from "@abgin/css/surfaces.json";

/** The parts of Abgin that are made of glass in the Glass style. Content, such as a card, stays solid there. */
const glass = new Set(
  manifest.surfaces
    .filter(({ role, ...surface }) => role !== "container" && !("layer" in surface))
    .map(({ selector }) => selector.slice(1)),
);

/** Whether a sample needs something behind it to be seen through its glass. */
export function hasGlass(html: string) {
  return [...html.matchAll(/ class="([^"]*)"/g)].some(([, names = ""]) =>
    names.split(/\s+/).some((name) => glass.has(name)),
  );
}
