// The little color arithmetic the desk needs beside the framework's own.
import { formatHex, formatOklch, parseColor, toOklch, type Oklch } from "@abgin/css/theme";
import { fit } from "./shuffle";

export { formatOklch, parseColor, toOklch, type Oklch };

/** The nearest color that a screen can show: as strong as it can be, with the same hue and lightness. */
export const fitTo = fit;
/** Whether a screen can show the color as it is. */
export const fits = (color: Oklch) => fit(color).c >= color.c - 0.002;

/** A color as a browser reports one that it mixed: "oklab(0.73 -0.001 -0.018)", or "oklch(0.73 0.018 266)". */
export function painted(color: string): Oklch {
  const [l = 0.5, a = 0, b = 0, alpha = 1] = (color.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number);
  if (!color.startsWith("oklab")) return parseColor(color) ?? { l: 0.5, c: 0, h: 0, alpha: 1 };
  return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360, alpha };
}

/** How much light a color gives off, from 0 to 1, as WCAG counts it. */
function light(color: Oklch) {
  const hex = formatHex(color);
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((at) => {
    const share = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** How far words stand out from what is behind them, from 1 to 21. */
export function contrast(words: Oklch, behind: Oklch) {
  const [dark = 0, bright = 0] = [light(words), light(behind)].sort((a, b) => a - b);
  return (bright + 0.05) / (dark + 0.05);
}
