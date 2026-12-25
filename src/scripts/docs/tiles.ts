import type { Scope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { mountRows } from "./rows";

/** A page with tiles: all components, or what is new. Its field, if it has one, leaves only what fits the words. */
export function mountTiles(page: HTMLElement, scope: Scope) {
  autoInit(scope);
  mountRows(scope);
  const field = page.querySelector<HTMLElement>("[data-docs-filter]");
  const input = field?.querySelector("input");
  const found = page.querySelector<HTMLElement>(".docs-found");
  if (!field || !input || !found) return;
  const tiles = [...page.querySelectorAll<HTMLElement>("[data-words]")];
  const groups = [...page.querySelectorAll<HTMLElement>(".docs-tiles")];

  const show = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const tile of tiles)
      tile.hidden = !words.every((word) => tile.dataset["words"]?.includes(word));
    for (const group of groups) group.hidden = !group.querySelector("[data-words]:not([hidden])");
    const count = tiles.filter((tile) => !tile.hidden).length;
    if (!words.length) found.textContent = "";
    else if (count) found.textContent = count === 1 ? "1 component" : `${count} components`;
    else found.textContent = `No component is called “${input.value.trim()}”. Try another word.`;
  };
  scope.listen(input, "input", show);
  // Enter opens the page when only one is left.
  scope.listen(input, "keydown", (event) => {
    const left = tiles.filter((tile) => !tile.hidden);
    if ((event as KeyboardEvent).key === "Enter" && left.length === 1)
      left[0]?.querySelector<HTMLAnchorElement>(":scope > a")?.click();
  });
  field.hidden = false;
  // A browser that comes back to the page keeps what was typed.
  if (input.value) show();
}
