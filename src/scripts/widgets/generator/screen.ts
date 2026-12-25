// The screen: a living copy of the widget at the place where people will see it. A press on a piece of it opens what
// changes that piece, and the corner of a free one can be pulled.
import { find, press } from "../../themes/generator/dom";
import { styleLoader } from "../../themes/generator/styles";
import { code as oklch, mean, read } from "./color";
import { fields, rowOf } from "./content";
import { gradient, ground, modeOf, pending, putGradient, setShade, sizeOf } from "./dress";
import { getStyle, isText, setStyle } from "./html";
import { mirror } from "./mirror";
import { resolve } from "./pictures";
import { reading } from "./reading";
import { aboutOf, edit, kindOf, S, sample, WIDGETS } from "./store";

/** Runs once things have been quiet for a moment. */
export function later(run: () => void, wait: number): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(run, wait);
  };
}

/** A theme as Abgin's attribute wants it: the built-in one is only light or dark. */
export const themeName = () => (S.page.theme ? `${S.page.theme}-${modeOf()}` : modeOf());

export function mountScreen(reveal: (piece: Node) => void) {
  const scene = find("#scene");
  const stage = find("#stage");
  const set = find("#set");
  const hot = find("#hot");
  const grip = find("#grip");
  const line = find("#read");
  const says = find("#read-say");
  const help = find('[data-do="mend"]');
  const view = mirror(stage, resolve);

  // ---- Can every word be read? ----

  /** Colors people set themselves go back; those of a gradient all go to one side, deep or pale. */
  const OWN = ["--ab-color-base-content", "--ab-widget-quiet"];
  const canMend = () =>
    OWN.some((name) => getStyle(S.widget, name) !== "") || ground() === "gradient";
  let shade: number | null = null;
  function mend() {
    if (shade !== null) {
      setShade(shade);
      return;
    }
    edit(
      () => {
        for (const name of OWN) setStyle(S.widget, name, null);
        const made = gradient();
        if (!made) return;
        const pale = mean(made.stops.flatMap((stop) => read(stop.color) ?? [])).l > 0.62;
        for (const stop of made.stops) {
          const color = read(stop.color);
          if (color)
            stop.color = oklch({
              ...color,
              l: pale ? Math.max(color.l, 0.8) : Math.min(color.l, 0.46),
            });
        }
        putGradient(made);
      },
      { panel: true, look: true },
    );
  }
  const judge = later(() => {
    const live = view.root();
    void reading(live)
      .catch(() => null)
      .then((found) => {
        if (live !== view.root()) return;
        if (pending.shade) {
          pending.shade = false;
          if (found?.shade) {
            setShade(found.shade, true);
            return;
          }
        }
        const [first] = found?.bad ?? [];
        shade = found?.shade ?? null;
        line.dataset["state"] = !found ? "none" : first ? "bad" : "good";
        says.textContent = !found
          ? ""
          : first
            ? `“${first.slice(0, 28)}” is hard to read`
            : "Every word reads well";
        help.hidden = !first || (shade === null && !canMend());
      });
  }, 220);
  // Its colors fade over, so what counts is how they end.
  stage.addEventListener("transitionend", judge);

  // ---- What stands around it ----

  let neighbors = "";
  /** How many places it takes among others: a place is as large as a small widget. */
  function places(): readonly [number, number] {
    const size = sizeOf();
    if (size) return size === "widget-s" ? [1, 1] : size === "widget-m" ? [2, 1] : [2, 2];
    const count = (side: string, most: number, usual: number) => {
      const length = Number.parseFloat(getStyle(S.widget, side));
      return Math.min(most, Math.ceil((length + 1) / 11.5) || usual);
    };
    return [count("inline-size", 4, 2), count("block-size", 3, 2)];
  }
  /** Others of its group, then of the next ones, in the look of the page. They fill what it leaves free. */
  function drawBoard() {
    const [wide, high] = places();
    const now = S.page.scene === "board" ? `${S.name} ${wide} ${high}` : "";
    if (neighbors === now) return;
    neighbors = now;
    for (const old of set.querySelectorAll(".scene-neighbor")) old.remove();
    stage.style.gridArea = now && `span ${high} / span ${wide}`;
    if (!now) return;
    const beside = wide === 4 ? "" : wide === 3 ? "s" : wide === 2 ? "m" : "ms";
    const sizes = [...beside.repeat(high), ...(high < 2 ? "ssm" : "")];
    const { group } = aboutOf(S.name);
    const others = WIDGETS.filter((name) => !aboutOf(name).design && name !== kindOf(S.name));
    const near = [
      ...others.filter((name) => aboutOf(name).group === group),
      ...others.filter((name) => aboutOf(name).group !== group),
    ];
    set.append(
      ...sizes.map((size, index) => {
        const cell = document.createElement("div");
        const widget = sample(near[index] ?? S.name);
        widget.classList.remove("widget-m", "widget-l");
        widget.classList.add(`widget-${size}`);
        cell.className = "scene-neighbor";
        cell.dataset["size"] = size;
        cell.inert = true;
        mirror(cell, resolve).sync(widget);
        return cell;
      }),
    );
  }

  // ---- Its size: as large as the screen allows, and never smaller than it is ----

  function fit() {
    const zoom = Number(scene.style.getPropertyValue("--zoom")) || 1;
    const box = set.getBoundingClientRect();
    const [width, height] = [box.width / zoom, box.height / zoom];
    if (!width || !height) return;
    const room = { width: scene.clientWidth - 48, height: scene.clientHeight - 48 };
    const most = 1.5;
    const next = Math.min(most, room.width / width, room.height / height);
    scene.style.setProperty("--zoom", String(Math.max(0.4, Math.floor(next * 20) / 20)));
  }
  const fitLater = later(fit, 60);
  new ResizeObserver(fit).observe(scene);

  function draw() {
    view.sync(S.widget);
    const size = sizeOf();
    press("size", size);
    stage.dataset["size"] = size || (getStyle(S.widget, "inline-size") ? "own" : "fill");
    grip.hidden = stage.dataset["size"] !== "own" || S.page.scene === "board";
    outline(null);
    drawBoard();
    fitLater();
    judge();
  }

  // ---- Its style and its theme ----

  const files = JSON.parse(find("#desk").dataset["files"] ?? "{}") as {
    styles: Record<string, string[]>;
    themes: Record<string, string>;
  };
  const sheets = styleLoader(files.styles);
  const worn = new Set<string>();
  function wearTheme(name: string) {
    const href = files.themes[name];
    if (!href || worn.has(name)) return;
    worn.add(name);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = judge;
    document.head.append(link);
  }
  function drawPage() {
    const { style, scene: where } = S.page;
    scene.dataset["style"] = style;
    scene.dataset["theme"] = themeName();
    scene.dataset["scene"] = where;
    wearTheme(S.page.theme);
    wearTheme((S.widget.getAttribute("data-theme") ?? "").replace(/-(light|dark)$/, ""));
    press("mode", modeOf());
    press("scene", where);
    find<HTMLSelectElement>("#page-theme").value = S.page.theme || "abgineh";
    grip.hidden = stage.dataset["size"] !== "own" || where === "board";
    drawBoard();
    void sheets.wear(style).then((on) => {
      if (on) judge();
    });
    fitLater();
  }

  // ---- A press on a piece opens what changes it ----

  function outline(node: Node | null) {
    const live = node && view.live(node);
    const element = live && isText(live) ? live.parentElement : live;
    hot.hidden = !(element instanceof Element) || element === view.root();
    if (hot.hidden || !(element instanceof Element)) return;
    const [box, room] = [element.getBoundingClientRect(), scene.getBoundingClientRect()];
    hot.hidden = box.width < 2;
    Object.assign(hot.style, {
      left: `${box.left - room.left - 4}px`,
      top: `${box.top - room.top - 4}px`,
      width: `${box.width + 8}px`,
      height: `${box.height + 8}px`,
    });
  }
  /** The piece of the widget under the pointer that has a field, or is in a row that has some. */
  function pieceAt(target: EventTarget | null): Node | null {
    for (let at = view.from(target as Node | null); at && at !== S.widget; at = at.parentNode)
      if (fields.has(at) || rowOf.has(at)) return at;
    return null;
  }
  stage.addEventListener(
    "click",
    (event) => {
      if (S.trial) return;
      event.preventDefault();
      event.stopPropagation();
      const piece = pieceAt(event.target);
      if (piece) reveal(piece);
    },
    { capture: true },
  );
  for (const type of ["pointerdown", "mousedown"])
    stage.addEventListener(
      type,
      (event) => {
        if (!S.trial) event.stopPropagation();
      },
      { capture: true },
    );
  stage.addEventListener("pointermove", (event) => {
    if (!S.trial && event.pointerType !== "touch") outline(pieceAt(event.target));
  });
  stage.addEventListener("pointerleave", () => {
    outline(null);
  });

  // ---- The corner that is pulled ----

  const remSize = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  const length = (value: number, most: number) =>
    `${Math.round(Math.max(9.75, Math.min(most, value)) * 4) / 4}rem`;
  function resize(width: number, height: number) {
    edit(
      () => {
        setStyle(S.widget, "inline-size", length(width, 46));
        setStyle(S.widget, "block-size", length(height, 34));
      },
      { key: "grip", look: true },
    );
  }
  const sizeNow = () =>
    ["inline-size", "block-size"].map((side) => Number.parseFloat(getStyle(S.widget, side))) as [
      number,
      number,
    ];
  grip.addEventListener("pointerdown", (event) => {
    const [width, height] = sizeNow();
    const zoom = Number(scene.style.getPropertyValue("--zoom")) || 1;
    event.preventDefault();
    grip.setPointerCapture(event.pointerId);
    const unit = remSize() * zoom;
    // The widget stands in the middle, so it grows to both sides.
    const move = (to: PointerEvent) => {
      resize(
        width + ((to.clientX - event.clientX) * 2) / unit,
        height + ((to.clientY - event.clientY) * 2) / unit,
      );
    };
    const pulling = new AbortController();
    const { signal } = pulling;
    grip.addEventListener("pointermove", move, { signal });
    for (const type of ["pointerup", "pointercancel"])
      grip.addEventListener(
        type,
        () => {
          pulling.abort();
          fit();
        },
        { signal },
      );
  });
  grip.addEventListener("keydown", ({ key }) => {
    const by = {
      ArrowRight: [0.5, 0],
      ArrowLeft: [-0.5, 0],
      ArrowDown: [0, 0.5],
      ArrowUp: [0, -0.5],
    }[key];
    if (!by) return;
    const [width, height] = sizeNow();
    resize(width + (by[0] ?? 0), height + (by[1] ?? 0));
  });

  return { draw, drawPage, judge, mend, outline, sheets };
}
