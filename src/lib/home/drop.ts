// One color in, a whole theme out. This is the framework's own theme file and its own function; the server writes the
// first color into the page with it, and the dial every color after that.
import tokens from "@abgin/css/tokens.json";
import { themeFromFile, type ModeColors } from "@abgin/css/theme-file";

export const firstHue = 28;

/** A few colors from one angle on the color wheel. */
export function colorsAt(hue: number) {
  const color = (lightness: number, chroma: number, turn = 0) =>
    `oklch(${lightness}% ${chroma} ${Math.round((hue + turn) % 360)})`;
  return {
    primary: color(60, 0.17),
    secondary: color(74, 0.12, 38),
    accent: color(84, 0.09, 74),
    "base-100": color(97.5, 0.014),
    "base-200": color(94, 0.03, 8),
    "base-300": color(89.5, 0.05, 18),
    "base-content": color(22, 0.05),
  } satisfies ModeColors;
}

const known = new Map<number, ReadonlyMap<string, string>>();

/**
 * The theme's settings by name, for the section itself. A style sheet of its own would make the browser work out the
 * whole page again for each step of the dial, thousands of elements instead of these few.
 */
export function themeAt(hue: number): ReadonlyMap<string, string> {
  let theme = known.get(hue);
  if (!theme) {
    const css = themeFromFile({ name: "drop", light: colorsAt(hue), dark: false }, tokens);
    const own = css.slice(css.lastIndexOf('[data-theme="drop"]'));
    theme = new Map(
      [...own.matchAll(/^\s*([\w-]+):(.*);$/gm)].map(([, name = "", value = ""]) => [name, value]),
    );
    known.set(hue, theme);
  }
  return theme;
}
