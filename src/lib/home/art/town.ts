// The small town of the light switches: houses, domes and wind towers. Its windows light up as evening comes.
import { seeded } from "./random";

type Kind = "house" | "dome" | "tower";

const GROUND = 840;
const random = seeded(7);

const town: readonly (readonly [x: number, width: number, height: number, kind: Kind])[] = [
  [0, 96, 120, "house"],
  [88, 70, 78, "dome"],
  [150, 120, 96, "tower"],
  [262, 84, 138, "house"],
  [338, 96, 88, "dome"],
  [428, 70, 128, "tower"],
  [494, 112, 76, "house"],
  [600, 92, 118, "dome"],
  [686, 78, 84, "tower"],
  [758, 120, 132, "house"],
  [872, 74, 92, "house"],
  [940, 98, 112, "tower"],
  [1032, 110, 82, "dome"],
  [1138, 82, 140, "house"],
  [1214, 92, 96, "tower"],
  [1300, 76, 118, "dome"],
  [1370, 90, 88, "house"],
];

function house([x, w, h, kind]: (typeof town)[number]): string {
  const y = GROUND - 20 - h;
  let art = `<path d="M${x} ${GROUND}V${y}h${w}V${GROUND}Z"></path>`;
  if (kind === "dome") {
    const half = w / 2 - 6;
    art += `<path d="M${x + 6} ${y}c0 -${w * 0.62} ${half} -${w * 0.6} ${half} -${w * 0.86}c0 ${w * 0.26} ${half} ${w * 0.24} ${half} ${w * 0.86}z"></path>`;
  }
  if (kind === "tower") {
    const slits = [0.38, 0.5, 0.62]
      .map((k) => `M${x + w * k} ${y - h * 0.53}v${h * 0.34}`)
      .join("");
    art += `<path d="M${x + w * 0.3} ${y}v-${h * 0.6}h${w * 0.4}v${h * 0.6}z"></path><path class="lights-slit" d="${slits}"></path>`;
  }
  for (let column = 0; column < Math.floor(w / 34); column++) {
    for (let row = 0; row < Math.floor(h / 52); row++) {
      if (random() <= 0.34) continue;
      const left = x + 13 + column * 34;
      const evening = ((x + column * 34) / 1440).toFixed(2);
      art += `<path class="lights-window" style="--at:${evening}" d="M${left} ${y + 40 + row * 48}v-12a6 6 0 0 1 12 0v12z"></path>`;
    }
  }
  return art;
}

export const houses = town
  .map(
    (item, index) => `<g fill="url(#lights-${index % 2 ? "far-wall" : "wall"})">${house(item)}</g>`,
  )
  .join("");

export const stars = Array.from({ length: 120 }, () => {
  const x = random(560, 1440).toFixed(0);
  const y = random(0, 560).toFixed(0);
  return `<circle cx="${x}" cy="${y}" r="${random(0.7, 2.2).toFixed(1)}"></circle>`;
}).join("");
