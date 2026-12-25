// Colors: people type, paste or pick any CSS color, and the code gets it as oklch(), as Abgin writes every color.

import { parseColor, type Oklch } from "@abgin/css/theme";

export { luminance, oklchToSrgb, srgbToOklch, type Rgb } from "./srgb";
export type { Oklch };

/** A number as people write it: no more digits than needed. */
export const num = (value: number, digits = 3): string => String(Number(value.toFixed(digits)));

/** The code of a color, such as oklch(52% 0.18 262), with its alpha when it has one. */
export const code = ({ l, c, h, alpha }: Oklch): string =>
  `oklch(${num(l * 100, 1)}% ${num(c)} ${num(h, 1)}${alpha < 1 ? ` / ${num(alpha, 2)}` : ""})`;

const WORDS = /^(inherit|currentcolor|initial|unset|revert.*)$/i;
const probe = document.createElement("i");
probe.hidden = true;

/** Any CSS color, or null when the text is none. A var() is read on the element it will stand on. */
export function read(text: string, on: Element = document.body): Oklch | null {
  const value = /^[\da-f]{3,8}$/i.test(text.trim()) ? `#${text.trim()}` : text.trim();
  if (!value) return null;
  let color = parseColor(value);
  if (!color) {
    if (!CSS.supports("color", value) || WORDS.test(value)) return null;
    on.append(probe);
    probe.style.color = "";
    probe.style.color = `oklch(from ${value} l c h / alpha)`;
    color = parseColor(getComputedStyle(probe).color);
    probe.remove();
  }
  // A gray has no hue. Left as it is, a tiny rest of one would jump around.
  return (
    color &&
    (color.c < 0.002 ? { ...color, c: 0, h: 0 } : { ...color, h: ((color.h % 360) + 360) % 360 })
  );
}

/** The color between several: the mean of their lightness, and of their place on the color circle. */
export function mean(colors: readonly Oklch[]): Oklch {
  const turn = Math.PI / 180;
  const share = (part: (color: Oklch) => number): number =>
    colors.reduce((sum, color) => sum + part(color), 0) / (colors.length || 1);
  const x = share(({ c, h }) => c * Math.cos(h * turn));
  const y = share(({ c, h }) => c * Math.sin(h * turn));
  return {
    l: share(({ l }) => l),
    c: Math.hypot(x, y),
    h: (Math.atan2(y, x) / turn + 360) % 360,
    alpha: 1,
  };
}
