// Everything that stands on the little world, each drawn from its foot at 0,0 upward.
import {
  type Random,
  stamp,
  round,
  seed,
  color,
  fall,
  sweep,
  sphere,
  fade,
  shape,
  stroke,
  circle,
  ellipse,
  place,
  mirror,
  shadow,
  glow,
  heart,
  tree,
} from "./kit";
const lit = fall(color(96, 0.09, 98), color(86, 0.16, 80), color(74, 0.17, 58));
const pane = (x: number, y: number, w: number, h: number, rot = 0, cross = true) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${circle(0, -h * 0.45, h * 1.25, fade([color(84, 0.16, 72, 0.5), 0], [color(80, 0.16, 65, 0), 1]))}${shape(`M${-w / 2} 0V${-h * 0.62}Q${-w / 2} ${-h} 0 ${-h}Q${w / 2} ${-h} ${w / 2} ${-h * 0.62}V0Z`, lit)}${cross ? stroke(`M0 0V${-h}M${-w / 2} ${-h * 0.45}H${w / 2}`, color(27, 0.06, 310), 2.6) : ""}</g>`;

/* Halloween */
export const pumpkin = (s = 1, face = true, hue = 50, bare = false) => {
  const rib = (x: number, rx: number, ry: number, l: number) =>
    ellipse(
      x,
      -56,
      rx,
      ry,
      sphere(
        [color(l + 13, 0.15, hue + 16), 0],
        [color(l, 0.18, hue), 0.5],
        [color(l - 19, 0.15, hue - 10), 1],
      ),
    );
  const cut = fall(color(97, 0.09, 100), color(88, 0.17, 84), color(76, 0.18, 62));
  return `<g transform="scale(${s})">${bare ? "" : shadow(104)}${rib(-64, 34, 46, 60)}${rib(64, 34, 46, 56)}${rib(-37, 38, 54, 65)}${rib(37, 38, 54, 61)}${rib(0, 38, 58, 69)}
 ${shape("M-9 -108C-10 -128 -20 -138 -32 -142L-24 -154C-6 -150 8 -134 10 -108Q0 -103 -9 -108Z", sweep(color(56, 0.1, 125), color(38, 0.08, 135)))}
 ${
   face
     ? `${bare ? "" : glow(0, -52, 120, 86, 0.17, 75, 0.42)}<g fill="${color(38, 0.12, 40)}" transform="translate(2.500 -3)"><path d="M-46 -62L-20 -84L-12 -60Q-30 -52 -46 -62Z"></path><path d="M46 -62L20 -84L12 -60Q30 -52 46 -62Z"></path><path d="M-56 -40Q-44 -34 -36 -35L-32 -26L-22 -34Q0 -30 22 -34L32 -26L36 -35Q44 -34 56 -40Q46 -10 24 -8L18 -17L6 -7L-6 -7L-18 -17L-24 -8Q-46 -10 -56 -40Z"></path></g>
 <g fill="${cut}"><path d="M-46 -62L-20 -84L-12 -60Q-30 -52 -46 -62Z"></path><path d="M46 -62L20 -84L12 -60Q30 -52 46 -62Z"></path><path d="M0 -58L-7 -44H7Z"></path><path d="M-56 -40Q-44 -34 -36 -35L-32 -26L-22 -34Q0 -30 22 -34L32 -26L36 -35Q44 -34 56 -40Q46 -10 24 -8L18 -17L6 -7L-6 -7L-18 -17L-24 -8Q-46 -10 -56 -40Z"></path></g>`
     : ""
 }</g>`;
};
export const cat = (
  col = color(17, 0.035, 300),
  eyes = color(88, 0.18, 100),
  rim = color(60, 0.14, 330),
) =>
  `${stroke("M20 -7C56 -2 62 -30 47 -44C38 -53 30 -44 37 -37", rim, 12)}<g fill="none" stroke="${rim}" stroke-width="3.500" stroke-linejoin="round"><path d="M-30 1C-42 -34 -25 -60 -15 -72H15C25 -60 42 -34 30 1M-21 -88L-20 -113L-5 -100M21 -88L20 -113L5 -100"></path><ellipse cy="-84" rx="22" ry="18"></ellipse></g>${stroke("M20 -7C56 -2 62 -30 47 -44C38 -53 30 -44 37 -37", col, 9)}${shape("M-30 1C-42 -34 -25 -60 -15 -72H15C25 -60 42 -34 30 1Z", col)}${ellipse(0, -84, 22, 18, col)}${shape("M-21 -88L-20 -113L-5 -100ZM21 -88L20 -113L5 -100Z", col)}${ellipse(-8, -85, 4.4, 5.4, eyes)}${ellipse(8, -85, 4.4, 5.4, eyes)}${ellipse(-8, -85, 1.3, 4.6, col)}${ellipse(8, -85, 1.3, 4.6, col)}`;
export const house = () => {
  const wall = sweep(color(24, 0.055, 302), color(33, 0.08, 318), color(43, 0.1, 335)),
    wall2 = sweep(color(21, 0.05, 300), color(31, 0.075, 315)),
    roof = sweep(color(19, 0.05, 292), color(29, 0.075, 300), color(47, 0.1, 330)),
    edge = color(62, 0.13, 340, 0.55);
  const hat = (x: number, y: number, w: number, h: number, k = 0) =>
    `${shape(`M${x - w} ${y}Q${x - w * 0.24} ${y - h * 0.3} ${x + k} ${y - h}Q${x + w * 0.3} ${y - h * 0.3} ${x + w} ${y - 6}Q${x} ${y + 15} ${x - w} ${y}Z`, roof)}${stroke(`M${x - w * 0.62} ${y - h * 0.13}Q${x} ${y - h * 0.06} ${x + w * 0.66} ${y - h * 0.16}M${x - w * 0.4} ${y - h * 0.28}Q${x} ${y - h * 0.21} ${x + w * 0.42} ${y - h * 0.3}M${x - w * 0.24} ${y - h * 0.46}Q${x} ${y - h * 0.4} ${x + w * 0.25} ${y - h * 0.47}`, color(58, 0.1, 325, 0.3), 2)}${stroke(`M${x + k} ${y - h}Q${x + w * 0.3} ${y - h * 0.3} ${x + w} ${y - 6}`, edge, 2.4)}`;
  return `${shadow(190, 0.45)}${shape("M-98 -196V-246H-76V-190Z", wall2)}${shape("M-101 -246H-73V-256H-101Z", roof)}
 ${shape("M-126 0L-132 -132L-26 -138L-26 0Z", wall2)}${hat(-80, -128, 74, 122, -8)}
 ${shape("M-44 0L-56 -246L58 -254L50 0Z", wall)}${shape("M34 -78L40 -196L106 -202L99 -96Q70 -58 34 -78Z", wall)}${hat(73, -192, 50, 108, 10)}
 ${hat(1, -238, 92, 196, 12)}${stroke("M13 -434V-466M2 -455H26", color(24, 0.05, 300), 3)}${shape("M13 -468Q22 -482 34 -478Q27 -472 26 -464Q19 -470 13 -462Q7 -470 0 -464Q-1 -472 -8 -478Q4 -482 13 -468Z", color(20, 0.05, 300))}
 ${pane(-2, -158, 30, 54, -2)}${pane(73, -126, 24, 40, 3)}${pane(-82, -68, 26, 42, -1)}${pane(4, -296, 17, 28, 0, false)}
 ${shape("M-24 0V-52Q-24 -86 2 -88Q28 -86 28 -52V0Z", color(20, 0.05, 300))}${shape("M-17 0V-50Q-17 -78 2 -80Q21 -78 21 -50V0Z", lit)}${stroke("M2 0V-80", color(27, 0.06, 310), 3)}${circle(9, -38, 2.6, color(27, 0.06, 310))}
 ${shape("M-34 0H38L46 9H-42Z", color(48, 0.09, 330))}${shape("M-17 10H21L64 62H-62Z", fall(color(86, 0.15, 78, 0.5), color(80, 0.15, 65, 0)))}`;
};
export const bare = (sd: number, len = 104, col = color(19, 0.045, 300)) => {
  const t = tree(seed(sd), { len, w: 30, deep: 6, bend: 0.9, spread: 0.6 });
  return `${shadow(70, 0.4)}${shape(t.d, col)}${shape("M-30 6Q-12 -4 -14 -26H14Q12 -4 34 6Z", col)}`;
};
export const grave = (t: number, s = 1) =>
  `<g transform="scale(${s}) rotate(${t})">${shape("M-24 4V-46Q-24 -72 0 -72Q24 -72 24 -46V4Z", sweep(color(38, 0.04, 300), color(56, 0.05, 320)))}${stroke("M0 -56V-32M-8 -47H8", color(30, 0.04, 300), 4)}</g>`;
export const fence = (n: number, rnd: Random) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = i * 25,
      h = rnd(46, 64),
      t = rnd(-7, 7);
    s += `<path transform="translate(${x} 4) rotate(${round(t)})" d="M-6 0V${round(-h + 9)}L0 ${round(-h)}L6 ${round(-h + 9)}V0Z"></path>`;
  }
  return `<g fill="${color(22, 0.045, 305)}"><path d="M-14 -20L${n * 25 - 12} -26V-19L-14 -13ZM-14 -39L${n * 25 - 12} -43V-36L-14 -32Z"></path>${s}</g>`;
};

/* Yalda */
export const flame = (x: number, y: number, s = 1) =>
  `${glow(x, y - 14 * s, 58 * s, 88, 0.14, 78, 0.6)}${shape(`M${x} ${round(y - 42 * s)}C${round(x + 15 * s)} ${round(y - 21 * s)} ${round(x + 12 * s)} ${round(y - 3 * s)} ${x} ${y}C${round(x - 12 * s)} ${round(y - 3 * s)} ${round(x - 15 * s)} ${round(y - 21 * s)} ${x} ${round(y - 42 * s)}Z`, fall(color(84, 0.17, 68), color(93, 0.13, 92)))}${shape(`M${x} ${round(y - 24 * s)}C${round(x + 7 * s)} ${round(y - 14 * s)} ${round(x + 6 * s)} ${round(y - 3 * s)} ${x} ${round(y - 2 * s)}C${round(x - 6 * s)} ${round(y - 3 * s)} ${round(x - 7 * s)} ${round(y - 14 * s)} ${x} ${round(y - 24 * s)}Z`, color(98.5, 0.04, 98))}`;
export const candle = (h = 90, w = 26) =>
  `${shadow(w * 1.6)}${shape(`M${-w / 2} 0V${-h + 4}Q0 ${-h - 7} ${w / 2} ${-h + 4}V0Q0 6 ${-w / 2} 0Z`, sweep(color(80, 0.06, 70), color(96, 0.03, 85), color(86, 0.06, 72)))}${shape(`M${-w / 2} ${-h + 3}Q0 ${-h - 7} ${w / 2} ${-h + 3}V${-h + 22}q-4 8 -8 0q-4 -8 -8 2q-6 11 -10 -4z`, color(98, 0.02, 88))}${flame(0, -h, 0.95)}`;
export const pom = (s = 1) =>
  `<g transform="scale(${s})">${shadow(60)}${shape("M-17 -106L-27 -134L-11 -124L-5 -140L3 -125L17 -138L15 -106Z", fall(color(58, 0.17, 28), color(42, 0.16, 20)))}${shape("M0 -112C44 -112 58 -78 56 -52C54 -20 28 1 0 1C-28 1 -54 -20 -56 -52C-58 -78 -44 -112 0 -112Z", sphere([color(68, 0.18, 24), 0], [color(53, 0.21, 21), 0.42], [color(32, 0.14, 14), 1]))}${stroke("M-39 -70Q-34 -88 -19 -96", color(88, 0.08, 30, 0.8), 7)}</g>`;
export const half = (s = 1, rot = 0, bare = false) => {
  const rnd = seed(77);
  let q = "";
  for (let k = 0; k < 6; k++) {
    const a0 = k * 60 + 12;
    for (let r = 0; r < 3; r++)
      for (let i = 0; i <= r + 1; i++) {
        const a = ((a0 + ((i + 0.5) / (r + 2) - 0.5) * 44) * Math.PI) / 180,
          d = 15 + r * 12.5,
          x = Math.cos(a) * d,
          y = Math.sin(a) * d - 56;
        q += ellipse(
          x,
          y,
          5.6,
          7.2,
          sphere(
            [color(80, 0.13, 20), 0],
            [color(rnd(50, 58), 0.22, 19), 0.4],
            [color(36, 0.16, 15), 1],
          ),
          a * 57.3 + 90,
        );
      }
  }
  return `<g transform="scale(${s})">${bare ? "" : shadow(60)}<g transform="rotate(${rot} 0 -56)">${shape("M-13 -108L-20 -128L-8 -120L0 -133L8 -120L20 -128L13 -108Z", color(44, 0.16, 20))}${circle(0, -56, 57, sphere([color(58, 0.2, 22), 0], [color(38, 0.16, 16), 1]))}${circle(0, -56, 51, sphere([color(96, 0.04, 80), 0], [color(86, 0.08, 60), 1]))}${q}</g></g>`;
};
export const melon = (s = 1) => {
  let q = "";
  for (const [r, n] of [
    [34, 4],
    [56, 6],
    [76, 8],
  ])
    for (let i = 0; i < n; i++) {
      const a = ((18 + (i / (n - 1)) * 144) * Math.PI) / 180;
      q += ellipse(
        Math.cos(a) * r,
        -100 + Math.sin(a) * r,
        3.4,
        5.8,
        color(21, 0.03, 40),
        90 - (18 + (i / (n - 1)) * 144) + 180,
      );
    }
  return `<g transform="scale(${s}) rotate(-8)">${shadow(96)}${shape("M-104 -100A104 104 0 0 0 104 -100Z", sweep(color(40, 0.12, 150), color(56, 0.15, 145), color(36, 0.1, 152)))}${shape("M-96 -100A96 96 0 0 0 96 -100Z", color(92, 0.07, 125))}${shape("M-88 -100A88 88 0 0 0 88 -100Z", fall(color(68, 0.2, 20), color(56, 0.22, 20)))}${shape("M-104 -100H104V-105Q0 -112 -104 -105Z", color(80, 0.13, 18))}${q}</g>`;
};
export const lantern = () => {
  const brass = sweep(
      color(48, 0.08, 65),
      color(82, 0.12, 82),
      color(94, 0.08, 92),
      color(66, 0.11, 72),
      color(42, 0.08, 60),
    ),
    glass = [
      "oklch(66% .19 25)",
      "oklch(82% .15 85)",
      "oklch(64% .14 240)",
      "oklch(70% .14 160)",
      "oklch(62% .17 330)",
    ];
  let top = "";
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 7; i++) {
      const x = -66 + i * 22 + (r % 2 ? 11 : 0),
        y = -250 + r * 17;
      if (Math.abs(x) < 73)
        top += shape(
          `M${x} ${y - 15}L${x + 10} ${y}L${x} ${y + 15}L${x - 10} ${y}Z`,
          glass[(i * 2 + r * 3) % 5],
        );
    }
  let holes = "";
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 7 - r; i++) {
      const w = 66 - r * 18,
        x = -w + i * ((2 * w) / (6 - r));
      holes += circle(x, -304 - r * 17, 3.7 - r * 0.4, color(93, 0.13, 88));
    }
  return `${glow(0, -160, 330, 86, 0.15, 72, 0.62)}${shadow(120, 0.45)}${shape("M-86 0L-78 -18H78L86 0Q0 14 -86 0Z", brass)}${shape("M-66 -18L-74 -38H74L66 -18Z", brass)}
 ${shape("M-66 -38L-82 -276H82L66 -38Z", fall(color(72, 0.17, 55), color(90, 0.15, 85), color(80, 0.17, 66)))}${glow(0, -120, 96, 99, 0.05, 95, 0.95)}
 ${shape("M-13 -38V-92Q0 -98 13 -92V-38Z", sweep(color(86, 0.05, 75), color(99, 0.02, 90), color(88, 0.06, 75)))}${flame(0, -94, 1.15)}
 <g opacity=".93">${top}</g>${stroke("M-79 -230H79", color(50, 0.09, 65), 5)}${stroke("M-24 -38L-29 -276M24 -38L29 -276", color(48, 0.09, 62), 5)}${stroke("M-66 -38L-82 -276M66 -38L82 -276", brass.startsWith("url") ? color(70, 0.11, 75) : brass, 7)}
 ${shape("M-98 -276H98L90 -290H-90Z", brass)}${shape("M-88 -290C-84 -340 -44 -362 -16 -372H16C44 -362 84 -340 88 -290Z", brass)}${holes}
 ${shape("M-14 -372Q-20 -388 0 -396Q20 -388 14 -372Z", brass)}<circle cx="0" cy="-414" r="17" fill="none" stroke="${color(74, 0.11, 78)}" stroke-width="6"></circle>
 ${shape("M-90 -291C-86 -341 -46 -363 -17 -373H12C-10 -352 -28 -354 -36 -334C-46 -324 -60 -326 -66 -308C-74 -300 -82 -304 -90 -291Z", color(97, 0.012, 260))}${shape("M-8 -392Q-14 -388 0 -399Q15 -392 12 -384Q0 -392 -8 -384Z", color(97, 0.012, 260))}`;
};
export const cypress = (h = 200, snow = true) => {
  const w = h * 0.17;
  return `${shape(`M0 ${-h}C${w * 0.5} ${-h * 0.8} ${w * 1.1} ${-h * 0.42} ${w} ${-h * 0.2}C${w * 0.9} ${-h * 0.02} ${w * 0.4} 0 0 0C${-w * 0.4} 0 ${-w * 0.9} ${-h * 0.02} ${-w} ${-h * 0.2}C${-w * 1.1} ${-h * 0.42} ${-w * 0.5} ${-h * 0.8} 0 ${-h}Z`, sweep(color(46, 0.06, 215), color(32, 0.06, 235), color(24, 0.06, 265)))}${snow ? shape(`M0 ${-h}C${-w * 0.5} ${-h * 0.8} ${-w * 1.1} ${-h * 0.42} ${-w} ${-h * 0.2}C${-w * 0.75} ${-h * 0.34} ${-w * 0.62} ${-h * 0.3} ${-w * 0.55} ${-h * 0.42}C${-w * 0.35} ${-h * 0.5} ${-w * 0.42} ${-h * 0.62} ${-w * 0.2} ${-h * 0.68}C${-w * 0.1} ${-h * 0.8} ${w * 0.06} ${-h * 0.86} 0 ${-h}Z`, color(91, 0.025, 265)) : ""}`;
};
export const nuts = () => {
  const rnd = seed(9);
  let q = "";
  for (let i = 0; i < 34; i++) {
    const x = rnd(-52, 52),
      y = -44 - rnd(0, 24) * (1 - Math.abs(x) / 60);
    const k = i % 3;
    q +=
      k === 0
        ? ellipse(x, y, 8.5, 6.4, sphere(color(84, 0.09, 85), color(62, 0.1, 75)), rnd(180))
        : k === 1
          ? `${ellipse(x, y, 8, 6, sphere(color(88, 0.06, 85), color(72, 0.07, 75)), i * 31)}${ellipse(x, y, 5, 2.4, color(70, 0.13, 130), i * 31)}`
          : circle(x, y, 6.6, sphere(color(58, 0.12, 40), color(36, 0.09, 30)));
  }
  return `${shadow(66)}${q}${shape("M-64 -44H64C60 -12 34 0 22 2H-22C-34 0 -60 -12 -64 -44Z", sweep(color(44, 0.12, 240), color(66, 0.13, 225), color(40, 0.12, 250)))}${stroke("M-58 -30Q0 -18 58 -30", color(92, 0.04, 220), 3.4)}${stroke("M-48 -16Q0 -4 48 -16", color(84, 0.12, 85), 2.4)}`;
};
export const book = () =>
  `${shadow(80)}${shape("M-78 -8L-70 -44Q-34 -56 0 -38Q34 -56 70 -44L78 -8Q38 -20 0 -2Q-38 -20 -78 -8Z", color(40, 0.13, 20))}${shape("M-72 -13L-65 -48Q-32 -58 0 -41V-7Q-36 -24 -72 -13Z", sweep(color(97, 0.025, 88), color(86, 0.05, 80)))}${shape("M72 -13L65 -48Q32 -58 0 -41V-7Q36 -24 72 -13Z", sweep(color(88, 0.05, 80), color(98, 0.02, 90)))}${stroke("M-56 -40Q-34 -45 -12 -37M-59 -31Q-36 -36 -12 -28M-62 -22Q-38 -28 -12 -18M12 -37Q34 -45 56 -40M12 -28Q36 -36 59 -31M12 -18Q38 -28 62 -22", color(55, 0.06, 60, 0.7), 1.8)}`;

/* New Year */
export const tower = () => {
  const wall = sweep(color(38, 0.07, 265), color(54, 0.09, 285), color(70, 0.09, 325)),
    trim = sweep(color(70, 0.06, 270), color(92, 0.03, 280)),
    roof = sweep(color(24, 0.07, 265), color(38, 0.1, 280), color(56, 0.12, 320)),
    snow = color(97, 0.012, 260);
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180,
      r = i % 3 ? 38 : 35;
    ticks += `M${round(Math.sin(a) * r)} ${round(-Math.cos(a) * r)}L${round(Math.sin(a) * 43)} ${round(-Math.cos(a) * 43)}`;
  }
  return `${shadow(120, 0.45)}${shape("M-62 0L-54 -30V-262H54V-30L62 0Z", wall)}${stroke("M-54 -92H54M-54 -178H54", color(84, 0.05, 290, 0.55), 5)}
 ${pane(-24, -108, 19, 46)}${pane(24, -108, 19, 46)}${pane(-24, -194, 17, 40)}${pane(24, -194, 17, 40)}${shape("M-22 0V-40Q0 -68 22 -40V0Z", lit)}${stroke("M0 0V-54", color(30, 0.07, 280), 3)}
 ${shape("M-74 -258H74L66 -272H-66Z", trim)}${shape("M-68 -272V-384H68V-272Z", wall)}${shape("M-80 -382H80L70 -398H-70Z", trim)}
 ${glow(0, -328, 110, 90, 0.14, 85, 0.55)}${circle(0, -328, 50, color(34, 0.08, 275))}${circle(0, -328, 46, sphere(color(99, 0.03, 95), color(90, 0.11, 86)))}<g transform="translate(0 -328)">${stroke(ticks, color(30, 0.07, 275), 4)}${stroke("M0 4V-27", color(26, 0.08, 275), 6)}${stroke("M-.500 6L-3 -37", color(26, 0.08, 275), 3.6)}${circle(0, 0, 4.6, color(58, 0.2, 25))}</g>
 ${shape("M-72 -398Q-20 -430 0 -540Q20 -430 72 -398Z", roof)}${shape("M-74 -396Q-24 -428 -1 -536Q4 -470 -12 -446Q-16 -424 -34 -420Q-44 -402 -58 -406Q-66 -396 -74 -396Z", snow)}${stroke("M0 -540V-566", color(80, 0.12, 85), 4)}${shape("M0 -588l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z", color(90, 0.15, 90))}
 ${shape("M-78 -386Q-40 -404 -10 -394Q30 -404 80 -388Q60 -382 44 -386Q20 -378 0 -385Q-30 -376 -78 -386Z", snow)}${shape("M-76 -262Q-40 -278 0 -268Q40 -278 76 -264Q40 -254 20 -260Q-20 -250 -76 -262Z", snow)}`;
};
export const cottage = (w: number, h: number, hue: number, l = 52, s = 1) =>
  `<g transform="scale(${s})">${shadow(w * 0.75)}${shape(`M${-w / 2} 0V${-h}H${w / 2}V0Z`, sweep(color(l - 8, 0.1, hue), color(l + 14, 0.12, hue)))}${shape(`M${-w * 0.62} ${-h + 4}L0 ${-h - w * 0.55}L${w * 0.62} ${-h + 4}Z`, color(30, 0.07, 280))}${shape(`M${-w * 0.66} ${-h + 8}Q${-w * 0.3} ${-h - w * 0.34} 0 ${-h - w * 0.6}Q${w * 0.3} ${-h - w * 0.34} ${w * 0.66} ${-h + 8}Q${w * 0.5} ${-h + 13} ${w * 0.42} ${-h - 2}Q${w * 0.22} ${-h - 3} ${w * 0.16} ${-h - w * 0.2}Q0 ${-h - w * 0.18} ${-w * 0.1} ${-h - w * 0.24}Q${-w * 0.24} ${-h + 2} ${-w * 0.4} ${-h - 3}Q${-w * 0.5} ${-h + 13} ${-w * 0.66} ${-h + 8}Z`, color(96, 0.014, 262))}${pane(-w * 0.24, -h * 0.32, w * 0.2, h * 0.4)}${pane(w * 0.24, -h * 0.32, w * 0.2, h * 0.4)}${shape(`M${-w * 0.08} 0V${-h * 0.42}H${w * 0.1}V0Z`, color(34, 0.08, 30))}</g>`;
const lampColors: readonly (readonly [number, number, number])[] = [
  [82, 0.17, 85],
  [68, 0.2, 25],
  [76, 0.14, 200],
  [74, 0.17, 340],
];
export const fir = (h = 210, lamps = true) => {
  let s = "",
    l = "";
  const n = 5;
  for (let i = 0; i < n; i++) {
    const y = -h + i * h * 0.17,
      w = h * (0.13 + i * 0.062),
      b = y + h * 0.3;
    s += shape(
      `M0 ${round(y)}Q${round(w * 0.4)} ${round(b - h * 0.1)} ${round(w)} ${round(b)}Q${round(w * 0.5)} ${round(b + h * 0.035)} 0 ${round(b + h * 0.02)}Q${round(-w * 0.5)} ${round(b + h * 0.035)} ${round(-w)} ${round(b)}Q${round(-w * 0.4)} ${round(b - h * 0.1)} 0 ${round(y)}Z`,
      sweep(color(48, 0.09, 170), color(34, 0.08, 185), color(26, 0.07, 220)),
    );
    s += shape(
      `M0 ${round(y)}Q${round(-w * 0.4)} ${round(b - h * 0.1)} ${round(-w)} ${round(b)}Q${round(-w * 0.7)} ${round(b - h * 0.05)} ${round(-w * 0.45)} ${round(b - h * 0.06)}Q${round(-w * 0.3)} ${round(b - h * 0.12)} 0 ${round(y + h * 0.1)}Z`,
      color(94, 0.02, 262),
    );
    if (lamps)
      for (let k = 0; k < 3 + i; k++) {
        const u = ((k + 0.5) / (3 + i)) * 2 - 1,
          x = u * w * 0.8,
          yy = b - h * 0.02 + Math.cos(u * 1.5) * h * 0.018,
          q = lampColors[(k + i) % 4];
        l += stamp(
          glow(0, 0, 11, ...q, 0.75) + circle(0, 0, 3.7, color(q[0] + 8, q[1] * 0.7, q[2])),
          `translate(${round(x)} ${round(yy)})`,
        );
      }
  }
  return `${shadow(h * 0.4)}${shape("M-9 4V-34H9V4Z", color(32, 0.06, 45))}<g transform="translate(0 -14)">${s}${l}${lamps ? shape(`M0 ${-h - 22}l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z`, color(91, 0.15, 92)) : ""}</g>`;
};

/* Valentine's */
export const loveTree = () => {
  const rnd = seed(41);
  const inside = (x: number, y: number) => {
    x /= 1.13;
    const a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y < 0;
  };
  let back = "",
    mid = "",
    front = "";
  for (let i = 0; i < 560; i++) {
    const x = rnd(-1.35, 1.35),
      y = rnd(-1.1, 1.3);
    if (!inside(x, y)) continue;
    const X = x * 146,
      Y = -296 - y * 146,
      s = rnd(9, 17),
      lightness = 48 + (y + 1) * 13 - x * 7 + rnd(-5, 6),
      t = rnd(-28, 28);
    const m = stamp(
      `<path d="${heart(10)}" fill="${color(Math.round(lightness / 6) * 6, 0.19 - (lightness > 72 ? 0.05 : 0), i % 7 === 0 ? 28 : i % 3 ? 8 : 355)}"></path>`,
      `translate(${round(X)} ${round(Y)}) rotate(${Math.round(t)}) scale(${(s / 10).toFixed(1)})`,
    );
    if (i % 3 === 0) back += m;
    else if (i % 3 === 1) mid += m;
    else front += m;
  }
  const bark = sweep(color(34, 0.07, 20), color(50, 0.08, 30), color(38, 0.08, 10));
  return `${shadow(130, 0.36)}${shape("M-26 4C-14 -40 -18 -90 -14 -150C-30 -190 -70 -210 -92 -250L-78 -256C-56 -224 -26 -206 -6 -196C-4 -230 -6 -260 -2 -300H12C10 -260 12 -230 14 -198C36 -210 60 -226 80 -258L92 -250C74 -206 34 -186 18 -150C20 -90 20 -40 34 4Q4 12 -26 4Z", bark)}${back}${mid}${front}
 ${stroke("M70 -196V-54M118 -208V-54", color(88, 0.05, 60), 3)}${shape("M62 -54H126V-45H62Z", color(56, 0.11, 45))}${place(82, -54, 0.62, bird(color(76, 0.13, 235)))}${place(108, -54, 0.62, mirror(bird(color(82, 0.13, 75))))}`;
};
export const bird = (col: string) =>
  `${shape("M-34 -20L-58 -10L-52 -26L-60 -34Z", col)}${shape("M-38 -22C-34 -48 -6 -56 10 -50C16 -70 44 -70 46 -48C48 -20 26 0 2 0C-20 0 -36 -8 -38 -22Z", col)}${shape("M-26 -26C-10 -40 12 -34 14 -18C2 -8 -18 -10 -26 -26Z", color(100, 0, 0, 0.32))}${shape("M44 -52L60 -46L45 -41Z", color(78, 0.16, 65))}${circle(32, -52, 3.6, color(20, 0.03, 300))}${stroke("M-4 0V8M8 0V8", color(50, 0.1, 50), 3)}`;
export const mailbox = () =>
  `${shadow(52)}${shape("M-8 2V-96H8V2Z", sweep(color(44, 0.07, 45), color(64, 0.09, 55)))}${shape("M-56 -92V-140Q-56 -174 -26 -174H34Q62 -174 62 -140V-92Z", sweep(color(58, 0.2, 18), color(68, 0.19, 16)))}${shape("M-56 -92V-140Q-56 -174 -26 -174Q4 -174 4 -140V-92Z", color(45, 0.18, 15))}<g transform="translate(-26 -132) rotate(-13)">${letter(0.62)}</g><g transform="translate(-22 -112) rotate(6)">${letter(0.62)}</g>${shape("M-56 -92V-112H4V-92Z", color(38, 0.16, 15))}${stroke("M40 -142V-190", color(88, 0.06, 75), 5)}${shape("M40 -192H64L57 -181L64 -170H40Z", color(86, 0.14, 85))}`;
export const letter = (s = 1) =>
  `<g transform="scale(${s})">${shape("M-56 -38H56V38H-56Z", color(95, 0.025, 60))}${shape("M-56 38L-6 -4H6L56 38Z", color(89, 0.045, 50))}${shape("M-56 -38L0 14L56 -38Z", color(98, 0.015, 70))}${stroke("M-56 -38L0 14L56 -38", color(76, 0.07, 40), 2.4)}<path transform="translate(0 6)" d="${heart(15)}" fill="${color(58, 0.22, 18)}"></path></g>`;
export const gift = (hue = 8, l = 68) =>
  `${shadow(56)}${shape("M-46 0V-60H46V0Z", sweep(color(l - 6, 0.16, hue), color(l + 8, 0.13, hue)))}${shape("M-53 -58V-82H53V-58Z", sweep(color(l + 2, 0.16, hue), color(l + 14, 0.12, hue)))}${shape("M-9 0V-82H9V0Z", color(94, 0.05, 80))}${shape("M0 -82C-40 -76 -48 -118 -26 -118C-10 -118 -2 -96 0 -82C2 -96 10 -118 26 -118C48 -118 40 -76 0 -82Z", color(94, 0.05, 80))}${shape("M-6 -84C-28 -82 -36 -106 -26 -107C-16 -108 -8 -96 -6 -84ZM6 -84C28 -82 36 -106 26 -107C16 -108 8 -96 6 -84Z", color(78, 0.08, 60))}`;
export const balloon = (hue = 10, l = 66) =>
  `<path transform="translate(0 -92) scale(1.08 1.12)" d="${heart(62)}" fill="${sphere([color(l + 20, 0.09, hue), 0], [color(l, 0.18, hue), 0.5], [color(l - 16, 0.17, hue - 6), 1])}"></path>${stroke("M-20 -52L-11 -10M20 -52L11 -10", color(90, 0.04, 60), 2)}${shape("M-14 -12H14L10 10H-10Z", sweep(color(50, 0.09, 55), color(70, 0.1, 65)))}`;

/* Nowruz */
const blossom = (x: number, y: number, r: number, l: number, h: number, t: number) =>
  stamp(
    `${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-5.8" rx="4.2" ry="5.6" transform="rotate(${a})" fill="${color(l, 0.075, h)}"></ellipse>`).join("")}<circle r="2.4" fill="${color(72, 0.17, 20)}"></circle>`,
    `translate(${round(x)} ${round(y)}) rotate(${Math.round(t)}) scale(${(r / 10).toFixed(2)})`,
  );
export const cherry = () => {
  const rnd = seed(23),
    t = tree(rnd, { len: 104, w: 34, deep: 5, bend: 0.7, spread: 0.62, keep: 0.8 });
  let puff = "",
    fl = "";
  for (const [x, y] of t.tips) {
    puff += circle(
      x + rnd(-8, 8),
      y + rnd(-10, 6),
      rnd(24, 38),
      color(rnd() > 0.5 ? 84 : 78, 0.085, rnd() > 0.4 ? 2 : 350),
    );
  }
  for (const [x, y] of t.tips)
    for (let k = 0; k < 3; k++)
      fl += blossom(
        x + rnd(-30, 30),
        y + rnd(-32, 24),
        rnd(8, 14.5),
        [97, 93, 89][k],
        [10, 355, 2][k],
        rnd(72),
      );
  return `${shadow(130, 0.32)}${shape(t.d, sweep(color(32, 0.06, 35), color(50, 0.08, 45)))}${shape("M-36 6Q-14 -6 -16 -34H16Q14 -6 40 6Z", color(38, 0.07, 38))}<g opacity=".9">${puff}</g>${fl}`;
};
export const sabzeh = () => {
  const rnd = seed(31);
  let b = "";
  for (let i = 0; i < 78; i++) {
    const x = rnd(-62, 62),
      t = rnd(70, 116) - Math.abs(x) * 0.34,
      q = x * 1.18 + rnd(-12, 12);
    b += `<path d="M${round(x)} -40Q${round((x + q) / 2 + rnd(-4, 4))} ${round(-40 - t * 0.5)} ${round(q)} ${round(-40 - t)}" stroke="${color([58, 66, 74, 81][i % 4], 0.18, [142, 137, 132, 126][i % 4])}"></path>`;
  }
  return `${shadow(86)}<g fill="none" stroke-width="4.6" stroke-linecap="round">${b}</g>${shape("M-78 -48H78C74 -12 46 1 34 2H-34C-46 1 -74 -12 -78 -48Z", sweep(color(82, 0.04, 230), color(97, 0.01, 230), color(80, 0.05, 240)))}${shape("M-78 -48H78L76 -32H-76Z", sweep(color(48, 0.19, 25), color(61, 0.22, 26), color(46, 0.19, 24)))}${shape("M0 -40C-34 -66 -50 -38 -34 -30C-22 -25 -8 -32 0 -40C8 -32 22 -25 34 -30C50 -38 34 -66 0 -40Z", color(63, 0.23, 26))}${shape("M-3 -38L-20 -6L-8 -9L-2 -2L3 -36ZM3 -38L20 -6L8 -9L2 -2L-3 -36Z", color(54, 0.21, 25))}${circle(0, -39, 7.5, color(70, 0.2, 27))}`;
};
export const fishbowl = () =>
  `${shadow(70)}${circle(0, -60, 62, color(94, 0.04, 220, 0.55))}${shape("M-60 -72Q-30 -82 0 -72T60 -72A61 61 0 0 1 -60 -72Z", fall(color(78, 0.1, 215), color(60, 0.13, 232)))}${shape("M-60 -72Q-30 -82 0 -72T60 -72Q30 -62 0 -68T-60 -72Z", color(90, 0.06, 210))}<g transform="translate(-4 -40)">${shape("M22 0L46 -16Q42 0 47 14Z", color(72, 0.19, 45))}${shape("M-34 0C-22 -19 12 -19 28 0C12 17 -22 17 -34 0Z", sphere(color(80, 0.17, 62), color(62, 0.22, 34)))}${shape("M-6 -13Q8 -28 18 -10Z", color(70, 0.2, 42))}${circle(-21, -3, 3, color(18, 0.02, 40))}</g><g transform="translate(20 -20) scale(-.55 .55)">${shape("M22 0L46 -16Q42 0 47 14Z", color(74, 0.18, 50))}${shape("M-34 0C-22 -19 12 -19 28 0C12 17 -22 17 -34 0Z", color(70, 0.2, 42))}${circle(-21, -3, 3, color(18, 0.02, 40))}</g>${stroke("M-46 -84Q-38 -102 -20 -110", color(100, 0, 0, 0.9), 7)}${ellipse(0, -120, 34, 7, color(100, 0, 0, 0.25), 0, `stroke="${color(99, 0.01, 220)}" stroke-width="4.500"`)}`;
export const hyacinth = (hue = 300) => {
  let q = "";
  for (let r = 0; r < 11; r++) {
    const n = r < 2 ? 2 : r < 9 ? 4 : 3;
    for (let k = 0; k < n; k++) {
      const x = (k - (n - 1) / 2) * 17 + (r % 2 ? 5 : -3),
        y = -214 + r * 13.5;
      q += stamp(
        `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="3.8" ry="8.6" cy="-7" transform="rotate(${a})" fill="${color([56, 64, 72][(r + k) % 3] - Math.sign(Math.round(x / 14)) * 3, 0.17, hue)}"></ellipse>`).join("")}<circle r="2.6" fill="${color(92, 0.08, 95)}"></circle>`,
        `translate(${round(x)} ${round(y)}) rotate(${(r * 31 + k * 47) % 72})`,
      );
    }
  }
  return `${shadow(50)}${shape("M-5 -40V-190H5V-40Z", color(60, 0.15, 142))}${shape("M0 -46Q-46 -84 -54 -170Q-22 -130 0 -46ZM0 -46Q44 -92 50 -156Q18 -130 0 -46ZM-2 -46Q-22 -96 -20 -130Q2 -100 4 -46Z", fall(color(74, 0.16, 135), color(50, 0.14, 148)))}${q}${shape("M-40 -52H40L32 1Q0 8 -32 1Z", sweep(color(50, 0.12, 235), color(70, 0.12, 222), color(46, 0.12, 240)))}${shape("M-45 -56H45V-42H-45Z", sweep(color(58, 0.12, 232), color(80, 0.1, 218), color(54, 0.12, 238)))}`;
};
export const apple = (s = 1, bare = false) =>
  `<g transform="scale(${s})">${bare ? "" : shadow(48)}${shape("M0 -78C14 -90 46 -86 48 -48C50 -16 26 3 10 1Q0 -2 -10 1C-26 3 -50 -16 -48 -48C-46 -86 -14 -90 0 -78Z", sphere([color(74, 0.18, 30), 0], [color(58, 0.23, 26), 0.45], [color(38, 0.17, 22), 1]))}${stroke("M0 -76Q0 -94 10 -102", color(38, 0.07, 55), 5)}${shape("M4 -92Q22 -112 42 -98Q26 -82 4 -92Z", color(66, 0.17, 138))}</g>`;
export const egg = (h1: number, h2: number, s = 1, rot = 0) =>
  `<g transform="scale(${s}) rotate(${rot} 0 -30)">${shadow(26, 0.25)}${shape("M0 -68C20 -68 29 -38 29 -26C29 -8 16 0 0 0C-16 0 -29 -8 -29 -26C-29 -38 -20 -68 0 -68Z", sphere([color(92, 0.06, h1), 0], [color(76, 0.14, h1), 0.55], [color(58, 0.14, h1), 1]))}${stroke("M-27 -32L-18 -40L-9 -32L0 -40L9 -32L18 -40L27 -32", color(98, 0.02, h2), 4)}${stroke("M-28 -20Q0 -10 28 -20", color(66, 0.18, h2), 5)}${stroke("M-18 -53Q0 -46 18 -53", color(66, 0.18, h2), 4)}</g>`;
export const tulip = (h: number, hue: number, l = 64, lean = 0) =>
  `<g transform="rotate(${lean})">${stroke(`M0 4Q${lean * 0.4} ${-h * 0.5} 0 ${-h}`, color(56, 0.14, 142), 6)}${shape(`M0 0Q-34 ${-h * 0.3} -30 ${-h * 0.72}Q-6 ${-h * 0.4} 0 0ZM0 0Q30 ${-h * 0.24} 32 ${-h * 0.6}Q8 ${-h * 0.36} 0 0Z`, fall(color(70, 0.16, 136), color(48, 0.13, 146)))}<g transform="translate(0 ${-h})">${shape("M-26 -40C-14 -30 -8 -40 0 -54C8 -40 14 -30 26 -40C32 -6 18 8 0 8C-18 8 -32 -6 -26 -40Z", sweep(color(l - 8, 0.2, hue), color(l + 12, 0.17, hue + 6), color(l - 4, 0.2, hue)))}${shape("M0 -54C14 -34 14 -4 0 8C-14 -4 -14 -34 0 -54Z", color(l + 10, 0.17, hue + 8))}</g></g>`;

/* Midsummer */
const daisy20 = ((r) =>
    `${Array.from({ length: 12 }, (_, i) => `<ellipse cy="${round(-r * 0.62)}" rx="${round(r * 0.2)}" ry="${round(r * 0.46)}" transform="rotate(${i * 30})" fill="${i % 2 ? color(99, 0.01, 95) : color(94, 0.03, 90)}"></ellipse>`).join("")}<circle r="${round(r * 0.34)}" fill="${sphere(color(90, 0.17, 95), color(74, 0.17, 70))}"></circle>`)(
    20,
  ),
  poppy20 = ((r, hue) =>
    `${[0, 90, 180, 270].map((a, i) => `<ellipse cy="${round(-r * 0.46)}" rx="${round(r * 0.66)}" ry="${round(r * 0.6)}" transform="rotate(${a + 20})" fill="${color(i % 2 ? 62 : 68, 0.22, hue)}"></ellipse>`).join("")}<circle r="${round(r * 0.3)}" fill="${color(24, 0.05, 300)}"></circle>`)(
    20,
    30,
  ),
  corn20 = ((r) =>
    `${Array.from({ length: 9 }, (_, i) => `<path transform="rotate(${i * 40})" d="M0 0L${round(-r * 0.3)} ${round(-r)}L0 ${round(-r * 0.78)}L${round(r * 0.3)} ${round(-r)}Z" fill="${color(i % 2 ? 58 : 66, 0.18, 268)}"></path>`).join("")}<circle r="${round(r * 0.26)}" fill="${color(44, 0.17, 290)}"></circle>`)(
    20,
  );
export const daisy = (r = 16) => stamp(daisy20, `scale(${(r / 20).toFixed(2)})`);
export const poppy = (r = 16) => stamp(poppy20, `scale(${(r / 20).toFixed(2)})`);
export const corn = (r = 13) => stamp(corn20, `scale(${(r / 20).toFixed(2)})`);
export const leafy = (x: number, y: number, s: number, t: number, l = 56) =>
  stamp(
    `<path d="M0 0C6 -5 14 -5 20 0C14 5 6 5 0 0Z" fill="${color(l, 0.14, 140)}"></path>`,
    `translate(${round(x)} ${round(y)}) rotate(${Math.round(t)}) scale(${round(s)})`,
  );
export const ring = (r: number, n: number, sd: number, big = 1) => {
  const rnd = seed(sd);
  let a = "",
    b = "";
  for (let i = 0; i < n * 3; i++) {
    const t = (i / (n * 3)) * 6.283,
      rr = r + rnd(-7, 7);
    a += leafy(
      Math.cos(t) * rr,
      Math.sin(t) * rr,
      rnd(0.95, 1.5) * big,
      t * 57.3 + rnd(40, 140),
      [48, 56, 64][i % 3],
    );
  }
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.3) / n) * 6.283;
    b += place(
      Math.cos(t) * (r + rnd(-4, 4)),
      Math.sin(t) * (r + rnd(-4, 4)),
      1,
      [daisy(15 * big), poppy(12 * big), daisy(13 * big), corn(13 * big)][i % 4],
      rnd(90),
    );
  }
  return `<circle r="${r}" fill="none" stroke="${color(46, 0.11, 145)}" stroke-width="${10 * big}"></circle>${a}${b}`;
};
export const pole = () => {
  const rnd = seed(3);
  let l = "",
    fl = "";
  for (let i = 0; i < 66; i++) {
    const y = -8 - i * 6.5;
    l += leafy(
      rnd(-5, 5),
      y,
      rnd(1, 1.5),
      i % 2 ? rnd(-60, 10) : 180 + rnd(-10, 60),
      [46, 54, 62, 68][i % 4],
    );
  }
  for (let i = 0; i < 13; i++)
    fl += place(rnd(-7, 7), -30 - i * 31, 1, [daisy(13), corn(11), poppy(11)][i % 3], rnd(60));
  for (let i = 0; i < 40; i++) {
    const x = -112 + i * 5.7;
    l += leafy(x, -352 + rnd(-4, 4), rnd(1, 1.5), rnd(-70, 250), [48, 56, 64][i % 3]);
  }
  for (let i = 0; i < 9; i++)
    fl += place(
      -104 + i * 26,
      -352 + rnd(-3, 3),
      1,
      [poppy(12), daisy(14), corn(12)][i % 3],
      rnd(60),
    );
  const rib = (d: string, col: string) => stroke(d, col, 6);
  return `${shadow(80)}${rib("M-4 -424C-60 -330 -150 -250 -176 -96", color(70, 0.19, 25))}${rib("M-2 -424C-40 -320 -104 -220 -118 -60", color(88, 0.15, 90))}${rib("M4 -424C60 -330 150 -240 172 -96", color(68, 0.14, 240))}${rib("M2 -424C40 -320 96 -220 112 -60", color(92, 0.03, 90))}
 ${shape("M-7 4V-440H7V4Z", sweep(color(44, 0.07, 55), color(66, 0.09, 65)))}${shape("M-116 -358H116V-346H-116Z", color(52, 0.08, 60))}${l}${fl}
 <g transform="translate(-96 -286)">${stroke("M0 -66V-46", color(90, 0.05, 90), 3)}${ring(42, 12, 8, 0.9)}</g><g transform="translate(96 -286)">${stroke("M0 -66V-46", color(90, 0.05, 90), 3)}${ring(42, 12, 12, 0.9)}</g><g transform="translate(0 -458)">${ring(24, 9, 15, 0.8)}</g>`;
};
export const stem = (h: number, head: string, lean = 0) =>
  `<g transform="rotate(${round(lean)})">${stroke(`M0 4Q${round(lean * 0.6)} ${round(-h * 0.5)} 0 ${round(-h)}`, color(52, 0.13, 140), 3.6)}${leafy(0, -h * 0.35, 1.5, -38, 58)}${leafy(0, -h * 0.5, 1.3, 212, 52)}${place(0, -h, 1, head)}</g>`;
export const berries = () => {
  const rnd = seed(19);
  let q = "";
  for (let i = 0; i < 15; i++) {
    const row = i < 6 ? 0 : i < 11 ? 1 : 2,
      k = row === 0 ? i : row === 1 ? i - 6 : i - 11,
      n = [6, 5, 4][row],
      x = (k - (n - 1) / 2) * 20,
      y = -46 - row * 17;
    q += `<g transform="translate(${round(x)} ${y}) rotate(${round(rnd(-30, 30))})">${shape("M0 14C-16 4 -14 -13 0 -12C14 -13 16 4 0 14Z", sphere([color(76, 0.17, 30), 0], [color(58, 0.23, 25), 0.5], [color(44, 0.19, 22), 1]))}${shape("M-9 -11L0 -7L9 -11L4 -15L0 -19L-4 -15Z", color(60, 0.15, 138))}<g fill="${color(90, 0.1, 85)}"><circle cx="-4" cy="-2" r="1"></circle><circle cx="4" cy="-3" r="1"></circle><circle cx="0" cy="4" r="1"></circle></g></g>`;
  }
  return `${shadow(70)}${q}${shape("M-68 -46H68C62 -10 36 0 24 2H-24C-36 0 -62 -10 -68 -46Z", sweep(color(84, 0.03, 230), color(98, 0.01, 230), color(82, 0.04, 240)))}${stroke("M-63 -32Q0 -20 63 -32", color(60, 0.15, 250), 4)}`;
};
export const cabin = (s = 1) =>
  `<g transform="scale(${s})">${shadow(66)}${shape("M-46 0V-58H46V0Z", sweep(color(42, 0.15, 28), color(54, 0.17, 30)))}${shape("M-58 -52L0 -96L58 -52Z", color(34, 0.05, 40))}${stroke("M-58 -52L0 -96L58 -52", color(96, 0.01, 90), 5)}${shape("M-34 -14V-42H-10V-14ZM12 0V-44H34V0Z", color(97, 0.01, 90))}${shape("M-30 -18V-38H-14V-18Z", lit)}</g>`;
