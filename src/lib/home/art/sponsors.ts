// The sponsors' window: a sun over blue waves in stained glass. Every pane is a path of its own, so sponsors can light
// them one by one.
import { sample } from "../content";
import { seeded } from "./random";

type Color = readonly [lightness: number, chroma: number, hue: number];

const SUN = { x: 320, y: 452 };
export const arch = "M0 900V320A320 320 0 0 1 640 320V900Z";

const random = seeded(29);
const round = (value: number) => value.toFixed(1);
const around = (radius: number, angle: number) =>
  `${round(SUN.x + radius * Math.cos(angle))} ${round(SUN.y + radius * Math.sin(angle))}`;

/** The top of a wave at `x`; the sixth is the lower edge of the window. */
function wave(index: number, x: number): number {
  if (index > 5) return 920;
  const height = [508, 560, 622, 690, 764, 842][index] ?? 0;
  const length = [92, 104, 96, 118, 110, 124][index] ?? 100;
  const swell = [13, 17, 20, 22, 23, 20][index] ?? 0;
  return height + Math.sin(x / length + index * 1.7) * swell;
}

const panes: { path: string; color: string }[] = [];
function pane(path: string, [lightness, chroma, hue]: Color) {
  const l = (lightness + random(-3, 3)).toFixed(1);
  const c = (chroma * 1.16 + random(-0.012, 0.012)).toFixed(3);
  const h = (hue + random(-9, 9)).toFixed(0);
  panes.push({ path, color: `oklch(${l}% ${c} ${h})` });
}

function rays() {
  const rings: readonly (readonly [from: number, to: number, count: number, color: Color])[] = [
    [96, 176, 14, [88, 0.13, 82]],
    [176, 262, 18, [80, 0.13, 52]],
    [262, 352, 22, [71, 0.15, 14]],
    [352, 450, 24, [62, 0.15, 335]],
    [450, 580, 24, [50, 0.15, 298]],
  ];
  rings.forEach(([from, to, count, [l, c, h]], ring) => {
    for (let j = 0; j < count; j++) {
      const start = ((j + (ring % 2) * 0.5) / count) * 2 * Math.PI;
      const end = start + (2 * Math.PI) / count;
      const middle = (start + end) / 2;
      const x = SUN.x + ((from + to) / 2) * Math.cos(middle);
      if (SUN.y + from * Math.sin(middle) > wave(0, x) + 70 || x < -40 || x > 680) continue;
      pane(
        `M${around(from, start)}A${from} ${from} 0 0 1 ${around(from, end)}L${around(to, end)}A${to} ${to} 0 0 0 ${around(to, start)}Z`,
        [l + (j % 2 ? 5 : -4), c, h + ((j % 3) - 1) * 13],
      );
    }
  });
}

function sun() {
  for (let j = 0; j < 8; j++) {
    const start = (j / 8) * 2 * Math.PI + 0.2;
    const end = start + Math.PI / 4;
    pane(
      `M${around(34, start)}A34 34 0 0 1 ${around(34, end)}L${around(96, end)}A96 96 0 0 0 ${around(96, start)}Z`,
      [93, 0.13, 94 - (j % 2) * 10],
    );
  }
  pane(`M${SUN.x - 34} ${SUN.y}a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z`, [97, 0.07, 98]);
}

function sea() {
  const blues: readonly Color[] = [
    [74, 0.12, 222],
    [63, 0.14, 240],
    [56, 0.16, 254],
    [50, 0.17, 263],
    [43, 0.16, 268],
    [37, 0.14, 276],
  ];
  blues.forEach(([l, c, h], i) => {
    let x = -10 - random(0, 40);
    while (x < 640) {
      const width = random(66, 132);
      const top: string[] = [];
      const bottom: string[] = [];
      for (let step = 0; step <= 8; step++) {
        const t = x + (width * step) / 8;
        const under = t + (i % 2 ? 9 : -9);
        top.push(`${round(t)} ${round(wave(i, t))}`);
        bottom.unshift(`${round(under)} ${round(wave(i + 1, under))}`);
      }
      // The sun's path on the water.
      const glitter = Math.abs(x + width / 2 - SUN.x) < 78 - i * 4;
      pane(
        `M${top.join("L")}L${bottom.join("L")}Z`,
        glitter ? [84 - i * 4, 0.12, 74 - i * 4] : [l + (random() > 0.6 ? 9 : 0), c, h],
      );
      x += width;
    }
  });
}

rays();
sun();
sea();

const corners = (path: string) =>
  [...path.matchAll(/(-?\d+\.\d) (-?\d+\.\d)/g)].map(([, x, y]) => [Number(x), Number(y)] as const);
const inside = (x: number, y: number) =>
  x > 4 && x < 636 && y < 896 && (y > 320 || Math.hypot(x - 320, y - 320) < 316);
const visible = panes.filter(({ path }) => {
  const points = corners(path);
  return points.length === 0 || points.some(([x, y]) => inside(x, y));
});

/** The order in which the panes light up. */
const order = visible.map((_, index) => index).sort(() => random() - 0.5);

/** The dark ones: away from the sun and its path, and never two side by side. */
const dark = new Set<number>();
const places: (readonly [number, number])[] = [];
for (const index of order) {
  if (dark.size === sample.darkPanes) break;
  const points = corners(visible[index]?.path ?? "");
  if (points.length === 0) continue;
  const x = points.reduce((sum, point) => sum + point[0], 0) / points.length;
  const y = points.reduce((sum, point) => sum + point[1], 0) / points.length;
  const near = places.some(([a, b]) => Math.hypot(a - x, b - y) < 150);
  if (!inside(x, y) || Math.hypot(x - SUN.x, y - SUN.y) < 170 || Math.abs(x - SUN.x) < 70 || near)
    continue;
  dark.add(index);
  places.push([x, y]);
}

export const count = { all: visible.length, lit: visible.length - dark.size };

export const glass = visible
  .map(({ path, color }, index) => {
    const delay = ((order.indexOf(index) / visible.length) * 1.5).toFixed(2);
    return `<path d="${path}" style="--c:${color};--d:${delay}s"${dark.has(index) ? " data-wait" : ""}></path>`;
  })
  .join("");

/** The same glass as colored light on the floor. */
export const cast = visible
  .map(({ path, color }) => `<path d="${path}" fill="${color}"></path>`)
  .join("");
