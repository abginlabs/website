import manifest from "@abgin/css/surfaces.json";

/** The parts of Abgin that are made of glass in the Glass style. Content, such as a card, stays solid there. */
const glass = new Set(
  manifest.surfaces
    .filter(({ role, ...surface }) => role !== "container" && !("layer" in surface))
    .map(({ selector }) => selector.slice(1)),
);

/** Labels, hints and errors stand on the page itself, and nobody reads small text on a photo. */
const calm = / class="field[" ]/;

/** Whether a sample needs something behind it to be seen through its glass. */
export function hasGlass(html: string) {
  if (calm.test(html)) return false;
  return [...html.matchAll(/ class="([^"]*)"/g)].some(([, names = ""]) =>
    names.split(/\s+/).some((name) => glass.has(name)),
  );
}
