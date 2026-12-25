// The shelf has one of each kind of widget. The designs of the one on the screen stand beside it there.
import { find } from "../../themes/generator/dom";
import { h } from "./dom";
import { later } from "./screen";
import { small, type Small } from "./small";
import { aboutOf, designsOf, kindOf, S, WIDGETS, type WidgetName } from "./store";

const titleOf = (name: WidgetName) => aboutOf(name).design?.name ?? "First";

export function mountShelf() {
  const list = find("#shelf");
  const search = find<HTMLInputElement>("#find");
  const none = find("#shelf-none");
  const strip = find("#designs");

  // ---- The shelf ----
  const places = WIDGETS.map((name) => small(name, aboutOf(name).title));
  const groups = [...new Set(WIDGETS.map((name) => aboutOf(name).group))].map((title) => {
    const own = places.filter(({ name }) => aboutOf(name).group === title);
    const row = h(
      "ul",
      {},
      own.map((place) => place.box),
    );
    return { own, box: h("section", { class: "shelf-group" }, h("h3", {}, title), row) };
  });
  list.append(...groups.map(({ box }) => box));

  /** A search finds the other designs too. */
  function show() {
    const asked = search.value.trim().toLowerCase();
    for (const { name, box } of places) {
      const { title, group, text, find: words, design } = aboutOf(name);
      box.hidden = asked
        ? !`${title} ${group} ${text} ${words}`.toLowerCase().includes(asked)
        : Boolean(design);
    }
    for (const { own, box } of groups) box.hidden = own.every((place) => place.box.hidden);
    none.hidden = places.some(({ box }) => !box.hidden);
  }
  /** While nobody searches, the first design on the shelf stands for the one on the screen. */
  function markPlaces() {
    const now = search.value.trim() ? S.name : kindOf(S.name);
    for (const { name, mark } of places) mark(name === now);
  }
  function dressPlaces() {
    for (const { box, dress } of places) if (!box.hidden) dress();
  }
  search.addEventListener("input", () => {
    show();
    markPlaces();
    dressPlaces();
  });
  show();

  // ---- The designs ----
  let designs: readonly Small[] = [];
  function drawDesigns() {
    if (designs[0] && kindOf(S.name) === kindOf(designs[0].name)) return;
    const names = designsOf(S.name);
    designs = names.map((name) => small(name, titleOf(name), titleOf(name)));
    strip.replaceChildren(...designs.map(({ box }) => box));
    strip.hidden = names.length < 2;
    for (const { dress } of designs) dress();
  }
  function dressDesigns() {
    if (!strip.hidden) for (const { dress } of designs) dress();
  }

  return {
    dress: () => {
      dressPlaces();
      dressDesigns();
    },
    dressLater: later(() => {
      dressPlaces();
      dressDesigns();
    }, 260),
    dressDesignsLater: later(dressDesigns, 260),
    mark: () => {
      markPlaces();
      drawDesigns();
      for (const { name, mark } of designs) mark(name === S.name);
    },
  };
}
