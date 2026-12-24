// The first screen. Six arches, one for each style, stand in still water with the sun behind them. Scrolling walks
// through them, and a slider moves the day to night.
import shader from "../../shaders/hall.frag?raw";
import { light, oklab, type Oklch, type Vector } from "./color";
import { calm, clamp, find, mix, onScroll, onSeen } from "./page";
import { createPainter } from "./painter";

// The same numbers as in the shader: how deep each arch stands, how wide it is, how far the eye stands from the first.
const DEPTH = [0, 0.36, 0.88, 1.48, 2.16, 2.94, 3.82];
const WIDE = [1, 0.955, 0.925, 0.895, 0.87, 0.845, 0.79];
const DISTANCE = 3.3;
const EYE = 0.42;
/** The whole way: through the last arch, and a little more. */
const WAY = 3.82 + 0.34 + DISTANCE + 0.4;
/** How many pixels of scrolling the walk takes. */
const WALK = 2000;

// The arches after the wall of the page, from the nearest to the farthest.
const rooms = [
  { style: "standard", name: "Standard", theme: "banafsheh" },
  { style: "neumorphism", name: "Neumorphism", theme: "golab" },
  { style: "clay", name: "Clay", theme: "golnar" },
  { style: "skeuo", name: "Skeuo", theme: "simin" },
  { style: "jelly", name: "Jelly", theme: "banafsheh" },
  { style: "glass", name: "Glass", theme: "lajevard" },
] as const;
const paint: readonly Oklch[] = [
  [0.975, 0.006, 310],
  [0.925, 0.04, 340],
  [0.845, 0.095, 355],
  [0.745, 0.155, 22],
  [0.93, 0.012, 270],
  [0.6, 0.205, 300],
  [0.74, 0.125, 256],
];

// The light at midday, in the golden evening, at dusk and at night, and when each of them is.
type Day = readonly [Oklch, Oklch, Oklch, Oklch];
const hours = [0, 0.36, 0.66, 1] as const;
const day: Readonly<Record<string, Day>> = {
  uSkyTop: [
    [0.76, 0.1, 245],
    [0.7, 0.12, 290],
    [0.42, 0.14, 290],
    [0.2, 0.07, 280],
  ],
  uSkyMiddle: [
    [0.87, 0.065, 230],
    [0.8, 0.125, 345],
    [0.6, 0.18, 345],
    [0.28, 0.1, 285],
  ],
  uSkyLow: [
    [0.96, 0.04, 200],
    [0.885, 0.105, 55],
    [0.74, 0.17, 38],
    [0.4, 0.13, 300],
  ],
  uSun: [
    [0.99, 0.06, 100],
    [0.885, 0.16, 74],
    [0.7, 0.205, 38],
    [0.7, 0.17, 40],
  ],
  uRoomLight: [
    [1, 0.004, 250],
    [0.985, 0.012, 320],
    [0.74, 0.075, 310],
    [0.385, 0.095, 283],
  ],
  uSunLight: [
    [1, 0.03, 90],
    [0.92, 0.115, 62],
    [0.72, 0.16, 15],
    [0.44, 0.12, 290],
  ],
  uWater: [
    [0.62, 0.12, 232],
    [0.5, 0.165, 258],
    [0.38, 0.15, 275],
    [0.24, 0.09, 275],
  ],
  uHaze: [
    [0.98, 0.02, 90],
    [0.94, 0.09, 60],
    [0.76, 0.15, 25],
    [0.38, 0.11, 295],
  ],
};

/** One of the lights at an hour from 0 to 1, mixed in OKLab. */
function lightAt(lights: Day, hour: number): Vector {
  const part = hour > hours[2] ? 2 : hour > hours[1] ? 1 : 0;
  const [from, to] = [hours[part], hours[(part + 1) as 1 | 2 | 3]];
  const amount = clamp((hour - from) / (to - from));
  const before = oklab(lights[part]);
  const after = oklab(lights[(part + 1) as 1 | 2 | 3]);
  return light(before.map((value, i) => mix(value, after[i] ?? value, amount)) as Vector);
}

export function hall(section: HTMLElement, page: HTMLElement) {
  const pin = find(section, ".hall-pin");
  const canvas = find<HTMLCanvasElement>(section, "canvas");
  const wall = find(section, ".hall-wall");
  const actions = find(section, ".hall-actions");
  const dock = find(section, "[data-dock]");
  const name = find(section, "[data-name]");
  const slider = find<HTMLInputElement>(section, "[data-hour]");
  const painter = createPainter(canvas, shader);

  const began = performance.now();
  let [width, height, unit] = [0, 0, 1];
  let ground = 0; // where the water starts, from the top
  let tall = 0.7; // the straight part of the first arch
  let [walk, walkTo] = [0, 0];
  let hourTo = Number(slider.value) / 100;
  let hour = hourTo;
  let [lookX, lookY, lookToX, lookToY] = [0, 0, 0, 0];
  let pointed = 0; // the arch under the pointer, 0 for none
  let shownRoom = -1;
  let shownNight: boolean | undefined;
  /** The sun comes up once, if the page opens at the top. */
  let rise = 1;
  let seen = true;
  let frame = 0;
  let last = 0;
  let sharpness = clamp(devicePixelRatio || 1, 1.5, 2);
  let late = 0;

  /** How far a point is from the edge of an arch; less than 0 is inside. The shader has the same shape. */
  function fromArch(x: number, y: number, index: number) {
    const half = WIDE[index] ?? 1;
    const [small, large] = [0.56 * half, 2.3 * half];
    const dx = Math.abs(x) - (half - small);
    const dy = y - (tall - 0.03 * index);
    if (dy < 0) return Math.abs(x) - half;
    if (dx * 0.6691 > dy * 0.7431) return Math.hypot(dx, dy) - small;
    return Math.hypot(dx + 0.7431 * (large - small), dy + 0.6691 * (large - small)) - large;
  }

  /** The arch that fills most of the picture while you walk. */
  function roomAt() {
    const eye = walk * WAY - DISTANCE;
    const side = ((width > 900 ? 0.34 : 0.47) * width) / unit;
    for (let index = 6; index > 1; index--) {
      const scale = ((DEPTH[index - 1] ?? 0) - eye) / DISTANCE;
      if (scale <= 0 || fromArch(side * scale, EYE, index - 1) < 0) return index;
    }
    return 1;
  }
  /** The small card names the arch you look at, and wears its style. */
  function tell() {
    const index = walk > 0.02 ? roomAt() : pointed || 1;
    const night = hour > 0.8;
    if (index === shownRoom && night === shownNight) return;
    shownRoom = index;
    shownNight = night;
    const room = rooms[index - 1] ?? rooms[0];
    dock.dataset["style"] = room.style;
    dock.dataset["theme"] = `${room.theme}-${night ? "dark" : "light"}`;
    name.textContent = room.name;
    if (night) page.dataset["sky"] = "night";
    else delete page.dataset["sky"];
  }
  /** The words are painted on the first wall, so they come closer with it. */
  function placeWall() {
    const scale = DISTANCE / Math.max(0.02, DISTANCE - walk * WAY);
    const visible = clamp((3.2 - scale) / 1.6);
    wall.style.scale = scale > 1.0005 ? Math.min(scale, 8).toFixed(4) : "";
    wall.style.opacity = String(visible);
    wall.style.visibility = visible ? "" : "hidden";
  }
  function paintHall(now: number) {
    if (!painter) return;
    const { gl, place } = painter;
    const scale = canvas.width / width;
    const night = clamp((hour - 0.55) / 0.4);
    gl.uniform2f(place("uSize"), canvas.width, canvas.height);
    gl.uniform2f(place("uAnchor"), canvas.width / 2, ground * scale);
    gl.uniform1f(place("uUnit"), unit * scale);
    gl.uniform1f(place("uPixel"), 1 / (unit * scale));
    gl.uniform1f(place("uHeight"), tall);
    gl.uniform1f(place("uEye"), EYE);
    gl.uniform1f(place("uTime"), calm.matches ? 8 : 8 + (now - began) / 1000);
    gl.uniform1f(place("uWalk"), walk);
    gl.uniform1f(place("uNight"), night);
    gl.uniform1f(place("uPointed"), walk > 0.02 ? -1 : pointed || -1);
    gl.uniform2f(place("uLook"), lookX, lookY);
    for (const [uniform, lights] of Object.entries(day)) {
      gl.uniform3fv(place(uniform), lightAt(lights, hour));
    }
    const sun = 0.128 - hour * 0.19 - Math.max(0, hour - 0.62) * 0.4;
    const moon = -0.1 + (Math.max(0, hour - 0.6) / 0.4) * 0.185;
    gl.uniform4f(place("uSunPlace"), 0, sun, 0.036 + 0.04 * walk, moon);
    painter.paint();
  }

  function draw(now: number) {
    frame = 0;
    const passed = Math.min(600, now - last);
    last = now;
    const still = calm.matches;
    walk = still ? walkTo : walk + (walkTo - walk) * (1 - Math.exp(-passed / 90));
    if (Math.abs(walkTo - walk) < 0.0004) walk = walkTo;
    lookX = still ? 0 : lookX + (lookToX - lookX) * 0.07;
    lookY = still ? 0 : lookY + (lookToY - lookY) * 0.07;
    if (rise < 1 && !still) {
      rise = Math.min(1, rise + Math.min(passed, 100) / 2600);
      hour = mix(0.53, hourTo, 1 - (1 - rise) ** 3);
    } else {
      hour += (hourTo - hour) * (still ? 1 : 0.16);
    }
    if (Math.abs(hourTo - hour) < 0.0005) hour = hourTo;
    tell();
    placeWall();
    paintHall(now);

    if (painter && !still) {
      // A slow graphics card gets fewer pixels, not fewer frames.
      late = passed > 34 && passed < 100 ? late + 1 : Math.max(0, late - 0.5);
      if (late > 24 && sharpness > 0.9) {
        late = 0;
        sharpness = Math.max(0.9, sharpness * 0.8);
        fit();
      }
    }
    const moving = walk !== walkTo || hour !== hourTo || rise < 1;
    if (seen && (moving || (painter && !still))) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function fit() {
    const scale = Math.min(sharpness, Math.sqrt(3.6e6 / (width * height)));
    painter?.resize(width * scale, height * scale);
    request();
  }
  /** Makes the first arch as large as the screen allows, with the words beside it, or above it on a phone. */
  function measure() {
    width = pin.clientWidth;
    height = pin.clientHeight;
    if (!width || !height) return;
    ground = height - clamp(height * 0.088, 62, 96);
    const narrow = width <= 900;
    const top = narrow ? actions.offsetTop + actions.offsetHeight + 18 : 34;
    unit = Math.min(width * (narrow ? 0.43 : 0.21), (ground - top) / (narrow ? 1.5 : 1.62));
    tall = Math.min((ground - top) / unit - 0.972, 1.75);
    wall.style.setProperty("--u", `${unit}px`);
    wall.style.setProperty("--eye", `${ground - EYE * unit}px`);
    fit();
  }

  if (painter) {
    painter.gl.uniform3fv(
      painter.place("uPaint"),
      paint.flatMap((color) => light(oklab(color))),
    );
    section.setAttribute("data-live", "");
    if (!calm.matches && scrollY < 40) rise = 0;
  } else {
    section.setAttribute("data-still", "");
  }
  onScroll(() => {
    walkTo = painter ? clamp(-section.getBoundingClientRect().top / WALK) : 0;
    dock.toggleAttribute("data-away", walkTo > 0.78);
    if (calm.matches) walkTo = walkTo > 0.5 ? 1 : 0;
    request();
  });
  onSeen(
    section,
    (now) => {
      seen = now;
      if (!seen) return;
      last = performance.now();
      request();
    },
    { margin: "40px" },
  );
  new ResizeObserver(measure).observe(pin);
  void document.fonts.ready.then(measure);

  slider.addEventListener("input", () => {
    rise = 1;
    hourTo = Number(slider.value) / 100;
    request();
  });
  pin.addEventListener("pointermove", (event) => {
    const box = pin.getBoundingClientRect();
    if (event.pointerType === "mouse") {
      lookToX = clamp(((event.clientX - box.left) / width) * 2 - 1, -1, 1);
      lookToY = clamp(1 - ((event.clientY - box.top) / height) * 2, -1, 1);
    }
    if (event.target instanceof Element && event.target.closest("[data-dock]")) return;
    const x = (event.clientX - box.left - width / 2) / unit;
    const y = (ground - (event.clientY - box.top)) / unit;
    pointed = 0;
    if (y > 0 && fromArch(x, y, 0) < 0) {
      const hit = DEPTH.findIndex((depth, index) => {
        const scale = (DISTANCE + depth) / DISTANCE;
        return index > 0 && fromArch(x * scale, EYE + (y - EYE) * scale, index) > 0;
      });
      pointed = hit < 0 ? 6 : hit;
    }
    request();
  });
  pin.addEventListener("pointerleave", () => {
    lookToX = lookToY = pointed = 0;
    request();
  });

  // The walk by itself, until the person takes over.
  find(section, "[data-walk]").addEventListener("click", (event) => {
    if (calm.matches) return;
    event.preventDefault();
    const from = scrollY;
    const to = from + (section.nextElementSibling?.getBoundingClientRect().top ?? 0) - 20;
    const start = performance.now();
    const mine = new AbortController();
    for (const taken of ["wheel", "touchstart", "keydown", "pointerdown"]) {
      addEventListener(taken, () => mine.abort(), { signal: mine.signal, passive: true });
    }
    const step = (now: number) => {
      if (mine.signal.aborted) return;
      const time = clamp((now - start) / 10_000);
      scrollTo(0, mix(from, to, time < 0.5 ? 2 * time * time : 1 - (-2 * time + 2) ** 2 / 2));
      if (time < 1) requestAnimationFrame(step);
      else mine.abort();
    };
    requestAnimationFrame(step);
  });
}
