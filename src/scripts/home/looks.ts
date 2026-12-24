// One switch in every style and every theme. Turning one goes around the whole wall like a ring in water.
import { all, calm, find, onSeen } from "./page";

const ROWS = 6;

export function looks(section: HTMLElement) {
  const wall = find(section, "[data-wall]");
  const everyone = find<HTMLButtonElement>(section, "[data-all]");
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

  let day = true;
  let turn = 0;
  let played = false;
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
  }

  /** Turns every switch, ring by ring, starting at one. */
  function spread(from: Tile | undefined, on: boolean) {
    if (!from) return;
    const id = ++turn;
    day = on;
    everyone.textContent = on ? "Turn them all off" : "Turn them all on";
    const pace = wall.clientHeight > wall.clientWidth ? 1.1 : 1.5;
    const rings = new Map<number, Tile[]>();
    for (const tile of tiles) {
      const far = Math.round(Math.hypot(tile.column - from.column, tile.row - from.row) * pace);
      rings.set(far, [...(rings.get(far) ?? []), tile]);
    }
    const nightfall = Math.round(Math.max(...rings.keys()) * 0.55);
    for (const [far, ring] of rings) {
      const go = () => {
        if (id !== turn) return;
        for (const tile of ring) set(tile, on);
        if (far === 0) show(from);
        if (far === nightfall) section.toggleAttribute("data-off", !on);
      };
      if (calm.matches || far === 0) go();
      else setTimeout(go, far * 62);
    }
  }

  wall.addEventListener("click", (event) => {
    const tile = tileOf(event.target);
    if (!tile) return;
    // The ring turns the switch, not the browser, so it starts at the one that was pressed.
    event.preventDefault();
    played = true;
    const on = !tile.input.checked;
    setTimeout(() => spread(tile, on));
  });
  wall.addEventListener("pointerover", (event) => {
    const tile = event.pointerType === "mouse" && tileOf(event.target);
    if (tile) show(tile);
  });
  everyone.addEventListener("click", () => {
    played = true;
    spread(tileAt(9, 2), !day);
  });

  const first = tileAt(0, 2);
  if (first) show(first);
  onSeen(find(section, ".looks-how"), (seen) => {
    if (!seen || played || calm.matches) return;
    played = true;
    setTimeout(() => spread(tileAt(4, 2), false), 500);
  });
}
