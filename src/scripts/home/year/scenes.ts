// The land, the sky and the small dressings of each occasion, as SVG. `year.ts` turns them.
import {
  type Random,
  RADIUS,
  round,
  seed,
  color,
  fall,
  sweep,
  horizon,
  sphere,
  shape,
  stroke,
  circle,
  ellipse,
  place,
  mirror,
  stand,
  glow,
  heart,
} from "./kit";
import { occasions, type Occasion, type OccasionId } from "../../../lib/home/occasions";
import * as T from "./things";
const mix = (a: string, b: string) => `color-mix(in oklch,${a},${b})`;
// The land of each occasion. Ground is [edge, face, deep], hills are [far, close].
interface Land {
  readonly ground: readonly [string, string, string];
  readonly hills: readonly [string, string];
}
const lands: Readonly<Record<OccasionId, Land>> = {
  newyear: {
    ground: [color(88, 0.045, 268), color(55, 0.09, 274), color(38, 0.09, 276)],
    hills: [color(44, 0.11, 292), color(35, 0.09, 280)],
  },
  valentine: {
    ground: [color(80, 0.12, 12), color(56, 0.16, 8), color(40, 0.13, 4)],
    hills: [color(72, 0.13, 22), color(62, 0.15, 10)],
  },
  nowruz: {
    ground: [color(82, 0.18, 128), color(53, 0.14, 145), color(38, 0.1, 152)],
    hills: [color(76, 0.08, 175), color(66, 0.13, 150)],
  },
  midsummer: {
    ground: [color(76, 0.16, 122), color(47, 0.115, 142), color(33, 0.08, 150)],
    hills: [color(66, 0.1, 95), color(52, 0.11, 128)],
  },
  halloween: {
    ground: [color(62, 0.15, 52), color(37, 0.09, 35), color(25, 0.06, 320)],
    hills: [color(46, 0.14, 350), color(33, 0.1, 325)],
  },
  yalda: {
    ground: [color(94, 0.022, 268), color(57, 0.07, 285), color(39, 0.08, 290)],
    hills: [color(48, 0.11, 318), color(38, 0.09, 292)],
  },
};
const rad = (a: number) => (a * Math.PI) / 180,
  X = (a: number, r: number) => round(Math.sin(rad(a)) * r),
  Y = (a: number, r: number) => round(-Math.cos(rad(a)) * r);
const HALF = 30.15;
// a slice of the world. The bumps fade out at both ends, so two neighbours always meet
const slice = (
  r: number,
  bump: number,
  waves: readonly (readonly [number, number])[],
  sh: number,
) => {
  let d = "";
  for (let a = -HALF; a <= HALF + 0.01; a += HALF / 40) {
    const u = a / HALF,
      q =
        (1 - u * u) *
        bump *
        waves.reduce((s, [n, m], i) => s + Math.sin(u * n + i * 1.7 + sh) * m, 0);
    d += `${d ? "L" : "M"}${X(a, r + q)} ${Y(a, r + q)}`;
  }
  return `${d}L${X(HALF, RADIUS - 420)} ${Y(HALF, RADIUS - 420)}L${X(-HALF, RADIUS - 420)} ${Y(-HALF, RADIUS - 420)}Z`;
};
// pink and green only meet well through peach
const peach: Land = {
  ground: [color(87, 0.09, 62), color(70, 0.11, 48), color(52, 0.1, 35)],
  hills: [color(82, 0.09, 60), color(74, 0.1, 48)],
};
const meet = (left: Occasion, a: string, b: string, pick: Pick) =>
  left.id === "valentine" ? pick(peach) : mix(a, b);
type Pick = (land: Land) => string;
const occasionAt = (i: number) => occasions[(i + occasions.length) % occasions.length] as Occasion;
const blend = (i: number, pick: Pick) => {
  const [before, here, after] = [occasionAt(i - 1), occasionAt(i), occasionAt(i + 1)];
  const [a, me, b] = [pick(lands[before.id]), pick(lands[here.id]), pick(lands[after.id])];
  return horizon(
    [meet(before, a, me, pick), 0],
    [me, 0.11],
    [me, 0.89],
    [meet(here, me, b, pick), 1],
  );
};
const wrap = (cls: string, art: string, extra = "") =>
  `<svg class="${cls}" viewBox="-800 ${-RADIUS - 490} 1600 820" aria-hidden="true" ${extra}>${art}</svg>`;
const tuft = (rnd: Random, l: number, h: number) =>
  Array.from({ length: 5 }, (_, i) =>
    stroke(
      `M${(i - 2) * 3} 3Q${(i - 2) * 4} ${round(-rnd(8, 14))} ${round((i - 2) * 7 + rnd(-3, 3))} ${round(-rnd(14, 28))}`,
      color(l + i * 3, 0.15, h),
      3.2,
    ),
  ).join("");
const strew = (
  sd: number,
  n: number,
  make: (rnd: Random, i: number) => string,
  a0 = -29,
  a1 = 29,
) => {
  const rnd = seed(sd);
  let s = "";
  for (let i = 0; i < n; i++) s += stand(round(rnd(a0, a1)), make(rnd, i), 1, rnd(-10, 4));
  return s;
};

const scene: Record<OccasionId, (rnd: Random) => string> = {
  halloween: () =>
    `${stand(-26, T.bare(7, 80), 0.8)}${stand(-10.8, T.fence(9, seed(5)), 1)}${stand(-24.3, T.grave(-6), 1.05)}${stand(-6.8, T.grave(7), 0.9)}${stand(-21, T.pumpkin(1, true, 48), 0.95)}${stand(-15.2, T.pumpkin(1), 1.32)}${stand(-9.4, T.pumpkin(1, true, 56), 0.74)}${stand(-12.3, T.pumpkin(1, false, 60), 0.42, -6)}${stand(-4.3, T.cat(), 0.8)}${stand(2.6, T.house(), 0.9)}${stand(9.6, T.pumpkin(1, true, 52), 0.6)}${stand(17, T.fence(8, seed(8)))}${stand(15, T.grave(5), 1)}${stand(24.5, T.pumpkin(1, true, 46), 1.05)}${stand(27, T.bare(29, 74), 0.7)}${strew(3, 16, (r) => `<path transform="rotate(${round(r(360))}) scale(${round(r(0.8, 1.4))})" d="M0 -9Q8 -4 0 9Q-8 -4 0 -9Z" fill="${color(r(58, 74), 0.17, r(38, 70))}"></path>`)}`,
  yalda: () =>
    `${stand(-26, T.cypress(190), 1)}${stand(-24.2, T.cypress(130), 1)}${stand(-21.8, T.book(), 1)}${stand(-17.6, T.melon(1), 1)}${stand(-12.2, T.nuts(), 1)}${stand(-9, T.candle(112, 26), 1)}${stand(-7.5, T.candle(76, 24), 1)}${stand(-3.8, T.pom(), 0.95)}${stand(1.7, T.lantern(), 0.92)}${stand(-1.5, T.half(1, -8), 0.78, -5)}${stand(6.7, T.pom(), 1.06)}${stand(9.5, T.half(1, 12), 0.92, -5)}${stand(14.5, T.candle(70, 26), 1)}${stand(18, T.pom(), 0.9)}${stand(22, T.cypress(180), 1)}${stand(24.5, T.cypress(210), 1)}${stand(26.6, T.cypress(120), 1)}`,
  newyear: () =>
    `${stand(-26.7, T.fir(170), 0.95)}${stand(-23.7, T.cottage(96, 74, 25, 52), 1.05)}${stand(-19.3, T.cottage(74, 104, 235, 52), 1)}${stand(-15, T.fir(150), 1)}${stand(-11.3, T.cottage(104, 70, 60, 60), 1.02)}${stand(-7, T.cottage(70, 92, 350, 54), 1)}${stand(-3.8, T.fir(128), 1)}${stand(2, T.tower(), 0.8)}${stand(7.7, T.fir(190), 1)}${stand(12, T.cottage(90, 78, 200, 52), 1)}${stand(17, T.fir(140), 1)}${stand(21.5, T.cottage(100, 80, 25, 54), 1)}${stand(25.5, T.cottage(74, 100, 75, 60), 1)}${stand(28, T.fir(120), 1)}`,
  valentine: () =>
    `${stand(-27.5, T.tulip(74, 8, 64, -5))}${stand(-26.3, T.tulip(98, 350, 70))}${stand(-25.2, T.tulip(66, 12, 60, 7))}${stand(-21, T.gift(8, 66), 1.15)}${stand(-17.7, T.gift(350, 74), 0.72)}${stand(-13, T.mailbox(), 0.92)}${stand(-9.5, place(0, -30, 1, T.letter(0.9), -9))}${stand(-6.7, T.tulip(62, 350, 72, -6))}${stand(-5.8, T.tulip(84, 14, 62, 3))}${stand(3, T.loveTree(), 0.82)}${stand(9.7, T.tulip(78, 8, 64, 4))}${stand(10.7, T.tulip(58, 350, 74, 9))}${stand(15, T.gift(20, 70), 1)}${stand(20, T.tulip(90, 350, 70, -4))}${stand(21.2, T.tulip(66, 10, 60, 5))}${stand(26, T.mailbox(), 0.8)}`,
  nowruz: () =>
    `${stand(-28.3, T.tulip(96, 25, 62, -6))}${stand(-27.2, T.tulip(74, 60, 76, 3))}${stand(-24.3, T.hyacinth(300), 0.7)}${stand(-19.5, T.sabzeh(), 1.08)}${stand(-13.9, T.fishbowl(), 1.12)}${stand(-15.9, T.apple(0.62), 1, -8)}${stand(-10.3, T.apple(0.92))}${stand(-8.3, T.egg(230, 95, 0.8, -10), 1, -4)}${stand(-6.9, T.egg(350, 95, 0.8, 8), 1, -5)}${stand(-5.2, T.hyacinth(345), 0.6)}${stand(3.3, T.cherry(), 0.84)}${stand(8.2, T.tulip(72, 25, 62, 3))}${stand(9.2, T.tulip(100, 60, 76, -2))}${stand(14.5, T.hyacinth(265), 0.7)}${stand(20, T.sabzeh(), 0.86)}${stand(26, T.tulip(92, 350, 70, 4))}${stand(27.3, T.tulip(70, 25, 62, 9))}`,
  midsummer: () => {
    const r = seed(13);
    let s = "";
    const heads = [
      () => T.daisy(r(17, 25)),
      () => T.poppy(r(15, 21)),
      () => T.corn(r(14, 18)),
      () => T.daisy(r(14, 20)),
    ];
    for (let i = 0; i < 64; i++) {
      const a = -29.5 + i * 0.93;
      if (a > -4 && a < 7.5) continue;
      s += stand(
        round(a + r(-0.3, 0.3)),
        T.stem(r(46, a < -20 || a > 18 ? 150 : 104), heads[i % 4](), r(-9, 9)),
        1,
        -6,
      );
    }
    return `${stand(-25, T.cabin(1.15))}${s}${stand(-12.5, T.berries(), 1.05, -10)}${stand(1.8, T.pole(), 0.9)}`;
  },
};
const tufts: Record<OccasionId, (rnd: Random, i: number) => string> = {
  halloween: (r) => tuft(r, 40, 70),
  yalda: () => ellipse(0, 3, 14, 4, color(97, 0.012, 262)),
  newyear: () => ellipse(0, 3, 16, 4.5, color(95, 0.02, 264)),
  valentine: (r, i) =>
    i % 3
      ? tuft(r, 58, 150)
      : `<path d="${heart(7)}" transform="translate(0 -4)" fill="${color(70, 0.18, 8)}"></path>`,
  nowruz: (r) => tuft(r, 62, 136),
  midsummer: (r) => tuft(r, 52, 134),
};
const under: Record<OccasionId, (rnd: Random, i: number) => string> = {
  halloween: (r) =>
    `<path transform="rotate(${round(r(360))})" d="M0 -8Q7 -3 0 8Q-7 -3 0 -8Z" fill="${color(r(50, 64), 0.14, r(36, 60), 0.7)}"></path>`,
  yalda: (r) => ellipse(0, 0, r(14, 34), r(2, 4), color(80, 0.05, 280, 0.35)),
  newyear: (r) => ellipse(0, 0, r(14, 34), r(2, 4), color(82, 0.06, 270, 0.32)),
  valentine: (r) =>
    `<path transform="rotate(${round(r(-40, 40))})" d="${heart(round(r(5, 9)))}" fill="${color(74, 0.14, 12, 0.55)}"></path>`,
  nowruz: (r) => `<g opacity=".8">${T.daisy(round(r(7, 11)))}</g>`,
  midsummer: (r, i) =>
    `<g opacity=".72">${i % 2 ? T.daisy(round(r(7, 11))) : T.corn(round(r(6, 9)))}</g>`,
};
export const land = (y: Occasion, i: number) => {
  const G = (n: number) => blend(i, (q) => q.ground[n]),
    r = seed(17 + i * 5);
  let low = "";
  for (let k = 0; k < 34; k++) {
    const a = r(-29, 29),
      l = -r(46, 300);
    if (Math.abs(a) < 13 && l > -172) continue;
    low += stand(round(a), under[y.id](r, k), 1, l);
  }
  return wrap(
    "year-land",
    `<path d="${slice(
      RADIUS,
      3,
      [
        [9, 1],
        [17, 0.6],
      ],
      i,
    )}" fill="${G(0)}"></path>${scene[y.id](r)}${strew(41 + i, 26, tufts[y.id])}
 <path d="${slice(
   RADIUS - 17,
   7,
   [
     [7, 1],
     [13, 0.7],
     [23, 0.4],
   ],
   i + 2,
 )}" fill="${G(1)}"></path><path d="${slice(
   RADIUS - 196,
   12,
   [
     [5, 1],
     [11, 0.6],
   ],
   i + 4,
 )}" fill="${G(2)}"></path>${low}
 <path id="year-name-line-${y.id}" d="M${X(-29, RADIUS - 106)} ${Y(-29, RADIUS - 106)}A${RADIUS - 106} ${RADIUS - 106} 0 0 1 ${X(29, RADIUS - 106)} ${Y(29, RADIUS - 106)}" fill="none"></path><path id="year-date-line-${y.id}" d="M${X(-29, RADIUS - 140)} ${Y(-29, RADIUS - 140)}A${RADIUS - 140} ${RADIUS - 140} 0 0 1 ${X(29, RADIUS - 140)} ${Y(29, RADIUS - 140)}" fill="none"></path>
 <text class="year-word"><textPath href="#year-name-line-${y.id}" startOffset="50%">${y.name}</textPath></text><text class="year-date"><textPath href="#year-date-line-${y.id}" startOffset="50%" data-when="${y.when}" data-until="${y.date}">${y.when}</textPath></text>`,
    `data-i="${i}"`,
  );
};

const sky: Record<OccasionId, () => string> = {
  halloween: () => stand(4, `${T.bare(51, 40, color(33, 0.1, 325))}`, 0.8, 58),
  yalda: () =>
    [-26, -23.5, -15, -9, 8, 11, 13, 20, 25]
      .map((a, i) =>
        stand(
          a,
          T.cypress([120, 90, 104, 76, 130, 96, 70, 120, 90][i]),
          0.9,
          [70, 62, 60, 58, 64, 60, 52, 58, 60][i],
        ),
      )
      .join(""),
  newyear: () => {
    const r = seed(61);
    let s = "";
    for (let i = 0; i < 30; i++) {
      const a = -29 + i * 2,
        h = a < -3 ? r(34, 104) : r(70, 210),
        w = r(34, 54);
      let d = "";
      for (let y = 16; y < h - 10; y += 17)
        for (let x = -w / 2 + 8; x < w / 2 - 6; x += 12)
          if (r() > 0.5) d += `M${round(x)} ${round(-y)}h5v7h-5z`;
      s += stand(
        a,
        `${shape(`M${round(-w / 2)} 40V${round(-h)}H${round(w / 2)}V40Z`, fall(color(34, 0.09, 288), color(42, 0.12, 305)))}${i % 5 === 0 ? stroke(`M0 ${round(-h)}V${round(-h - 34)}`, color(34, 0.09, 288), 3) : ""}${shape(d, color(84, 0.13, 80, 0.85))}`,
        1,
        36,
      );
    }
    return s;
  },
  valentine: () =>
    `${stand(26.3, T.balloon(355, 72), 0.62, 330)}${stand(-27.8, T.balloon(12, 68), 0.52, 190)}`,
  nowruz: () =>
    stand(
      9.5,
      `${shape("M-330 60L-150 -96L-104 -92L-28 -232Q0 -262 26 -236L96 -112L150 -98L330 60Z", sweep(color(64, 0.07, 235), color(74, 0.07, 225), color(60, 0.07, 245)))}${shape("M-28 -232Q0 -262 26 -236L96 -112L70 -124L58 -96L34 -138L14 -84L-8 -140L-34 -90L-52 -128L-92 -106Z", color(97, 0.012, 220))}`,
      1,
      20,
    ) +
    [-25, -23.6, -22, 14, 16, 17.5, 27]
      .map((a, i) =>
        stand(
          a,
          shape(
            "M0 -150C16 -110 18 -40 8 0H-8C-18 -40 -16 -110 0 -150Z",
            color([58, 62, 55][i % 3], 0.11, 150),
          ),
          [0.8, 1, 0.7][i % 3],
          70,
        ),
      )
      .join(""),
  midsummer: () =>
    [-24, -22, -9, -7.5, 9, 11, 13, 22, 25, 27]
      .map((a, i) =>
        stand(
          a,
          `${shape("M0 -120C40 -110 46 -50 30 -34Q0 -20 -30 -34C-46 -50 -40 -110 0 -120Z", color([54, 58, 50][i % 3], 0.11, [122, 112, 130][i % 3]))}${stroke("M0 -70V20", color(88, 0.03, 90), 6)}`,
          [0.8, 1, 0.7][i % 3],
          66,
        ),
      )
      .join(""),
};
const orb: Record<OccasionId, () => string> = {
  halloween: () =>
    stand(
      4,
      `${glow(0, 0, 330, 88, 0.13, 70, 0.6)}${circle(0, 0, 142, sphere(color(97, 0.05, 92), color(90, 0.1, 80)))}<g fill="${color(82, 0.11, 72, 0.55)}">${circle(-50, -34, 24, "inherit")}${circle(36, 30, 32, "inherit")}${circle(-26, 58, 14, "inherit")}${circle(54, -54, 13, "inherit")}</g>`.replace(
        /fill="inherit"/g,
        "",
      ),
      0.94,
      268,
    ),
  yalda: () =>
    stand(
      9.6,
      `${glow(0, 0, 170, 90, 0.08, 90, 0.45)}${shape("M14 -58A60 60 0 1 0 54 34A50 50 0 0 1 14 -58Z", sphere(color(99, 0.03, 95), color(88, 0.08, 85)))}`,
      0.92,
      360,
    ),
  newyear: () => "",
  valentine: () =>
    stand(
      3.4,
      `${glow(0, 0, 360, 94, 0.09, 60, 0.8)}${circle(0, 0, 122, color(95, 0.07, 70, 0.85))}`,
      1,
      190,
    ),
  nowruz: () =>
    stand(
      3.3,
      `${glow(0, 0, 380, 97, 0.08, 95, 0.9)}${circle(0, 0, 96, color(98, 0.06, 98))}`,
      1,
      200,
    ),
  midsummer: () =>
    stand(
      -2,
      `${glow(0, 0, 520, 92, 0.13, 80, 0.95)}${circle(0, 0, 112, sphere(color(98, 0.09, 98), color(91, 0.14, 84)))}`,
      1,
      84,
    ),
};
export const back = (y: Occasion, i: number) =>
  `<div class="year-sky year-sky-${y.id}" data-i="${i}">${wrap("year-orb", orb[y.id]())}</div>`;
export const hills = (y: Occasion, i: number) => {
  const H = (n: number) => blend(i, (q) => q.hills[n]);
  return wrap(
    "year-far",
    `<path d="${slice(
      RADIUS + 62,
      34,
      [
        [4, 1],
        [9, 0.5],
        [15, 0.25],
      ],
      i * 1.3,
    )}" fill="${H(0)}"></path>${sky[y.id]()}<path d="${slice(
      RADIUS + 22,
      24,
      [
        [5, 1],
        [11, 0.45],
      ],
      i * 2.1 + 1,
    )}" fill="${H(1)}"></path>`,
    `data-i="${i}"`,
  );
};

// big plants close to the eye, only in the corners
const corner: Record<OccasionId, () => string> = {
  halloween: () =>
    stand(-31, T.pumpkin(1, true, 44), 1.9, -250) + stand(33.5, T.pumpkin(1, false, 48), 2, -275),
  yalda: () =>
    stand(-31.5, T.half(1, -14), 1.9, -255) +
    stand(-35.5, T.pom(), 2, -230) +
    stand(32.5, T.pom(), 2.1, -250),
  newyear: () => stand(-32, T.fir(170), 1.5, -260) + stand(33, T.fir(180), 1.6, -260),
  valentine: () =>
    [
      [-34, 120, 8, 64],
      [-31.5, 86, 350, 72],
      [-29.3, 58, 14, 62],
      [30, 60, 350, 72],
      [32, 96, 10, 62],
      [34.5, 130, 350, 70],
    ]
      .map(([a, h, q, l]) => stand(a, T.tulip(h, q, l, a * 0.2), 1.7, -250))
      .join(""),
  nowruz: () =>
    [
      [-34.5, 130, 25, 62],
      [-32, 92, 60, 78],
      [-29.5, 60, 350, 72],
      [30, 62, 60, 78],
      [32, 100, 25, 62],
      [34.5, 134, 350, 72],
    ]
      .map(([a, h, q, l]) => stand(a, T.tulip(h, q, l, a * 0.2), 1.7, -250))
      .join(""),
  midsummer: () =>
    [-35, -33.2, -31.6, -30, 30, 31.6, 33.2, 35]
      .map((a, i) =>
        stand(
          a,
          T.stem(
            [150, 110, 84, 56, 60, 90, 118, 154][i],
            [T.daisy(30), T.poppy(26), T.daisy(26), T.corn(24)][i % 4],
            a * 0.25,
          ),
          1.7,
          -250,
        ),
      )
      .join(""),
};
export const near = (y: Occasion, i: number) => wrap("year-near", corner[y.id](), `data-i="${i}"`);

// what the card wears. The card's top edge is the line y = 100
const garland = (n: number, sag: number, make: (x: number, y: number, i: number) => string) => {
  let s = "";
  const w = 420 / n;
  for (let i = 0; i < n; i++) {
    const x0 = -10 + i * w;
    s += stroke(
      `M${round(x0)} 97Q${round(x0 + w / 2)} ${97 + sag * 2} ${round(x0 + w)} 97`,
      color(40, 0.05, 60),
      2.4,
    );
    for (let k = 0; k < 5; k++) {
      const t = (k + 0.5) / 5;
      s += make(x0 + t * w, 97 + sag * 4 * t * (1 - t), i * 5 + k);
    }
  }
  return s;
};
const wear: Record<OccasionId, () => string> = {
  halloween: () =>
    `${stroke("M7 109L52 142M7 109L16 158M7 109L78 116M24 111Q26 121 9 127M44 113Q44 131 13 143M64 115Q64 143 15 153", color(96, 0.02, 80, 0.6), 1.6)}${place(72, 104, 0.44, T.pumpkin())}${place(118, 102, 0.26, T.pumpkin(1, true, 58))}${place(318, 103, 0.94, T.cat(color(22, 0.04, 300), undefined, color(80, 0.13, 62)))}`,
  yalda: () =>
    `${shape("M-8 104C-8 84 14 86 30 84C60 74 86 88 120 82C160 74 190 88 226 82C262 74 300 86 334 80C366 78 408 82 408 104C408 122 396 124 390 112C382 104 372 108 368 120C364 134 352 134 350 118C344 106 320 108 312 114C304 128 294 126 290 112C262 104 220 112 206 110C200 126 190 130 184 114C150 106 130 112 118 116C112 134 100 136 96 116C82 106 58 108 46 114C40 126 30 124 26 112C16 106 8 124 0 120C-6 118 -8 112 -8 104Z", fall(color(99, 0.006, 260), color(90, 0.035, 268)))}${place(306, 90, 0.56, T.pom())}${place(354, 92, 0.5, T.half(1, 10))}${place(52, 90, 0.8, T.candle(62, 26))}${place(84, 91, 0.72, T.candle(38, 26))}`,
  newyear: () =>
    `${garland(3, 13, (x, y, i) => {
      const lamps: readonly (readonly [number, number, number])[] = [
        [84, 0.16, 88],
        [68, 0.2, 25],
        [78, 0.13, 205],
        [74, 0.17, 340],
        [80, 0.17, 145],
      ];
      const q = lamps[i % 5];
      return (
        glow(x, y + 9, 20, ...q, 0.7) +
        shape(`M${round(x - 3)} ${round(y - 1)}h6v5h-6z`, color(40, 0.05, 60)) +
        ellipse(x, y + 11, 5.4, 7.6, sphere(color(98, 0.05, q[2]), color(...q)))
      );
    })}<g transform="translate(40 102) rotate(-16)">${shape("M-34 0Q0 12 34 0L2 -84Z", sweep(color(56, 0.2, 20), color(70, 0.19, 28)))}${shape("M-28 -16Q2 -4 27 -18L20 -36Q2 -24 -21 -34ZM-13 -52Q2 -46 13 -54L7 -70Q2 -66 -6 -68Z", color(88, 0.15, 88))}${circle(2, -86, 10, color(94, 0.09, 92))}</g>`,
  valentine: () =>
    `${garland(3, 12, (x, y, i) => `<path transform="translate(${round(x)} ${round(y + 9)}) rotate(${((i % 3) - 1) * 7})" d="${heart(9)}" fill="${color([60, 72, 82][i % 3], [0.22, 0.17, 0.1][i % 3], [18, 5, 20][i % 3])}"></path>`)}${place(286, 100, 0.92, T.bird(color(66, 0.15, 245)))}${place(352, 100, 0.92, mirror(T.bird(color(84, 0.15, 80))))}<path transform="translate(320 26)" d="${heart(13)}" fill="${color(58, 0.23, 20)}"></path>`,
  nowruz: () => {
    const r = seed(71);
    let b = "";
    for (let i = 0; i < 150; i++) {
      const x = r(10, 390),
        t = r(24, 52),
        q = Math.max(0, 30 - Math.min(x, 400 - x)),
        y0 = 102 + q * q * 0.026;
      b += `<path d="M${round(x)} ${round(y0)}Q${round(x + r(-4, 4))} ${round(y0 - t * 0.5)} ${round(x + r(-11, 11) - (x < 30 ? q * 0.5 : -q * 0.5))} ${round(y0 - t)}" stroke="${color([56, 64, 72, 80][i % 4], 0.18, [143, 138, 132, 126][i % 4])}"></path>`;
    }
    return `<g fill="none" stroke-width="3.800" stroke-linecap="round">${b}</g>${stroke("M2 134A38 38 0 0 1 38 101H362A38 38 0 0 1 398 134", color(58, 0.215, 26), 13)}${stroke("M6 127A34 34 0 0 1 38 97H362", color(74, 0.16, 30, 0.8), 2.4)}<g transform="translate(292 101) scale(.92)">${shape("M0 0C-34 -28 -54 0 -36 9C-22 15 -8 8 0 0C8 8 22 15 36 9C54 0 34 -28 0 0Z", color(65, 0.23, 27))}${shape("M-3 2L-24 38L-10 34L-2 43L4 4ZM3 2L24 38L10 34L2 43L-4 4Z", color(56, 0.21, 25))}${circle(0, 1, 8, color(72, 0.2, 28))}</g>${place(52, 97, 0.56, T.egg(230, 95, 1, -8))}${place(84, 96, 0.56, T.egg(60, 25, 1, 10))}`;
  },
  midsummer: () => {
    const r = seed(83);
    let a = "",
      b = "";
    for (let i = 0; i < 96; i++)
      a += T.leafy(r(-6, 406), 100 + r(-12, 9), r(0.9, 1.6), r(360), [46, 54, 62, 68][i % 4]);
    const n = 17;
    for (let i = 0; i < n; i++) {
      const x = -2 + (i * 404) / (n - 1),
        q = Math.abs(i / (n - 1) - 0.5) * 2;
      b += place(
        x,
        98 + r(-7, 5) + q * q * 10,
        1,
        [T.daisy(17 + q * 7), T.poppy(15 + q * 5), T.corn(15), T.daisy(15 + q * 4)][i % 4],
        r(80),
      );
    }
    return (
      a +
      b +
      place(6, 132, 1, T.poppy(17), 20) +
      place(-2, 158, 1, T.daisy(14), 0) +
      place(396, 134, 1, T.daisy(18), 20) +
      place(402, 160, 1, T.corn(13), 0)
    );
  },
};
export const dress = (y: Occasion, i: number) =>
  `<svg class="year-wear" data-i="${i}" viewBox="0 0 400 200">${wear[y.id]()}</svg>`;
// the little picture that sits on the slider, the switch and the button
const bit: Record<OccasionId, () => string> = {
  halloween: () => place(0, 38, 0.64, T.pumpkin(1, true, 50, true)),
  yalda: () => place(0, 48, 0.86, T.half(1, 0, true)),
  newyear: () =>
    `${circle(0, 0, 52, color(30, 0.09, 270))}${shape("M0 -44l12 29 31 3-24 20 7 31-26-17-26 17 7-31-24-20 31-3z", sphere(color(97, 0.09, 98), color(84, 0.16, 82)))}`,
  valentine: () =>
    `<path d="${heart(48)}" transform="translate(0 4)" fill="${sphere([color(84, 0.12, 15), 0], [color(63, 0.22, 18), 0.5], [color(46, 0.19, 14), 1])}"></path>`,
  nowruz: () => place(0, 42, 1, T.apple(1, true)),
  midsummer: () => T.daisy(56),
};
export const bits = () =>
  `<svg class="year-defs" width="0" height="0" aria-hidden="true">${occasions.map((y) => `<symbol id="year-bit-${y.id}" viewBox="-60 -60 120 120" overflow="visible">${bit[y.id]()}</symbol>`).join("")}</svg>`;
