// One switch in every style and every theme. The wall rests until somebody turns one. That goes around the whole wall like a ring in water.
import { all, calm, find, onSeen } from "./page";

const ROWS = 6;
/** How long the ring takes from one switch to the next, and how many switches change in one frame at most. */
const RING = 62;
const AT_ONCE = 4;

export function looks(section: HTMLElement) {
  const wall = find(section, "[data-wall]");
  const style = find(section, "[data-chosen-style]");
  const theme = find(section, "[data-chosen-theme]");
  const tiles = all(wall, "[data-column]").map((element) => ({
    element,
    input: find<HTMLInputElement>(element, "input"),
    column: Number(element.dataset["column"]),
    row: Number(element.dataset["row"]),
    base: element.dataset["base"] ?? "",
  }));
  type Tile = (typeof tiles)[number];

  let turn = 0;
  let shown: Tile | undefined;

  const tileAt = (column: number, row: number) => tiles[column * ROWS + row];
  const tileOf = (target: EventTarget | null) => {
    const element = target instanceof Element && target.closest("[data-column]");
    return tiles.find((tile) => tile.element === element);
  };

  function show(tile: Tile) {
    shown?.element.removeAttribute("data-now");
    shown = tile;
    tile.element.setAttribute("data-now", "");
    style.textContent = tile.element.dataset["style"] ?? "";
    theme.textContent = tile.element.dataset["theme"] ?? "";
  }
  function set({ element, input, base }: Tile, on: boolean) {
    const mode = on ? "light" : "dark";
    input.checked = on;
    element.dataset["theme"] = base ? `${base}-${mode}` : mode;
    if (!calm.matches)
      element.animate({ opacity: [0.65, 1] }, { duration: 320, easing: "ease-out" });
  }

  /** Turns every switch, ring by ring, starting at one. */
  function spread(from: Tile | undefined, on: boolean) {
    if (!from) return;
    const id = ++turn;
    const pace = wall.clientHeight > wall.clientWidth ? 1.1 : 1.5;
    const ring = tiles
      .map((tile) => ({
        tile,
        far: Math.round(Math.hypot(tile.column - from.column, tile.row - from.row) * pace),
      }))
      .sort((one, other) => one.far - other.far);
    const nightfall = Math.round((ring.at(-1)?.far ?? 0) * 0.55);
    show(from);

    const began = performance.now();
    let next = 0;
    const step = () => {
      if (id !== turn) return;
      const reached = calm.matches ? Infinity : (performance.now() - began) / RING;
      const last = calm.matches ? ring.length : next + AT_ONCE;
      for (; next < last; next++) {
        const place = ring[next];
        if (!place || place.far > reached) break;
        set(place.tile, on);
      }
      // The room follows once the ring has passed the middle of the wall.
      if ((ring[next]?.far ?? Infinity) > nightfall) section.toggleAttribute("data-off", !on);
      if (next < ring.length) requestAnimationFrame(step);
    };
    step();
  }

  // Half a second after most of the wall has come into view, it gets ready to be played with. Doing that at the first
  // press would hold the press up, and doing it on the way in would hold the scrolling up.
  let ready: ReturnType<typeof setTimeout> | undefined;
  onSeen(
    wall,
    (seen) => {
      clearTimeout(ready);
      if (seen) ready = setTimeout(() => wall.toggleAttribute("data-awake", true), 500);
    },
    { share: 0.6 },
  );
  wall.addEventListener("click", (event) => {
    const tile = tileOf(event.target);
    if (!tile) return;
    // The ring turns the switch, not the browser, so it starts at the one that was pressed.
    event.preventDefault();
    const on = !tile.input.checked;
    setTimeout(() => spread(tile, on));
  });
  wall.addEventListener("pointerover", (event) => {
    const tile = event.pointerType === "mouse" && tileOf(event.target);
    if (tile) show(tile);
  });

  const first = tileAt(0, 2);
  if (first) show(first);
}
