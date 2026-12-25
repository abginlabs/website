// Shuffle: each press deals a new theme from a mood, the way a designer would. It is the same code as in the
// framework's own theme builder (apps/playground/src/theme-shuffle.ts): a change there belongs here too.
//
// A mood sets the page and the colors together, in light and in dark: how bright and how tinted the page is, which hues lead, and how
// the shape feels. The colors follow known hue relations: one leads, one supports, one surprises. What is locked stays
// as it is, and the rest is chosen around it. The engine still has the last word on readability: the builder settles
// what it deals against the engine, so the readability line never asks for a fix after a shuffle.

import { formatHex, formatOklch, parseColor, type Oklch } from "@abgin/css/theme";
import type { FieldLook } from "@abgin/css/theme-file";

export type Mode = "light" | "dark";
type Range = readonly [number, number];
type Ink = { readonly l: Range; readonly c: Range };
/** A page: how light, how much color, and its hue, as a range or as a turn from the leading hue. */
interface Page {
  readonly l: Range;
  readonly c: Range;
  readonly h?: Range;
  readonly turn?: Range;
}
type Harmony = "neighbors" | "opposite" | "split" | "three-way";

export interface Mood {
  readonly id: string;
  readonly label: string;
  /** The hues the leading color comes from; none means any hue. */
  readonly lead?: readonly Range[];
  readonly harmonies: readonly Harmony[];
  readonly page: Readonly<Record<Mode, Page>>;
  /** How light and how strong each color is in each mode; what a mood leaves out comes from INK. */
  readonly ink?: Partial<Record<Mode, Partial<Record<"lead" | "support" | "surprise", Ink>>>>;
  /**
   * The shape: corners, lines and depth, and the looks of the fields it deals from, the likelier ones named more
   * often. Most moods keep to box, filled and outline.
   */
  readonly shape: {
    readonly corners: Range;
    readonly lines: readonly number[];
    readonly depth: Range;
    readonly fields: readonly FieldLook[];
  };
}

const INK: Record<Mode, Record<"lead" | "support" | "surprise", Ink>> = {
  light: {
    lead: { l: [0.48, 0.58], c: [0.15, 0.2] },
    support: { l: [0.5, 0.6], c: [0.08, 0.12] },
    surprise: { l: [0.64, 0.74], c: [0.14, 0.19] },
  },
  dark: {
    lead: { l: [0.7, 0.78], c: [0.13, 0.17] },
    support: { l: [0.74, 0.8], c: [0.07, 0.1] },
    surprise: { l: [0.78, 0.85], c: [0.11, 0.15] },
  },
};

/** The moods Shuffle deals from. Each gives a different theme every time, inside its ranges. */
export const MOODS: readonly Mood[] = [
  {
    id: "clean-white",
    label: "Clean white",
    harmonies: ["split", "opposite", "neighbors"],
    page: {
      light: { l: [0.99, 0.997], c: [0, 0.004], turn: [0, 0] },
      dark: { l: [0.17, 0.19], c: [0.004, 0.01], turn: [0, 0] },
    },
    ink: { light: { lead: { l: [0.45, 0.55], c: [0.18, 0.23] } } },
    shape: {
      corners: [0.5, 0.9],
      lines: [1],
      depth: [0.6, 1],
      fields: ["box", "box", "outline", "filled"],
    },
  },
  {
    id: "warm-paper",
    label: "Warm paper",
    lead: [
      [20, 50],
      [350, 365],
    ],
    harmonies: ["neighbors", "split"],
    page: {
      light: { l: [0.955, 0.972], c: [0.02, 0.032], h: [75, 92] },
      dark: { l: [0.21, 0.24], c: [0.018, 0.028], h: [50, 70] },
    },
    ink: {
      light: {
        lead: { l: [0.46, 0.54], c: [0.13, 0.17] },
        support: { l: [0.46, 0.54], c: [0.06, 0.09] },
      },
    },
    shape: {
      corners: [0.25, 0.5],
      lines: [1],
      depth: [0.4, 0.7],
      fields: ["box", "filled", "filled", "underline"],
    },
  },
  {
    id: "cool-mist",
    label: "Cool mist",
    lead: [[228, 262]],
    harmonies: ["neighbors", "split"],
    page: {
      light: { l: [0.955, 0.972], c: [0.014, 0.024], h: [215, 235] },
      dark: { l: [0.2, 0.23], c: [0.03, 0.045], h: [250, 262] },
    },
    shape: {
      corners: [0.8, 1.2],
      lines: [1],
      depth: [0.6, 0.9],
      fields: ["filled", "filled", "box", "outline"],
    },
  },
  {
    id: "pastel",
    label: "Soft pastel",
    harmonies: ["three-way", "split", "neighbors"],
    page: {
      light: { l: [0.945, 0.962], c: [0.026, 0.04], turn: [-40, 40] },
      dark: { l: [0.22, 0.25], c: [0.03, 0.045], turn: [-20, 20] },
    },
    ink: {
      light: {
        lead: { l: [0.42, 0.5], c: [0.13, 0.17] },
        surprise: { l: [0.56, 0.64], c: [0.12, 0.16] },
      },
    },
    shape: {
      corners: [1.2, 1.8],
      lines: [1],
      depth: [0.8, 1.2],
      fields: ["filled", "filled", "box", "solo-filled"],
    },
  },
  {
    id: "sunny",
    label: "Sunny",
    lead: [
      [30, 45],
      [180, 200],
    ],
    harmonies: ["opposite"],
    page: {
      light: { l: [0.965, 0.98], c: [0.03, 0.045], h: [92, 102] },
      dark: { l: [0.21, 0.24], c: [0.02, 0.03], h: [60, 80] },
    },
    ink: {
      light: {
        lead: { l: [0.52, 0.58], c: [0.13, 0.17] },
        surprise: { l: [0.66, 0.72], c: [0.12, 0.15] },
      },
    },
    shape: {
      corners: [1, 1.5],
      lines: [1],
      depth: [0.7, 1.1],
      fields: ["box", "filled", "outline", "solo"],
    },
  },
  {
    id: "quiet-gray",
    label: "Quiet gray",
    harmonies: ["opposite", "split"],
    page: {
      light: { l: [0.935, 0.955], c: [0, 0.006], turn: [0, 0] },
      dark: { l: [0.2, 0.22], c: [0, 0.006], turn: [0, 0] },
    },
    ink: {
      light: {
        lead: { l: [0.38, 0.46], c: [0.04, 0.07] },
        support: { l: [0.5, 0.58], c: [0.02, 0.04] },
        surprise: { l: [0.6, 0.7], c: [0.19, 0.24] },
      },
      dark: {
        lead: { l: [0.76, 0.82], c: [0.03, 0.06] },
        support: { l: [0.7, 0.76], c: [0.02, 0.04] },
        surprise: { l: [0.74, 0.82], c: [0.16, 0.2] },
      },
    },
    shape: {
      corners: [0.15, 0.45],
      lines: [1],
      depth: [0.3, 0.6],
      fields: ["box", "box", "outline", "underline"],
    },
  },
  {
    id: "forest",
    label: "Forest",
    lead: [
      [50, 75],
      [185, 205],
    ],
    harmonies: ["split", "neighbors"],
    page: {
      light: { l: [0.95, 0.968], c: [0.016, 0.028], h: [135, 155] },
      dark: { l: [0.2, 0.23], c: [0.025, 0.04], h: [150, 165] },
    },
    ink: { light: { lead: { l: [0.46, 0.54], c: [0.11, 0.15] } } },
    shape: {
      corners: [0.4, 0.8],
      lines: [1],
      depth: [0.5, 0.9],
      fields: ["box", "filled", "outline"],
    },
  },
  {
    id: "wine",
    label: "Wine",
    lead: [[345, 365]],
    harmonies: ["split", "neighbors"],
    page: {
      light: { l: [0.958, 0.972], c: [0.016, 0.026], h: [350, 368] },
      dark: { l: [0.19, 0.22], c: [0.035, 0.05], h: [350, 362] },
    },
    ink: { light: { lead: { l: [0.42, 0.5], c: [0.15, 0.19] } } },
    shape: {
      corners: [0.3, 0.7],
      lines: [1],
      depth: [0.6, 1],
      fields: ["box", "outline", "underline"],
    },
  },
  {
    id: "ink-blue",
    label: "Ink blue",
    lead: [[262, 290]],
    harmonies: ["opposite", "split"],
    page: {
      light: { l: [0.972, 0.986], c: [0.008, 0.016], h: [250, 268] },
      dark: { l: [0.18, 0.21], c: [0.035, 0.05], h: [258, 270] },
    },
    shape: {
      corners: [0.3, 0.7],
      lines: [1, 2],
      depth: [0.5, 0.9],
      fields: ["outline", "outline", "box", "underline"],
    },
  },
  {
    id: "lavender-dusk",
    label: "Lavender dusk",
    lead: [[290, 320]],
    harmonies: ["opposite", "split", "three-way"],
    page: {
      light: { l: [0.955, 0.97], c: [0.02, 0.034], h: [292, 310] },
      dark: { l: [0.2, 0.23], c: [0.035, 0.05], h: [292, 305] },
    },
    shape: {
      corners: [0.9, 1.4],
      lines: [1],
      depth: [0.7, 1.1],
      fields: ["filled", "box", "solo-filled"],
    },
  },
  {
    id: "sand-and-sea",
    label: "Sand and sea",
    lead: [[215, 240]],
    harmonies: ["opposite", "split"],
    page: {
      light: { l: [0.955, 0.97], c: [0.022, 0.034], h: [75, 88] },
      dark: { l: [0.2, 0.23], c: [0.025, 0.04], h: [215, 230] },
    },
    shape: {
      corners: [0.7, 1.1],
      lines: [1],
      depth: [0.5, 0.9],
      fields: ["filled", "box", "outline"],
    },
  },
  {
    id: "coffee",
    label: "Coffee",
    lead: [
      [45, 70],
      [160, 185],
    ],
    harmonies: ["opposite", "neighbors"],
    page: {
      light: { l: [0.95, 0.965], c: [0.012, 0.022], h: [60, 75] },
      dark: { l: [0.2, 0.23], c: [0.02, 0.032], h: [50, 65] },
    },
    ink: {
      light: {
        lead: { l: [0.44, 0.52], c: [0.09, 0.13] },
        support: { l: [0.46, 0.54], c: [0.06, 0.09] },
      },
    },
    shape: {
      corners: [0.4, 0.8],
      lines: [1],
      depth: [0.6, 1],
      fields: ["box", "filled", "underline"],
    },
  },
  {
    id: "bold-night",
    label: "Bold",
    harmonies: ["three-way", "opposite"],
    page: {
      light: { l: [0.982, 0.994], c: [0.004, 0.01], turn: [-10, 10] },
      dark: { l: [0.15, 0.17], c: [0.012, 0.02], turn: [-10, 10] },
    },
    ink: {
      light: {
        lead: { l: [0.5, 0.58], c: [0.22, 0.27] },
        surprise: { l: [0.68, 0.76], c: [0.16, 0.2] },
      },
      dark: {
        lead: { l: [0.7, 0.76], c: [0.17, 0.22] },
        surprise: { l: [0.8, 0.86], c: [0.14, 0.18] },
      },
    },
    shape: {
      corners: [0.2, 0.6],
      lines: [2],
      depth: [1.1, 1.5],
      fields: ["outline", "box", "filled", "solo-inverted"],
    },
  },
];

// ---- Color helpers: OKLCH, the gamut a screen shows, and how far apart two colors look ----

const wrap = (h: number): number => ((h % 360) + 360) % 360;
const linear = (c: Oklch): [number, number, number] => {
  const a = c.c * Math.cos((c.h * Math.PI) / 180);
  const b = c.c * Math.sin((c.h * Math.PI) / 180);
  const l = (c.l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (c.l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (c.l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
};
/** The color with as much of its chroma as a screen can show, hue and lightness kept. */
export function fit(color: Oklch): Oklch {
  let c = color.c;
  while (c > 0 && linear({ ...color, c }).some((v) => v < -0.0005 || v > 1.0005)) c -= 0.004;
  return { ...color, c: Math.max(0, c) };
}
/** How far apart two colors look (OKLab distance). */
export function apart(x: Oklch, y: Oklch): number {
  const ax = x.c * Math.cos((x.h * Math.PI) / 180);
  const bx = x.c * Math.sin((x.h * Math.PI) / 180);
  const ay = y.c * Math.cos((y.h * Math.PI) / 180);
  const by = y.c * Math.sin((y.h * Math.PI) / 180);
  return Math.hypot(x.l - y.l, ax - ay, bx - by);
}
/** How far apart two hues are, around the wheel. */
export const hueGap = (a: number, b: number): number => {
  const d = Math.abs(wrap(a) - wrap(b));
  return Math.min(d, 360 - d);
};
/** A dealt color as the theme keeps it: oklch(), inside what a screen shows. */
const oklch = (color: Oklch): string => formatOklch({ ...fit(color), h: wrap(color.h), alpha: 1 });

// ---- Dealing ----

export type DealtColors = Record<"primary" | "secondary" | "accent" | "base-100", string>;
export interface Dealt {
  readonly mood: Mood;
  readonly hue: number;
  readonly colors: Partial<Record<Mode, DealtColors>>;
  readonly shape?: {
    radius: Record<string, string>;
    border: Record<string, string>;
    depth: number;
    field: FieldLook;
  };
}
export interface DealInput {
  /** The modes the theme has. */
  readonly modes: readonly Mode[];
  /** The mode on screen: a locked page is matched to a mood in this one. */
  readonly shown: Mode;
  /** What the theme has now, per mode, for the locked colors. */
  readonly current: Partial<Record<Mode, Readonly<Record<string, string>> | undefined>>;
  /** Locked: any of primary, secondary, accent, base-100 and shape. */
  readonly locked: ReadonlySet<string>;
  /** The last deal, so the next one is a different mood with a different leading hue. */
  readonly last?: { mood: string; hue: number };
  /** The status colors (info, success, warning, error) per mode, which the main colors must not look like. */
  readonly status: Readonly<Record<Mode, readonly Oklch[]>>;
  readonly random?: () => number;
}

const ROLE_KEYS = ["primary", "secondary", "accent"] as const;
type RoleKey = (typeof ROLE_KEYS)[number];
const PART: Record<RoleKey, "lead" | "support" | "surprise"> = {
  primary: "lead",
  secondary: "support",
  accent: "surprise",
};

/** Where support and surprise sit from the leading hue, for each relation. */
function turns(harmony: Harmony, r: () => number): { support: number; surprise: number } {
  const jitter = (n: number): number => (r() - 0.5) * 2 * n;
  const side = r() < 0.5 ? 1 : -1;
  switch (harmony) {
    case "neighbors":
      return { support: side * (35 + jitter(8)), surprise: -side * (70 + jitter(15)) };
    case "opposite":
      return { support: 180 + jitter(15), surprise: side * (40 + jitter(10)) };
    case "split":
      return { support: side * (150 + jitter(8)), surprise: -side * (150 + jitter(8)) };
    case "three-way":
      return { support: side * (120 + jitter(8)), surprise: -side * (120 + jitter(8)) };
  }
}

/**
 * A new theme, dealt from a mood. Tries until the main colors look apart from each other and from the status colors,
 * and the mood and leading hue differ from the last deal; returns the best it found.
 */
export function deal(input: DealInput): Dealt {
  const r = input.random ?? Math.random;
  const pick = ([a, b]: Range): number => a + (b - a) * r();
  const one = <T>(list: readonly T[]): T => list[Math.floor(r() * list.length)] as T;
  /** A locked color, from this mode or else from the other one. */
  const lockedColor = (key: string, mode: Mode): Oklch | null => {
    if (!input.locked.has(key)) return null;
    const value =
      input.current[mode]?.[key] ?? input.current[mode === "light" ? "dark" : "light"]?.[key];
    return value ? parseColor(value) : null;
  };

  // A locked page picks the moods whose page is nearest it; otherwise any mood but the last one.
  let moods = MOODS.filter((m) => m.id !== input.last?.mood);
  const page = lockedColor("base-100", input.shown);
  if (page) {
    const near = (m: Mood): number => {
      const p = m.page[input.shown];
      return (
        Math.abs((p.l[0] + p.l[1]) / 2 - page.l) * 4 + Math.abs((p.c[0] + p.c[1]) / 2 - page.c) * 10
      );
    };
    moods = [...moods].sort((a, b) => near(a) - near(b)).slice(0, 4);
  }

  let best: { dealt: Dealt; score: number } | null = null;
  // One mood per press, so every mood comes up as often; only when it can't fit after a while, another one.
  let mood = one(moods);
  for (let attempt = 0; attempt < 60; attempt++) {
    if (attempt && attempt % 15 === 0) mood = one(moods);
    const harmony = one(mood.harmonies);
    const t = turns(harmony, r);
    // The leading hue: from a locked color when there is one, else from the mood.
    const fromLock = ROLE_KEYS.map((key) => [key, lockedColor(key, input.shown)] as const).find(
      ([, c]) => c,
    );
    let hue: number;
    if (fromLock) {
      const [key, color] = fromLock;
      hue = wrap(
        (color?.h ?? 0) - (key === "secondary" ? t.support : key === "accent" ? t.surprise : 0),
      );
    } else hue = wrap(mood.lead ? pick(one(mood.lead)) : r() * 360);
    const hues: Record<RoleKey, number> = {
      primary: hue,
      secondary: hue + t.support,
      accent: hue + t.surprise,
    };

    const colors: Partial<Record<Mode, DealtColors>> = {};
    let score = 0;
    for (const mode of input.modes) {
      const made = {} as DealtColors;
      const shown: Partial<Record<RoleKey, Oklch>> = {};
      // A locked color stays exactly where this mode has it; where only the other mode has it, its hue stays.
      const own = (key: string): string | undefined =>
        input.locked.has(key) ? input.current[mode]?.[key] : undefined;
      for (const key of ROLE_KEYS) {
        const kept = own(key);
        const locked = lockedColor(key, mode);
        const ink = mood.ink?.[mode]?.[PART[key]] ?? INK[mode][PART[key]];
        const color =
          (kept ? parseColor(kept) : null) ??
          fit({ l: pick(ink.l), c: pick(ink.c), h: wrap(locked ? locked.h : hues[key]), alpha: 1 });
        shown[key] = color;
        made[key] = kept ?? oklch(color);
      }
      const keptPage = own("base-100");
      const lockedPage = lockedColor("base-100", mode);
      const p = mood.page[mode];
      const pageHue = lockedPage
        ? lockedPage.h
        : p.h
          ? pick(p.h)
          : hue + (p.turn ? pick(p.turn) : 0);
      // Olive and khaki pages look muddy: between yellow and green a page keeps only a hint of color.
      const muddy = hueGap(pageHue, 108) < 25;
      const pageChroma = muddy ? Math.min(pick(p.c), mode === "dark" ? 0.012 : 0.02) : pick(p.c);
      made["base-100"] =
        keptPage ?? oklch({ l: pick(p.l), c: pageChroma, h: wrap(pageHue), alpha: 1 });
      colors[mode] = made;
      // The page changes with the theme: not a near copy of the one on screen.
      const before = input.current[mode]?.["base-100"];
      const was = before && !keptPage ? parseColor(before) : null;
      const now = parseColor(made["base-100"]);
      if (was && now) score = Math.min(score, apart(was, now) - 0.02);
      // Apart: the three main colors from each other, and from the status colors.
      const main = ROLE_KEYS.map((key) => shown[key] as Oklch);
      for (let i = 0; i < main.length; i++)
        for (let j = i + 1; j < main.length; j++)
          score = Math.min(score, apart(main[i] as Oklch, main[j] as Oklch) - 0.09);
      for (const color of main)
        for (const status of input.status[mode])
          score = Math.min(score, apart(color, status) - 0.06);
    }
    if (input.last && !fromLock) score = Math.min(score, (hueGap(hue, input.last.hue) - 45) / 400);

    const shape = input.locked.has("shape")
      ? undefined
      : ((): Dealt["shape"] => {
          const box = Math.round(pick(mood.shape.corners) * 20) / 20;
          return {
            radius: {
              small: `${String(Math.round(box * 0.25 * 1000) / 1000)}rem`,
              control: `${String(Math.round(box * 0.5 * 1000) / 1000)}rem`,
              box: `${String(box)}rem`,
            },
            border: { width: `${String(one(mood.shape.lines))}px` },
            depth: Math.round(pick(mood.shape.depth) * 10) / 10,
            field: one(mood.shape.fields),
          };
        })();
    const dealt: Dealt = { mood, hue, colors, ...(shape ? { shape } : {}) };
    if (!best || score > best.score) best = { dealt, score };
    if (score >= 0) break;
  }
  return (best as { dealt: Dealt }).dealt;
}

// ---- Settling against the engine ----

/** Six hex digits, only to compare two colors the way a screen shows them; never kept or shown. */
export const hexOf = (value: string | undefined): string => {
  const color = value ? parseColor(value) : null;
  return color ? formatHex(color).slice(0, 7).toLowerCase() : "";
};

/** What settle needs from the engine: each mode's worked-out values. */
export interface Resolved {
  readonly modes: Partial<
    Record<Mode, { readonly values: ReadonlyMap<string, string> } | undefined>
  >;
}

/**
 * The colors a theme gives, moved to where the engine puts them so they read at 4.5:1, until the engine leaves them
 * as they are. Returns how many rounds that took, or -1 if it still moves them after four.
 */
export function settle(
  colors: Partial<Record<Mode, Record<string, string> | undefined>>,
  resolve: () => Resolved,
): number {
  for (let round = 0; round < 4; round++) {
    const resolved = resolve();
    let moved = false;
    for (const mode of ["light", "dark"] as const) {
      const given = colors[mode];
      const values = resolved.modes[mode]?.values;
      if (!given || !values) continue;
      for (const [key, value] of Object.entries(given)) {
        const now = values.get(`--ab-color-${key}`);
        if (now === undefined || hexOf(now) === hexOf(value)) continue;
        const color = parseColor(now);
        if (color) given[key] = formatOklch(color);
        moved = true;
      }
    }
    if (!moved) return round;
  }
  return -1;
}
