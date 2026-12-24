// Small drawing kit for the year scenes. Every object stands on the point 0,0 and grows upward.
export const RADIUS = 1320;
export const round = (n: number) => Number(n.toFixed(1));
/** Gives `rnd()` from 0 to 1, `rnd(max)`, or `rnd(from, to)`, the same numbers every time. */
export type Random = (a?: number, b?: number) => number;
export const seed = (s: number): Random => {
  let v = s;
  return (a = 1, b) => {
    v = (v * 16807) % 2147483647;
    const r = v / 2147483647;
    return b === undefined ? r * a : a + (b - a) * r;
  };
};
/** A color, or a color and where it sits in a gradient. */
export type Stop = string | readonly [string, number];
export const color = (l: number, c: number, h: number, a?: number) =>
  `oklch(${round(l)}% ${+c.toFixed(3)} ${round(h)}${a === undefined ? "" : `/${+a.toFixed(2)}`})`;
const defs = new Map<string, readonly [string, (id: string) => string]>();
const add = (key: string, make: (id: string) => string) => {
  if (!defs.has(key)) defs.set(key, ["year-paint-" + defs.size.toString(36), make]);
  return `url(#${defs.get(key)?.[0]})`;
};
const stops = (l: readonly Stop[]) =>
  l
    .map((c, i) => {
      const [col, at] = typeof c === "string" ? [c, i / (l.length - 1)] : c;
      return `<stop offset="${at}" style="stop-color:${col}"></stop>`;
    })
    .join("");
// top to bottom, left to right, and round from the light side
export const fall = (...c: readonly Stop[]) =>
  add(
    "d" + c.join(),
    (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(c)}</linearGradient>`,
  );
export const sweep = (...c: readonly Stop[]) =>
  add(
    "a" + c.join(),
    (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stops(c)}</linearGradient>`,
  );
export const horizon = (...c: readonly Stop[]) =>
  add(
    "s" + c.join(),
    (id) =>
      `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${-RADIUS / 2}" y1="0" x2="${RADIUS / 2}" y2="0">${stops(c)}</linearGradient>`,
  );
export const sphere = (...c: readonly Stop[]) =>
  add(
    "b" + c.join(),
    (id) => `<radialGradient id="${id}" cx=".36" cy=".28" r=".82">${stops(c)}</radialGradient>`,
  );
export const fade = (...c: readonly Stop[]) =>
  add("h" + c.join(), (id) => `<radialGradient id="${id}">${stops(c)}</radialGradient>`);
// draw once, use many times
const prints = new Map<string, string>();
export const stamp = (art: string, at: string) => {
  if (!prints.has(art)) prints.set(art, "year-print-" + prints.size.toString(36));
  return `<use href="#${prints.get(art)}" transform="${at}"></use>`;
};
export const allDefs = () =>
  `<svg class="year-defs" width="0" height="0" aria-hidden="true"><defs>${[...defs.values()].map(([id, m]) => m(id)).join("")}${[...prints].map(([art, id]) => `<g id="${id}">${art}</g>`).join("")}</defs></svg>`;
export const shape = (d: string, fill: string, x = "") =>
  `<path d="${d}" fill="${fill}" ${x}></path>`;
export const stroke = (d: string, stroke: string, w: number, x = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}></path>`;
export const circle = (x: number, y: number, r: number, fill: string, e = "") =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}" ${e}></circle>`;
export const ellipse = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  rot = 0,
  ex = "",
) =>
  `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(rx)}" ry="${round(ry)}" fill="${fill}" ${rot ? `transform="rotate(${round(rot)} ${round(x)} ${round(y)})"` : ""} ${ex}></ellipse>`;
export const place = (x: number, y: number, s: number, art: string, rot = 0) =>
  `<g transform="translate(${round(x)} ${round(y)})${rot ? ` rotate(${round(rot)})` : ""}${s !== 1 ? ` scale(${s})` : ""}">${art}</g>`;
export const mirror = (art: string) => `<g transform="scale(-1 1)">${art}</g>`;
// stand something on the world at an angle
export const stand = (deg: number, art: string, s = 1, lift = 0) =>
  `<g transform="rotate(${deg}) translate(0 ${round(-RADIUS - lift)})${s !== 1 ? ` scale(${s})` : ""}">${art}</g>`;
export const shadow = (w: number, a = 0.34) =>
  ellipse(
    0,
    2,
    w,
    w * 0.13 + 3,
    fade(
      [color(15, 0.04, 290, a), 0],
      [color(15, 0.04, 290, a * 0.7), 0.5],
      [color(15, 0.04, 290, 0), 1],
    ),
  );
export const glow = (
  x: number,
  y: number,
  r: number,
  l: number,
  ch: number,
  h: number,
  a: number,
) =>
  circle(
    x,
    y,
    r,
    fade([color(l, ch, h, a), 0], [color(l, ch, h, a * 0.35), 0.45], [color(l, ch, h, 0), 1]),
  );
export const heart = (s: number) =>
  `M0 ${round(0.9 * s)}C${round(-1.25 * s)} ${round(0.1 * s)} ${round(-1.1 * s)} ${round(-0.95 * s)} ${round(-0.45 * s)} ${round(-0.9 * s)}C${round(-0.18 * s)} ${round(-0.88 * s)} 0 ${round(-0.66 * s)} 0 ${round(-0.42 * s)}C0 ${round(-0.66 * s)} ${round(0.18 * s)} ${round(-0.88 * s)} ${round(0.45 * s)} ${round(-0.9 * s)}C${round(1.1 * s)} ${round(-0.95 * s)} ${round(1.25 * s)} ${round(0.1 * s)} 0 ${round(0.9 * s)}Z`;
// a tapered, crooked tree. Gives back its shape and the places where twigs end
export const tree = (
  rnd: Random,
  { len = 120, w = 26, deep = 6, bend = 0.42, spread = 0.62, keep = 0.76, lean = 0 } = {},
) => {
  let d = "";
  const tips: [number, number, number][] = [];
  const grow = (x: number, y: number, a: number, l: number, w0: number, n: number) => {
    const a2 = a + rnd(-bend, bend) * 0.5,
      mx = x + Math.cos(a) * l * 0.5,
      my = y + Math.sin(a) * l * 0.5,
      ex = mx + Math.cos(a2) * l * 0.5,
      ey = my + Math.sin(a2) * l * 0.5,
      w1 = w0 * 0.68,
      nx = Math.cos(a + 1.571),
      ny = Math.sin(a + 1.571),
      ox = Math.cos(a2 + 1.571),
      oy = Math.sin(a2 + 1.571);
    d += `M${round(x + (nx * w0) / 2)} ${round(y + (ny * w0) / 2)}Q${round(mx + nx * w0 * 0.44)} ${round(my + ny * w0 * 0.44)} ${round(ex + (ox * w1) / 2)} ${round(ey + (oy * w1) / 2)}A${round(w1 / 2)} ${round(w1 / 2)} 0 0 0 ${round(ex - (ox * w1) / 2)} ${round(ey - (oy * w1) / 2)}Q${round(mx - nx * w0 * 0.44)} ${round(my - ny * w0 * 0.44)} ${round(x - (nx * w0) / 2)} ${round(y - (ny * w0) / 2)}Z`;
    if (n <= deep - 3) tips.push([ex, ey, n]);
    if (n <= 0) return;
    const k = n > deep - 1 ? 2 : rnd() > 0.72 ? 3 : 2;
    for (let i = 0; i < k; i++)
      grow(
        ex,
        ey,
        a2 + (k === 2 ? (i ? 1 : -1) * rnd(0.55, 1) * spread : (i - 1) * spread * rnd(0.8, 1.2)),
        l * keep * rnd(0.82, 1.1),
        w1,
        n - 1,
      );
  };
  grow(0, 6, -1.571 + lean, len, w, deep);
  return { d, tips };
};
