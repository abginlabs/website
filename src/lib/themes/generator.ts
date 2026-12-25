// What the theme generator offers: the colors in groups of four, the dials, the looks of the fields, and the fonts. The
// page draws its controls from it, and the script reads them again by the same names.

export interface Color {
  readonly key: string;
  readonly label: string;
  readonly about: string;
}
export interface Bank {
  readonly name: string;
  readonly label: string;
  readonly colors: readonly [Color, Color, Color, Color];
}

const color = (key: string, label: string, about: string): Color => ({ key, label, about });

/** All colors of a theme, four at a time: one for each wheel. */
export const banks: readonly Bank[] = [
  {
    name: "brand",
    label: "Brand",
    colors: [
      color("primary", "Main", "Buttons, links, and what is chosen."),
      color("secondary", "Second", "A second color, for what is less important."),
      color("accent", "Accent", "Highlights and small touches."),
      color("base-100", "Page", "The page and its cards."),
    ],
  },
  {
    name: "status",
    label: "Status",
    colors: [
      color("info", "Info", "News and hints."),
      color("success", "Success", "What went well."),
      color("warning", "Warning", "What needs care."),
      color("error", "Error", "What went wrong."),
    ],
  },
  {
    name: "surface",
    label: "Surface",
    colors: [
      color("base-200", "Region", "Parts of the page set apart from it."),
      color("base-300", "Well", "Grooves, tracks, and empty places."),
      color("neutral", "Neutral", "Buttons and badges without a color of their own."),
      color("scrim", "Shade", "What dims the page behind a dialog."),
    ],
  },
  {
    name: "ink",
    label: "Ink",
    colors: [
      color("base-content", "Text", "Words on the page and on cards."),
      color("muted", "Quiet", "Notes and small labels."),
      color("border", "Line", "Lines around cards and fields."),
      color("border-strong", "Strong", "Lines that have to stand out."),
    ],
  },
  {
    name: "on-brand",
    label: "On brand",
    colors: [
      color("primary-content", "On main", "Words on the main color."),
      color("secondary-content", "On second", "Words on the second color."),
      color("accent-content", "On accent", "Words on the accent."),
      color("neutral-content", "On neutral", "Words on neutral."),
    ],
  },
  {
    name: "on-status",
    label: "On status",
    colors: [
      color("info-content", "On info", "Words on info."),
      color("success-content", "On success", "Words on success."),
      color("warning-content", "On warning", "Words on a warning."),
      color("error-content", "On error", "Words on an error."),
    ],
  },
];

export const colorOf = (key: string) =>
  banks.flatMap(({ colors }) => colors).find((one) => one.key === key);

/** The colors that Shuffle deals, so these can be kept. The other ones follow from them. */
export const dealt: readonly string[] = ["primary", "secondary", "accent", "base-100"];

/** How strong a color is at the rim of its wheel. Pages, lines and words need only a touch, so theirs is finer. */
export const rimOf = (key: string) =>
  /^base|^border|^muted|^neutral|^scrim|content$/.test(key) ? 0.08 : 0.26;

/** The pairs on the contrast screen: words, what they stand on, and the name below. */
export const pairs = [
  ["base-content", "base-100", "Text"],
  ["muted", "base-100", "Quiet"],
  ["primary-content", "primary", "Main"],
  ["secondary-content", "secondary", "Second"],
  ["accent-content", "accent", "Accent"],
  ["error-content", "error", "Error"],
] as const;

export interface Dial {
  readonly name: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
}
const dial = (name: string, label: string, min: number, max: number, step: number): Dial => ({
  name,
  label,
  min,
  max,
  step,
});

export const shapeDials = [
  dial("corners", "Corners", 0, 2, 0.05),
  dial("size", "Size", 0.8, 1.4, 0.04),
  dial("lines", "Lines", 1, 4, 1),
  dial("depth", "Depth", 0, 2, 0.1),
  dial("grain", "Grain", 0, 1, 0.05),
  dial("speed", "Speed", 0.8, 2, 0.1),
] as const;

export const fineDials = [
  dial("card-corners", "Card corners", 0, 3, 0.125),
  dial("control-corners", "Control corners", 0, 2, 0.0625),
  dial("mark-corners", "Mark corners", 0, 1, 0.0625),
  dial("control-size", "Control size", 0.2, 0.35, 0.01),
  dial("mark-size", "Mark size", 0.2, 0.35, 0.01),
  dial("space", "Space", 0.2, 0.35, 0.01),
  dial("strong-lines", "Strong lines", 1, 6, 1),
] as const;

export const glassDials = [
  dial("opacity", "Opacity", 0.2, 0.95, 0.05),
  dial("blur", "Blur", 0, 40, 1),
  dial("saturation", "Color", 1, 2.5, 0.1),
] as const;

export const fieldLooks = [
  ["box", "Box"],
  ["filled", "Filled"],
  ["outline", "Outline"],
  ["underline", "Underline"],
  ["ghost", "Ghost"],
  ["solo", "Solo"],
  ["solo-filled", "Solo filled"],
  ["solo-inverted", "Inverted"],
] as const;

export const fontParts = [
  ["text", "Text"],
  ["title", "Titles"],
  ["code", "Code"],
] as const;
export const fonts = [
  ["", "As the style has it"],
  ["system", "System"],
  ["rounded", "Rounded"],
  ["serif", "Serif"],
  ["mono", "Mono"],
] as const;

/** The pages of the Shape module. */
export const shapePages = [
  ["shape", "Shape"],
  ["fine", "Fine"],
  ["fields", "Fields"],
  ["type", "Type"],
  ["glass", "Glass"],
] as const;

/** The theme a first visit starts from: warm, so it is plain at once what is the desk and what is the theme. */
export const firstTheme = "zaferan";
