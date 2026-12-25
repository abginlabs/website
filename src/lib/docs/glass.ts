import manifest from "@abgin/css/surfaces.json";

/** The parts of Abgin that are made of glass in the Glass style. Content, such as a card, stays solid there. */
const glass = new Set(
  manifest.surfaces
    .filter(({ role, ...surface }) => role !== "container" && !("layer" in surface))
    .map(({ selector }) => selector.slice(1)),
);

/**
 * Labels, hints, the words of a timeline and what a tab shows stand on the page itself, and nobody reads small text on a
 * photo. A card, a list, an alert and a data table are solid.
 */
const calm = / class="(?:field|card|list|alert|empty-state|data-table|timeline|tabs)[" ]/;

/** A sample that is about standing on a photo brings one along. */
const own = / data-backdrop-source/;

/** A card can ask for glass, like a widget does, and the bar of a window is made of it. */
const asked = / data-surface="bar"|"move-window-bar"/;

/** Whether a sample needs something behind it to be seen through its glass. */
export function hasGlass(html: string) {
  if (own.test(html)) return false;
  if (asked.test(html)) return true;
  if (calm.test(html)) return false;
  return [...html.matchAll(/ class="([^"]*)"/g)].some(([, names = ""]) =>
    names.split(/\s+/).some((name) => glass.has(name)),
  );
}
