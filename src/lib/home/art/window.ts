// The Persian window of the themes section: twenty large panes, one for each theme, around a ten-pointed star.
import { themeName, themes } from "../content";

type Polar = readonly [radius: number, degrees: number];

const CENTER = { x: 320, y: 322 };
/** Where the rings of the window meet, from the star in the middle to the rim. */
const STAR = 62;
const POINT = 112;
const WAIST = 172;
const KNOT = 196;
const SHOULDER = 226;
const RIM = 276;

function at([radius, degrees]: Polar): string {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return [CENTER.x + radius * Math.cos(angle), CENTER.y + radius * Math.sin(angle)]
    .map((value) => value.toFixed(1))
    .join(" ");
}

const polygon = (points: readonly Polar[], fill: string) =>
  `<path d="M${points.map(at).join("L")}Z" fill="${fill}"></path>`;
const color = (name: string) => `var(--ab-color-${name})`;
const tint = (name: string, share: number) =>
  `color-mix(in oklab, ${color(name)} ${share}%, white)`;

/** A kite that reaches in to the star. */
const kite = (a: number) =>
  polygon(
    [
      [STAR, a],
      [POINT, a - 18],
      [WAIST, a - 9],
      [SHOULDER, a],
    ],
    tint("primary", 92),
  ) +
  polygon(
    [
      [STAR, a],
      [POINT, a + 18],
      [WAIST, a + 9],
      [SHOULDER, a],
    ],
    tint("primary", 74),
  ) +
  polygon(
    [
      [POINT + 4, a],
      [POINT + 30, a - 6.4],
      [POINT + 64, a],
      [POINT + 30, a + 6.4],
    ],
    color("secondary"),
  ) +
  polygon(
    [
      [STAR, a],
      [STAR + 40, a - 7],
      [POINT + 4, a],
      [STAR + 40, a + 7],
    ],
    tint("accent", 80),
  );

/** An arrow that reaches out to the rim. */
const arrow = (a: number) =>
  polygon(
    [
      [POINT, a],
      [WAIST, a - 9],
      [KNOT + 8, a],
    ],
    color("primary"),
  ) +
  polygon(
    [
      [POINT, a],
      [WAIST, a + 9],
      [KNOT + 8, a],
    ],
    tint("primary", 72),
  ) +
  polygon(
    [
      [WAIST, a - 9],
      [SHOULDER, a - 18],
      [RIM, a - 9],
      [SHOULDER + 6, a],
    ],
    tint("secondary", 88),
  ) +
  polygon(
    [
      [WAIST, a + 9],
      [SHOULDER, a + 18],
      [RIM, a + 9],
      [SHOULDER + 6, a],
    ],
    color("secondary"),
  ) +
  polygon(
    [
      [WAIST, a - 9],
      [KNOT + 8, a],
      [WAIST, a + 9],
      [SHOULDER + 6, a],
    ],
    tint("accent", 86),
  );

export const panes = themes
  .map(({ id }, index) => {
    const art = index % 2 ? kite(index * 18) : arrow(index * 18);
    return `<g class="window-pane" data-theme="${themeName(id, "light")}" data-pane="${index}">${art}</g>`;
  })
  .join("");

export const star = Array.from({ length: 10 }, (_, k) => {
  const a = k * 36;
  return polygon(
    [
      [0, 0],
      [STAR, a - 18],
      [POINT, a],
      [STAR, a + 18],
    ],
    k % 2 ? "oklch(97% 0.03 95)" : "oklch(93% 0.05 88)",
  );
}).join("");

export const rim = Array.from({ length: 10 }, (_, k) => {
  const a = k * 36;
  return (
    polygon(
      [
        [SHOULDER + 6, a],
        [RIM, a - 9],
        [RIM + 3, a],
        [RIM, a + 9],
      ],
      "oklch(95% 0.035 240)",
    ) +
    polygon(
      [
        [SHOULDER, a + 18],
        [RIM, a + 9],
        [RIM + 3, a + 18],
        [RIM, a + 27],
      ],
      "oklch(92% 0.05 60)",
    )
  );
}).join("");

/** The lower part of the window: small diamonds in five pale colors. */
export const sash = (() => {
  const colors = [
    "oklch(90% 0.06 250)",
    "oklch(93% 0.05 85)",
    "oklch(88% 0.07 20)",
    "oklch(91% 0.06 160)",
    "oklch(88% 0.06 305)",
  ];
  const [columns, rows] = [11, 3];
  const width = (606 - 34) / columns;
  const height = (826 - 640) / rows;
  let art = "";
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      const x = 34 + width * (column + 0.5);
      const y = 640 + height * (row + 0.5);
      art += `<path d="M${x} ${y - height / 2}L${x + width / 2} ${y}L${x} ${y + height / 2}L${x - width / 2} ${y}Z" fill="${colors[(column + row * 2) % 5]}"></path>`;
    }
  }
  return art;
})();

/** The bars between the round window and the lower part. */
export const bars = Array.from({ length: 9 }, (_, i) => {
  const x = 34 + i * 71.5;
  const reach = (x - CENTER.x) * 0.62;
  const y = CENTER.y + Math.sqrt(278 ** 2 - reach * reach);
  return `<path d="M${x} 640L${(CENTER.x + reach).toFixed(1)} ${y.toFixed(1)}"></path>`;
}).join("");
