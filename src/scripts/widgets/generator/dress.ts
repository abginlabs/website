// What a widget wears, whatever it shows: its ground, its shape, its shadow and shine, its letters. All of it is in the
// widget's own style and classes, as the guide of the widgets lists them, so reading it back needs no memory.

import { code, mean, num, read, type Oklch } from "./color";
import { getStyle, setAttr, setStyle, swapClass } from "./html";
import { SIZES } from "./parts";
import { brightness, colorsOf } from "./pictures";
import { tinted } from "./settings";
import { edit, S } from "./store";

export const style = (name: string): string => getStyle(S.widget, name);
export const put = (name: string, value: string | null): void => {
  setStyle(S.widget, name, value);
};
/** A change of the look; one that shows other controls says so. */
export const act = (key: string, run: () => void): void => {
  edit(run, { key, look: true });
};
export const turn = (run: () => void): void => {
  edit(run, { panel: true, look: true });
};
export const number = (text: string): number | null => (text ? Number.parseFloat(text) : null);
const BLUE = "oklch(52% 0.18 262)";
export const color = (): string => {
  const widget = document.querySelector("#stage .widget");
  return (
    style("--ab-widget-color") ||
    (widget && getComputedStyle(widget).getPropertyValue("--ab-widget-color").trim()) ||
    BLUE
  );
};

/* ---- Style: the page's, or one that the widget takes along to every page ---- */

export const setMaterial = (name: string): void => {
  turn(() => {
    S.page.style = name;
    if (S.widget.hasAttribute("data-style")) S.widget.setAttribute("data-style", name);
  });
};
export const holdMaterial = (on: boolean): void => {
  turn(() => {
    setAttr(S.widget, "data-style", on ? S.page.style : null);
  });
};

/* ---- Size ---- */

const OWN = { "inline-size": "22rem", "block-size": "14rem" };
export const sizeOf = (): string => SIZES.find((name) => S.widget.classList.contains(name)) ?? "";
export const setSize = (name: string): void => {
  turn(() => {
    swapClass(S.widget, SIZES, name || null);
    for (const [side, value] of Object.entries(OWN)) put(side, name ? null : value);
  });
};

/* ---- A gradient of one's own: linear-gradient(125deg in oklch, …) ---- */

export interface Stop {
  color: string;
  /** Where it stands, in percent; null leaves it to the browser. */
  at: number | null;
}
export interface Gradient {
  how: string;
  angle: number;
  /** The middle of a round one. */
  middle: [number, number];
  stops: Stop[];
}
const GRADIENT =
  /^(linear|radial|conic)-gradient\((?:(-?[\d.]+)deg|circle at ([\d.]+)% ([\d.]+)%|from (-?[\d.]+)deg) in oklch, (.*)\)$/;
/** The stops of a gradient: a comma inside a color ends none. */
const stopsIn = (text: string): Stop[] =>
  text.split(/,\s*(?![^(]*\))/).map((stop) => {
    const [, at] = /\s([\d.]+)%$/.exec(stop) ?? [];
    return { color: at ? stop.slice(0, stop.lastIndexOf(" ")) : stop, at: at ? Number(at) : null };
  });
export function gradient(): Gradient | null {
  const [, how = "", angle, right = "100", bottom = "0", from, stops = ""] =
    GRADIENT.exec(style("--ab-widget-bg")) ?? [];
  if (!how) return null;
  return {
    how,
    angle: Number(angle ?? from ?? 125),
    middle: [Number(right), Number(bottom)],
    stops: stopsIn(stops),
  };
}
export function gradientText({ how, angle, middle, stops }: Gradient): string {
  const way = {
    linear: `${angle}deg`,
    radial: `circle at ${middle.join("% ")}%`,
    conic: `from ${angle}deg`,
  }[how];
  return `${how}-gradient(${way ?? ""} in oklch, ${stops.map(({ color, at }) => (at === null ? color : `${color} ${at}%`)).join(", ")})`;
}
/** The tone behind the words: deep for light words, pale for dark ones. */
export const toneOf = ({ l, c, h }: Oklch, dark = l > 0.62): Oklch => ({
  l: dark ? Math.max(0.8, l) : Math.min(0.46, l),
  c: Math.min(c, 0.12),
  h,
  alpha: 1,
});
export function putGradient(made: Gradient): void {
  put("--ab-widget-bg", gradientText(made));
  put(
    "--ab-widget-color",
    code(toneOf(mean(made.stops.flatMap((stop) => read(stop.color) ?? [])))),
  );
}
const ready = (how: string, angle: number, ...colors: string[]): Gradient => ({
  how,
  angle,
  middle: [100, 0],
  stops: colors.map((color) => ({ color, at: null })),
});
export const READY: Readonly<Record<string, Gradient>> = {
  Dusk: ready("linear", 160, "oklch(36% 0.13 300)", "oklch(48% 0.18 5)", "oklch(50% 0.13 45)"),
  Sea: ready("linear", 125, "oklch(48% 0.09 195)", "oklch(40% 0.14 262)"),
  Peach: ready("linear", 125, "oklch(90% 0.08 75)", "oklch(79% 0.14 20)"),
  Mint: ready("linear", 145, "oklch(94% 0.06 160)", "oklch(82% 0.12 190)"),
  Candy: ready("linear", 115, "oklch(85% 0.1 350)", "oklch(82% 0.1 300)", "oklch(86% 0.08 230)"),
  Ember: ready("radial", 0, "oklch(50% 0.16 45)", "oklch(40% 0.16 20)", "oklch(26% 0.08 340)"),
  Aurora: ready(
    "conic",
    200,
    "oklch(44% 0.09 170)",
    "oklch(40% 0.15 285)",
    "oklch(46% 0.17 340)",
    "oklch(44% 0.09 170)",
  ),
  Night: ready("linear", 180, "oklch(20% 0.06 275)", "oklch(36% 0.13 295)"),
};
/* ---- A picture: its shade, then url(name) x% y% / cover. The last layer takes the place the widget gives it. ---- */

export const SIDES = [
  ["all", "All over"],
  ["below", "From below"],
  ["above", "From above"],
  ["start", "From the start"],
] as const;
export type Side = (typeof SIDES)[number][0];
export interface Picture {
  readonly name: string;
  readonly at: string;
  /** How strong the shade is where it is strongest, from 0 to 1. */
  readonly shade: number;
  readonly side: Side;
}
const URL_IN = /url\(([^)]+)\)(?:\s+([\d.]+% [\d.]+%))?/;
const SHADE_IN = /^linear-gradient\((?:(90)deg, )?(oklch\([^)]*\)), (oklch\([^)]*\))\)/;
export function picture(): Picture | null {
  const [, name, at = "50% 50%"] = URL_IN.exec(style("--ab-widget-bg")) ?? [];
  if (!name) return null;
  const [, across, first = "", second = ""] = SHADE_IN.exec(style("--ab-widget-bg")) ?? [];
  const [a, b] = [read(first)?.alpha ?? 0, read(second)?.alpha ?? 0];
  const side: Side = a === b ? "all" : across ? "start" : a < b ? "below" : "above";
  return { name: name.replace(/["']/g, ""), at, shade: Math.max(a, b), side };
}
/** The share of the shade that stays on its weak side. */
export const WEAK = 0.25;
export function putPicture({ name, at, shade, side }: Picture, tone: Oklch): void {
  const full = code({ ...tone, alpha: Math.max(0.001, shade) });
  const less = side === "all" ? full : code({ ...tone, alpha: Math.max(0.001, shade * WEAK) });
  const ends = side === "below" ? [less, full] : [full, less];
  const layer =
    shade > 0
      ? `linear-gradient(${[...(side === "start" ? ["90deg"] : []), ...ends].join(", ")}), `
      : "";
  put("--ab-widget-bg", `${layer}url(${name}) ${at} / cover, none`);
}
const NIGHT: Oklch = { l: 0.24, c: 0.04, h: 260, alpha: 1 };
export const tone = (): Oklch => read(style("--ab-widget-color")) ?? NIGHT;
export function retone(next: Oklch): void {
  put("--ab-widget-color", code(next));
  const now = picture();
  if (now) putPicture(now, next);
}
/** The shade grows until every word can be read. The page measures that once the picture is there. */
export const pending = { shade: false };
export const setShade = (shade: number, along = false): void => {
  edit(
    () => {
      const now = picture();
      if (now) putPicture({ ...now, shade }, tone());
    },
    { key: "shade", panel: true, look: true, along },
  );
};
export function usePicture(name: string): void {
  const side = picture()?.side ?? "all";
  put("--ab-widget-color", code(NIGHT));
  putPicture({ name, at: "50% 50%", shade: 0.2, side }, NIGHT);
  // The tone comes from the picture as soon as it is read: a bright one gets dark words, any other light ones.
  Promise.all([colorsOf(name), brightness(name)])
    .then(([[first], bright]) => {
      if (!first || picture()?.name !== name) return;
      pending.shade = true;
      const next = {
        l: bright > 0.42 ? 0.9 : 0.24,
        c: Math.min(first.c, 0.07),
        h: first.h,
        alpha: 1,
      };
      edit(
        () => {
          retone(next);
        },
        { key: "tone", panel: true, look: true, along: true },
      );
    })
    .catch(() => {
      // It isn't here, such as the picture of a pasted widget. The panel says so.
    });
}
/** Light or dark, as the page on the screen is. */
export const modeOf = (): "light" | "dark" => S.page.mode || "light";

/* ---- What the widget stands on: the page's look, a color, a gradient, a picture or a theme ---- */

export const GROUNDS = {
  page: "Page",
  color: "Color",
  sweep: "Sweep",
  glow: "Glow",
  gradient: "Gradient",
  picture: "Picture",
  theme: "Theme",
} as const;
export type Ground = keyof typeof GROUNDS;
export function ground(): Ground {
  if (!S.widget.hasAttribute("data-theme")) return "page";
  if (!tinted()) return "theme";
  if (picture()) return "picture";
  if (style("--ab-widget-bg")) return "gradient";
  return (
    (["sweep", "glow"] as const).find((name) => S.widget.classList.contains(`widget-${name}`)) ??
    "color"
  );
}
/** The color from before a picture, which gives the widget a quiet color of its own. */
let before = "";
/** Takes the ground away, and gives back what the widget keeps: its edge is written in another way on each. */
function bare(): () => void {
  const edge = readEdge();
  writeEdge(null);
  S.widget.classList.remove("widget-sweep", "widget-glow");
  S.widget.removeAttribute("data-sky");
  put("--ab-widget-bg", null);
  put("--ab-widget-turn", null);
  return () => {
    writeEdge(edge);
  };
}
export const setGround = (to: Ground): void => {
  turn(() => {
    const from = ground();
    const kept = (from === "picture" && before) || (from === "theme" ? BLUE : color());
    if (to === "picture") before = from === "page" || from === "theme" ? "" : kept;
    const finish = bare();
    if (to === "page" || to === "theme") {
      setAttr(
        S.widget,
        "data-theme",
        to === "page" ? null : `${S.page.theme || "zarin"}-${modeOf()}`,
      );
      for (const name of ["color", "plate", "gloss", "rim"]) put(`--ab-widget-${name}`, null);
    } else {
      S.widget.setAttribute("data-theme", "tint");
      put("--ab-widget-color", kept);
      if (to === "sweep" || to === "glow") S.widget.classList.add(`widget-${to}`);
      if (to === "picture") usePicture("lake.jpg");
      if (to === "gradient") {
        const first = read(kept) ?? { l: 0.52, c: 0.18, h: 262, alpha: 1 };
        putGradient(ready("linear", 125, code(first), code({ ...first, h: (first.h + 55) % 360 })));
      }
    }
    finish();
  });
};
/* ---- Shape: corners, room, edge, shadow and shine ---- */

export const WHITE = (alpha: number): string => code({ l: 1, c: 0, h: 0, alpha });
const BLACK = (alpha: number): string => code({ l: 0, c: 0, h: 0, alpha });

export interface Edge {
  readonly width: number;
  readonly color: string;
}
/** A colored widget has its edge as a ring inside, so a gradient reaches under it; any other has a border. */
export function readEdge(): Edge | null {
  const [, width, color = ""] =
    /^inset 0 0 0 ([\d.]+)px (.*)$/.exec(style("--ab-widget-rim")) ??
    /^([\d.]+)px solid (.*)$/.exec(style("border")) ??
    [];
  return width ? { width: Number(width), color } : null;
}
export function writeEdge(edge: Edge | null): void {
  put("--ab-widget-rim", null);
  put("border", null);
  if (!edge) return;
  const width = `${num(edge.width, 1)}px`;
  if (tinted()) put("--ab-widget-rim", `inset 0 0 0 ${width} ${edge.color}`);
  else put("border", `${width} solid ${edge.color}`);
}

export const SHADOW = /^(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px (-?[\d.]+)px (oklch\([^)]*\))$/;
const SOFT = `0px 10px 24px -10px ${BLACK(0.35)}`;
const DEEP = `0px 24px 44px -14px ${BLACK(0.5)}`;
export const SHADOWS = [
  ["", "As the style"],
  ["0 0 transparent", "None"],
  [SOFT, "Soft"],
  [DEEP, "Deep"],
  ["glow", "Glow"],
  ["hard", "Hard"],
] as const;
/** A glow and a hard shadow take the color of the widget. */
export function shadowOf(name: string): string {
  const base = read(color()) ?? NIGHT;
  if (name === "glow") return `0px 12px 36px -4px ${code({ ...base, alpha: 0.6 })}`;
  if (name === "hard")
    return `6px 6px 0px 0px ${code({ ...base, l: Math.max(0.15, base.l - 0.25), alpha: 1 })}`;
  return name;
}
export const SHINES: Readonly<Record<string, (strength: number) => string>> = {
  "As the style": () => "",
  None: () => "none",
  "Light from above": (a) => `linear-gradient(${WHITE(a)}, transparent 52%)`,
  "Light in the corner": (a) => `radial-gradient(75% 75% at 0% 0%, ${WHITE(a)}, transparent)`,
  "Shade below": (a) => `linear-gradient(transparent 42%, ${BLACK(a)})`,
  Reflection: (a) => `linear-gradient(118deg, transparent 55%, ${WHITE(a)} 55.4%, transparent 82%)`,
  "Soft edge": (a) => `radial-gradient(farthest-side, transparent 72%, ${BLACK(a)})`,
};
/* ---- Letters ---- */

const ROUNDED = 'ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif';
const SERIF = 'ui-serif, "New York", Georgia, serif';
export const FONTS = [
  ["", "The page's"],
  ["system-ui, sans-serif", "System"],
  [ROUNDED, "Rounded"],
  [SERIF, "Serif"],
  ["ui-monospace, Menlo, Consolas, monospace", "Same width"],
  ["own", "Another font"],
] as const;
/* ---- Surprise me ---- */

const between = (from: number, to: number): number => from + Math.random() * (to - from);
function any<T>(items: readonly [T, ...T[]]): T {
  return items[Math.floor(Math.random() * items.length)] ?? items[0];
}
/** Lightness in percent, and strength. Deep and light ones come twice as often as pale and very deep ones. */
const DEEP_TONE = [43, 53, 0.15, 0.21] as const;
const LIGHT_TONE = [76, 88, 0.12, 0.17] as const;
const TONES = [
  DEEP_TONE,
  DEEP_TONE,
  LIGHT_TONE,
  LIGHT_TONE,
  [92, 95, 0.035, 0.05],
  [26, 36, 0.08, 0.14],
] as const;
/** Deep yellow and olive look muddy, so a deep widget keeps all of its colors out of that range. */
const muddy = (hue: number): boolean =>
  ((hue % 360) + 360) % 360 > 42 && ((hue % 360) + 360) % 360 < 138;
function surpriseColor(): void {
  for (const name of [
    "--ab-widget-plate",
    "--ab-widget-quiet",
    "--ab-color-base-content",
    "--ab-color-primary",
  ])
    put(name, null);
  put("--ab-card-bg", null);
  const finish = bare();
  S.widget.setAttribute("data-theme", "tint");
  finish();
  const how = any(["sweep", "sweep", "glow", "glow", "color", "gradient"]);
  if (how === "gradient") {
    const all = Object.values(READY);
    const made = all[Math.floor(Math.random() * all.length)];
    if (made) {
      putGradient(made);
      return;
    }
  }
  const [dark, light, weak, strong] = any(TONES);
  let [hue, step] = [0, 0];
  do {
    hue = Math.round(between(0, 360));
    step = Math.round(between(25, 95)) * any([1, -1]);
  } while (light < 60 && [0, 0.5, 1, -0.3, -0.6].some((share) => muddy(hue + step * share)));
  put(
    "--ab-widget-color",
    code({ l: between(dark, light) / 100, c: between(weak, strong), h: hue, alpha: 1 }),
  );
  if (how === "color") return;
  S.widget.classList.add(how === "glow" ? "widget-glow" : "widget-sweep");
  put("--ab-widget-turn", String(step));
}
export const surprise = (): void => {
  turn(() => {
    if (!S.locks.has("color")) surpriseColor();
    if (!S.locks.has("material")) {
      S.page.style = any([
        "standard",
        "jelly",
        "jelly",
        "clay",
        "clay",
        "glass",
        "skeuo",
        "neumorphism",
      ]);
      if (S.widget.hasAttribute("data-style")) S.widget.setAttribute("data-style", S.page.style);
    }
    if (!S.locks.has("shape")) {
      put("--ab-card-radius", any(["", "", "", "1rem", "1.75rem", "2.25rem", "2.5rem"]));
      put("--ab-card-depth", null);
      put("--ab-widget-gloss", null);
    }
    if (!S.locks.has("letters")) put("font-family", any(["", "", "", ROUNDED, SERIF]));
  });
};
