// What is in the air on each occasion: fireworks, hearts, petals, fireflies, bats, snow.
import type { OccasionId } from "../../../lib/home/occasions";
import { clamp } from "../page";

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** How big it is, how it sways, and how fast. */
  r: number;
  sway: number;
  speed: number;
  color: string;
}
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  age: number;
  life: number;
  flash: boolean;
}

/** One kind of thing in the air. `step` moves it, draws it, and says whether it is still in the picture. */
interface Kind {
  readonly count: number;
  readonly glows?: boolean;
  /** `fresh` is true for the ones that are there from the start, so they are already spread out. */
  born(fresh: boolean): Bit;
  step(bit: Bit, seconds: number): boolean;
}

const between = (low: number, high: number) => low + (high - low) * Math.random();
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)] as T;

const petals = ["oklch(95% 0.04 10)", "oklch(88% 0.08 2)", "oklch(82% 0.1 355)"];
const hearts = ["oklch(72% 0.18 12)", "oklch(84% 0.1 15)", "oklch(64% 0.21 18)"];
const fires = ["88% 0.15 88", "72% 0.2 20", "82% 0.13 205", "76% 0.17 335", "84% 0.17 140"];

export function createAir(canvas: HTMLCanvasElement, room: HTMLElement) {
  const pen = canvas.getContext("2d");
  let [width, height, scale] = [0, 0, 1];
  let now: OccasionId | undefined;
  let bits: Bit[] = [];
  let sparks: Spark[] = [];
  let quiet = 0;

  function resize() {
    const density = Math.min(1.25, devicePixelRatio || 1);
    width = room.clientWidth;
    height = room.clientHeight;
    scale = width / 1536 + 0.35;
    canvas.width = width * density;
    canvas.height = height * density;
    pen?.setTransform(density, 0, 0, density, 0, 0);
  }

  const bit = (shape: Partial<Bit>): Bit => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 1,
    sway: between(0, 6),
    speed: 1,
    color: "white",
    ...shape,
  });

  function dot(pen: CanvasRenderingContext2D, x: number, y: number, r: number) {
    pen.beginPath();
    pen.arc(x, y, r, 0, 7);
    pen.fill();
  }
  /** Draws around 0,0 with the pen turned and scaled, then puts it back. */
  function around(
    pen: CanvasRenderingContext2D,
    { x, y }: { x: number; y: number },
    draw: () => void,
  ) {
    pen.save();
    pen.translate(x, y);
    draw();
    pen.restore();
  }

  function kinds(pen: CanvasRenderingContext2D): Readonly<Record<OccasionId, Kind | undefined>> {
    return {
      newyear: undefined,
      yalda: {
        count: 110,
        born: (fresh) =>
          bit({
            x: between(-40, width),
            y: fresh ? between(0, height) : -10,
            r: between(1, 3.6) * scale,
            vx: between(6, 26),
            vy: between(26, 70),
          }),
        step(flake, seconds) {
          flake.x += (flake.vx + Math.sin(flake.sway) * 14) * seconds;
          flake.y += flake.vy * seconds;
          pen.globalAlpha = 0.86;
          pen.fillStyle = flake.color;
          dot(pen, flake.x, flake.y, flake.r);
          return flake.y < height + 8;
        },
      },
      nowruz: {
        count: 34,
        born: (fresh) =>
          bit({
            x: between(-60, width),
            y: fresh ? between(0, height * 0.8) : -12,
            r: between(4, 8) * scale,
            vx: between(24, 60),
            vy: between(20, 46),
            speed: between(1, 3),
            color: pick(petals),
          }),
        step(petal, seconds) {
          petal.x += (petal.vx + Math.sin(petal.sway) * 26) * seconds;
          petal.y += petal.vy * seconds;
          pen.globalAlpha = 0.95;
          pen.fillStyle = petal.color;
          const { r, sway } = petal;
          around(pen, petal, () => {
            pen.rotate(sway * 0.7);
            pen.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(sway)));
            pen.beginPath();
            pen.moveTo(0, -r);
            pen.quadraticCurveTo(r, -r * 0.2, 0, r);
            pen.quadraticCurveTo(-r, -r * 0.2, 0, -r);
            pen.fill();
          });
          return petal.y < height * 0.95 && petal.x < width + 20;
        },
      },
      valentine: {
        count: 22,
        born: (fresh) =>
          bit({
            x: between(0, width),
            y: fresh ? between(height * 0.1, height) : height * 0.76,
            r: between(5, 12) * scale,
            vx: between(-9, 9),
            vy: -between(16, 44),
            speed: between(0.6, 1.4),
            color: pick(hearts),
          }),
        step(heart, seconds) {
          heart.x += (heart.vx + Math.sin(heart.sway) * 12) * seconds;
          heart.y += heart.vy * seconds;
          pen.globalAlpha = 0.85 * clamp((heart.y - height * 0.05) / (height * 0.25));
          pen.fillStyle = heart.color;
          const { r, sway } = heart;
          around(pen, heart, () => {
            pen.rotate(Math.sin(sway) * 0.25);
            pen.beginPath();
            pen.moveTo(0, r * 0.9);
            pen.bezierCurveTo(-r * 1.25, r * 0.1, -r * 1.1, -r * 0.95, -r * 0.45, -r * 0.9);
            pen.quadraticCurveTo(0, -r * 0.86, 0, -r * 0.42);
            pen.quadraticCurveTo(0, -r * 0.86, r * 0.45, -r * 0.9);
            pen.bezierCurveTo(r * 1.1, -r * 0.95, r * 1.25, r * 0.1, 0, r * 0.9);
            pen.fill();
          });
          return heart.y > height * 0.05;
        },
      },
      midsummer: {
        count: 44,
        glows: true,
        born: () =>
          bit({
            x: between(0, width),
            y: between(height * 0.34, height * 0.8),
            r: between(1.6, 3) * scale,
            vx: between(-12, 12),
            vy: between(-10, 8),
            speed: between(0.8, 2),
          }),
        step(fly, seconds) {
          fly.x += (fly.vx + Math.sin(fly.sway * 0.7) * 16) * seconds;
          fly.y += (fly.vy + Math.cos(fly.sway * 0.9) * 12) * seconds;
          const glow = 0.35 + 0.65 * Math.abs(Math.sin(fly.sway));
          pen.globalAlpha = 0.22 * glow;
          pen.fillStyle = "oklch(93% 0.17 100)";
          dot(pen, fly.x, fly.y, fly.r * 4.5);
          pen.globalAlpha = glow;
          pen.fillStyle = "oklch(98% 0.1 102)";
          dot(pen, fly.x, fly.y, fly.r);
          const across = fly.x > -20 && fly.x < width + 20;
          return across && fly.y > height * 0.2 && fly.y < height * 0.95;
        },
      },
      halloween: {
        count: 8,
        born: (fresh) =>
          bit({
            x: fresh ? between(0, width) : -60,
            y: between(height * 0.06, height * 0.5),
            r: between(0.28, 0.72) * scale,
            vx: between(40, 110),
            speed: between(9, 14),
          }),
        step(bat, seconds) {
          bat.x += bat.vx * seconds;
          const flap = Math.sin(bat.sway);
          pen.globalAlpha = 1;
          pen.fillStyle = "oklch(17% 0.05 300)";
          around(pen, { x: bat.x, y: bat.y + Math.sin(bat.sway * 0.13) * 26 }, () => {
            pen.scale(bat.r, bat.r);
            pen.beginPath();
            for (const side of [1, -1]) {
              pen.moveTo(0, -8);
              pen.lineTo(side * 5, -17);
              pen.lineTo(side * 9, -7);
              pen.moveTo(side * 2, -6);
              pen.quadraticCurveTo(side * 26, -22 - flap * 14, side * 60, -8 - flap * 26);
              pen.quadraticCurveTo(side * 46, -2 - flap * 10, side * 42, 10 - flap * 12);
              pen.quadraticCurveTo(side * 32, -flap * 4, side * 20, 12);
              pen.quadraticCurveTo(side * 10, 6, 0, 18);
            }
            pen.fill();
          });
          return bat.x < width + 70;
        },
      },
    };
  }

  function burst() {
    const color = pick(fires);
    const [x, y] = [between(width * 0.4, width * 0.96), between(height * 0.08, height * 0.38)];
    const count = 64 + Math.floor(Math.random() * 30);
    const reach = between(120, 230) * ((width / 1536) * 0.6 + 0.45);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 2 * Math.PI + between(-0.1, 0.1);
      const push = reach * (0.3 + 0.8 * Math.sqrt(Math.random()));
      const [vx, vy] = [Math.cos(angle) * push, Math.sin(angle) * push];
      const [life, r] = [between(1.5, 2.3), between(2, 3.2)];
      sparks.push({ x, y, vx, vy, r, color, age: 0, life, flash: false });
    }
    sparks.push({ x, y, vx: 0, vy: 0, r: reach * 1.5, color, age: 0, life: 0.5, flash: true });
  }
  function burn(pen: CanvasRenderingContext2D, spark: Spark, seconds: number) {
    spark.age += seconds;
    const done = spark.age / spark.life;
    if (done >= 1) return false;
    const { x, y, r, color } = spark;
    if (spark.flash) {
      const light = pen.createRadialGradient(x, y, 0, x, y, r);
      light.addColorStop(0, `oklch(${color})`);
      light.addColorStop(1, `oklch(${color} / 0)`);
      pen.globalAlpha = (1 - done) * 0.5;
      pen.fillStyle = light;
      dot(pen, x, y, r);
      return true;
    }
    const drag = Math.exp(-seconds * 1.9);
    spark.vx *= drag;
    spark.vy = spark.vy * drag + 34 * seconds;
    spark.x += spark.vx * seconds;
    spark.y += spark.vy * seconds;
    pen.globalAlpha = 1 - done * done;
    pen.strokeStyle = `oklch(${color})`;
    pen.lineWidth = r;
    pen.beginPath();
    pen.moveTo(x - spark.vx * 0.16, y - spark.vy * 0.16);
    pen.lineTo(spark.x, spark.y);
    pen.stroke();
    return true;
  }

  const all = pen && kinds(pen);
  resize();
  return {
    resize,
    /** Moves everything on by a moment and draws it. */
    draw(occasion: OccasionId, seconds: number) {
      if (!pen || !all) return;
      const kind = all[occasion];
      if (occasion !== now) {
        now = occasion;
        sparks = [];
        quiet = 0;
        bits = Array.from({ length: kind?.count ?? 0 }, () => kind?.born(true) ?? bit({}));
      }
      pen.clearRect(0, 0, width, height);
      pen.lineCap = "round";
      pen.globalCompositeOperation = !kind || kind.glows ? "lighter" : "source-over";
      if (kind) {
        bits = bits.map((one) => {
          one.sway += seconds * one.speed;
          return kind.step(one, seconds) ? one : kind.born(false);
        });
      } else {
        quiet -= seconds;
        if (quiet < 0) {
          burst();
          if (Math.random() > 0.5) burst();
          quiet = between(0.7, 1.7);
        }
        sparks = sparks.filter((spark) => burn(pen, spark, seconds));
      }
      pen.globalAlpha = 1;
    },
  };
}
