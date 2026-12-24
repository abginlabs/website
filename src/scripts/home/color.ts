// The pictures on this page are drawn by the graphics card, which only knows red, green and blue. Their colors are
// written in OKLCH like every other color in Abgin, and turned into light here.

/** Lightness from 0 to 1, chroma, and hue in degrees. */
export type Oklch = readonly [lightness: number, chroma: number, hue: number];
export type Vector = [number, number, number];

export function oklab([lightness, chroma, hue]: Oklch): Vector {
  const angle = (hue * Math.PI) / 180;
  return [lightness, chroma * Math.cos(angle), chroma * Math.sin(angle)];
}

/** Red, green and blue as amounts of light. */
export function light([lightness, a, b]: Vector): Vector {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb: Vector = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return rgb.map((channel) => Math.max(0, channel)) as Vector;
}

/** The same color the way a screen stores it. */
function encode(channel: number) {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

/**
 * Replaces the colors in a shader with numbers the graphics card understands: `oklch(l, c, h)` becomes a color as the
 * screen stores it, `light(l, c, h)` the same color as an amount of light.
 */
export function shaderColors(source: string) {
  return source.replace(
    /\b(oklch|light)\(([\d.]+), ([\d.]+), ([\d.]+)\)/g,
    (_, kind: string, l: string, c: string, h: string) => {
      const channels = light(oklab([Number(l), Number(c), Number(h)]));
      const values = kind === "light" ? channels : channels.map(encode);
      return `vec3(${values.map((value) => value.toFixed(5)).join(", ")})`;
    },
  );
}
