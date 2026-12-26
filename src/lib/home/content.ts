// What the home page says about Abgin, in one place: the styles, the themes, the links, and the sample numbers.

import { caspian } from "../themes/renamed";

export type StyleId = "standard" | "glass" | "neumorphism" | "clay" | "jelly" | "skeuo";

export interface HomeStyle {
  readonly id: StyleId;
  readonly name: string;
  /** The theme its scene wears. */
  readonly theme: ThemeId;
  readonly text: string;
}

export interface HomeTheme {
  /** The name in `data-theme`. Empty for Abgin's own colors, which are called `light` and `dark`. */
  readonly id: ThemeId | "";
  readonly name: string;
  readonly meaning: string;
}

export const themes = [
  { id: "zaferan", name: "Zaferan", meaning: "saffron" },
  { id: "zarin", name: "Zarin", meaning: "golden" },
  { id: "pesteh", name: "Pesteh", meaning: "pistachio" },
  { id: "sabzeh", name: "Sabzeh", meaning: "the new green of spring" },
  { id: "zomorrod", name: "Zomorrod", meaning: "emerald" },
  { id: "firuzeh", name: "Firuzeh", meaning: "turquoise" },
  { id: caspian, name: "Caspian", meaning: "the sea in the north" },
  { id: "lajevard", name: "Lajevard", meaning: "lapis lazuli" },
  { id: "", name: "Abgineh", meaning: "glass" },
  { id: "nilufar", name: "Nilufar", meaning: "water lily" },
  { id: "banafsheh", name: "Banafsheh", meaning: "violet" },
  { id: "sadaf", name: "Sadaf", meaning: "mother-of-pearl" },
  { id: "yalda", name: "Yalda", meaning: "the longest night" },
  { id: "arghavan", name: "Arghavan", meaning: "Judas tree blossom" },
  { id: "golab", name: "Golab", meaning: "rosewater" },
  { id: "mahtab", name: "Mahtab", meaning: "moonlight" },
  { id: "simin", name: "Simin", meaning: "silvery" },
  { id: "abnus", name: "Abnus", meaning: "ebony" },
  { id: "golnar", name: "Golnar", meaning: "pomegranate blossom" },
  { id: "kavir", name: "Kavir", meaning: "the desert" },
] as const;

export type ThemeId = Exclude<(typeof themes)[number]["id"], "">;

/** The value of `data-theme` for a theme by day or by night. */
export function themeName(id: ThemeId | "", mode: "light" | "dark"): string {
  return id ? `${id}-${mode}` : mode;
}

export const styles: readonly HomeStyle[] = [
  {
    id: "standard",
    name: "Standard",
    theme: "lajevard",
    text: "Flat color, clean edges, nothing extra. The quiet one that lets your words speak.",
  },
  {
    id: "glass",
    name: "Glass",
    theme: "banafsheh",
    text: "It bends whatever is behind it. Put something beautiful there.",
  },
  {
    id: "neumorphism",
    name: "Neumorphism",
    theme: "mahtab",
    text: "Everything is pressed from one soft sheet, and light from one side does the drawing.",
  },
  {
    id: "clay",
    name: "Clay",
    theme: "sadaf",
    text: "Thick, round and a little handmade. It squashes when you press it.",
  },
  {
    id: "jelly",
    name: "Jelly",
    theme: "nilufar",
    text: "Wet, deep and see-through. It wobbles, then settles.",
  },
  {
    id: "skeuo",
    name: "Skeuo",
    theme: "simin",
    text: "Knobs that turn, keys that click, lamps that light. Studio hardware, on a page.",
  },
];

export const links = {
  code: "https://github.com/abginlabs/abgin",
  npm: "https://www.npmjs.com/package/@abgin/css",
  sponsors: "/sponsors/",
  changelog: "/changelog/",
} as const;

/** The shortest way to a new app. It asks for the rest. */
export const createLine = "npm create @abgin@latest";

/** The ways to begin, as the keyboard types them. `short` is the label on a narrow screen. */
export function installs(version: string) {
  return [
    {
      label: "New app",
      short: "New",
      command: `${createLine} my-app -- --style clay`,
      note: "You get a small working app. Change the last word to open it in another style.",
    },
    {
      label: "Existing project",
      short: "Existing",
      command: 'npm install @abgin/css\nimport "@abgin/css/standard.css";',
      note: "Run the first line in your terminal and put the second in your main script.",
    },
    {
      label: "Tailwind",
      short: "Tailwind",
      command: 'npm install @abgin/tailwind\n@plugin "@abgin/tailwind";',
      note: "Run the first line in your terminal and put the second in your Tailwind stylesheet.",
    },
    {
      label: "No build step",
      short: "HTML",
      command: `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@abgin/abgin@${version}/dist/css/standard.css">`,
      note: "Put this one line in the head of your page and write HTML.",
    },
  ] as const;
}

/**
 * SAMPLE NUMBERS. They stand in until the framework is ready and we can measure the real ones. Every invented number
 * on the home page is in this object and nowhere else.
 */
export const sample = {
  /** The size of a page with nothing on it, and what each part adds, in KB. */
  size: {
    empty: 6,
    parts: [
      { name: "Buttons", kb: 2, chosen: true },
      { name: "Cards", kb: 1, chosen: true },
      { name: "Fields", kb: 3, chosen: true },
      { name: "Dialogs", kb: 3, chosen: false },
      { name: "Tabs", kb: 2, chosen: false },
      { name: "Sheets", kb: 3, chosen: false },
      { name: "Calendar", kb: 5, chosen: false },
      { name: "Data table", kb: 7, chosen: false },
      { name: "Glass style", kb: 8, chosen: false },
      { name: "Clay style", kb: 9, chosen: false },
    ],
  },
  /** Panes of the sponsors' window that are still dark. Each one lit stands for a sponsor. */
  darkPanes: 9,
} as const;
