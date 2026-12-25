// What the workbench of the widget generator offers. The page draws its controls from it, and the script reads them
// again by the same names. Nothing here knows a widget: what one of them offers is in its own file in `about`.

export const grounds = [
  ["page", "Page"],
  ["color", "Color"],
  ["sweep", "Sweep"],
  ["glow", "Glow"],
  ["gradient", "Gradient"],
  ["picture", "Picture"],
  ["theme", "Theme"],
] as const;

/** Colors to start from, around the circle. */
export const inks = [
  ["Raspberry", "oklch(52% 0.2 355)"],
  ["Red", "oklch(55% 0.2 25)"],
  ["Orange", "oklch(72% 0.17 52)"],
  ["Yellow", "oklch(88% 0.148 88)"],
  ["Lime", "oklch(86% 0.17 125)"],
  ["Green", "oklch(48% 0.12 155)"],
  ["Teal", "oklch(45% 0.085 200)"],
  ["Sky", "oklch(80% 0.1 225)"],
  ["Blue", "oklch(50% 0.19 258)"],
  ["Violet", "oklch(48% 0.2 295)"],
  ["Pink", "oklch(79% 0.15 355)"],
  ["Lilac", "oklch(94.5% 0.035 300)"],
  ["Sand", "oklch(90% 0.05 85)"],
  ["Night", "oklch(28% 0.06 270)"],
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

export const shapePages = [
  ["shape", "Shape"],
  ["light", "Light"],
  ["letters", "Letters"],
  ["parts", "Parts"],
] as const;
export const knobs = [
  dial("corners", "Corners", 0, 4, 0.125),
  dial("room", "Room", 0.5, 3, 0.125),
  dial("edge", "Edge", 0, 10, 0.5),
  dial("shadow", "Shadow", 0, 100, 5),
  dial("lift", "Lift", 0, 40, 1),
  dial("shine", "Shine", 0, 80, 5),
] as const;
export const lightDials = [
  dial("sideways", "Sideways", -40, 40, 1),
  dial("softness", "Softness", 0, 80, 1),
  dial("spread", "Spread", -30, 30, 1),
] as const;
export const letterDials = [
  dial("title", "Title", 0.6875, 2, 0.0625),
  dial("value", "Value", 0.75, 7, 0.0625),
  dial("note", "Note", 0.6875, 1.5, 0.0625),
  dial("weight", "Weight", 300, 900, 100),
] as const;

/** The colors of single parts, which follow from the ground until somebody sets them. */
export const parts = [
  ["--ab-color-base-content", "Words"],
  ["--ab-widget-quiet", "Quiet words"],
  ["--ab-color-primary", "Lines and buttons"],
  ["plate", "Behind badges"],
] as const;

export const scenes = [
  { value: "page", label: "On your page", icon: "file" },
  { value: "wall", label: "On a photo", icon: "image" },
  { value: "board", label: "Among other widgets", icon: "grid" },
] as const;
