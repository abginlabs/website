// A lens over a night sea. The headline is drawn into the picture, so the glass can bend it.
import shader from "../../shaders/glass.frag?raw";
import nightShader from "../../shaders/night.frag?raw";
import { all, calm, clamp, find, onSeen, sketch } from "./page";
import { createPace, createPainter } from "./painter";

const words = [
  "Lite is plain CSS. It blurs what is behind it and runs on any device.",
  "Balanced bends what is behind it at the edges, drawn by the graphics card.",
  "Ultra splits the light into color at the edge, like a real piece of crystal.",
];
const steps: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
};

export async function glass(section: HTMLElement) {
  const canvas = find<HTMLCanvasElement>(section, "canvas");
  const lens = find<HTMLButtonElement>(section, "[data-lens]");
  const title = find(section, ".lens-title");
  const text = find(section, "[data-glass-text]");
  const painter = await createPainter(canvas, shader);
  const night = await painter?.under(nightShader, "uNight");
  const tooHeavy = createPace();
  const began = performance.now();

  let mode = 1;
  let sharpness = Math.min(devicePixelRatio || 1, 1.5);
  let [width, height, side] = [0, 0, 340];
  let [x, y] = [0, 0];
  let placed = false;
  let seen = false;
  let frame = 0;
  let last = 0;

  function place() {
    lens.style.setProperty("--lx", `${x}px`);
    lens.style.setProperty("--ly", `${y}px`);
    lens.style.setProperty("--lw", `${side}px`);
  }
  function write() {
    const page = sketch(canvas, width, height);
    if (!painter || !page) return;
    const { pen } = page;
    const look = getComputedStyle(title);
    const size = parseFloat(look.fontSize);
    const line = parseFloat(look.lineHeight);
    pen.font = `${look.fontWeight} ${size}px ${look.fontFamily}`;
    pen.fontStretch = "semi-expanded";
    pen.letterSpacing = look.letterSpacing;
    all(title, "span").forEach((row, index) => {
      const middle = title.offsetTop + line * (index + 0.5);
      pen.fillText(row.textContent ?? "", title.offsetLeft, middle + size * 0.35);
    });
    painter.upload(page.canvas);
  }
  function draw(now: number) {
    frame = 0;
    if (!painter || !night || !width) return;
    const { gl } = painter;
    const scale = canvas.width / width;
    night.pick();
    gl.uniform2f(night.place("uSize"), canvas.width, canvas.height);
    gl.uniform1f(night.place("uTime"), calm.matches ? 4 : 4 + (now - began) / 1000);
    night.paint();
    painter.pick();
    gl.uniform2f(painter.place("uSize"), canvas.width, canvas.height);
    gl.uniform2f(painter.place("uLens"), x * scale, y * scale);
    gl.uniform1f(painter.place("uSide"), side * scale);
    gl.uniform1f(painter.place("uMode"), mode);
    painter.paint();
    if (!seen || calm.matches) return;
    if (tooHeavy(now - last) && sharpness > 0.8) {
      sharpness *= 0.8;
      fit();
    }
    last = now;
    paint();
  }
  function paint() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function fit() {
    painter?.resize(width * sharpness, height * sharpness);
    write();
    paint();
  }
  function size() {
    width = section.clientWidth;
    height = section.clientHeight;
    if (!width) return;
    side = Math.round(Math.min(360, width * 0.52));
    if (!placed) {
      x = width * (width < 700 ? 0.66 : 0.695);
      y = height * 0.5;
      placed = true;
    }
    x = clamp(x, 0, width);
    y = clamp(y, 0, height);
    place();
    if (painter) fit();
  }
  function move(nextX: number, nextY: number) {
    x = clamp(nextX, 0, width);
    y = clamp(nextY, 0, height);
    lens.setAttribute("data-moved", "");
    place();
    paint();
  }

  let grip: { x: number; y: number } | undefined;
  lens.addEventListener("pointerdown", (event) => {
    grip = { x: event.clientX - x, y: event.clientY - y };
    lens.setPointerCapture(event.pointerId);
  });
  lens.addEventListener("pointermove", (event) => {
    if (grip) move(event.clientX - grip.x, event.clientY - grip.y);
  });
  for (const end of ["pointerup", "pointercancel"]) {
    lens.addEventListener(end, () => (grip = undefined));
  }
  lens.addEventListener("keydown", (event) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    move(x + step[0], y + step[1]);
  });
  for (const choice of all<HTMLInputElement>(section, "[name=glass-mode]")) {
    if (!painter) {
      // Plain CSS is all this browser can draw.
      choice.checked = choice.value === "0";
      choice.disabled = !choice.checked;
    }
    choice.addEventListener("change", () => {
      mode = Number(choice.value);
      text.textContent = words[mode] ?? "";
      paint();
    });
  }

  new ResizeObserver(size).observe(section);
  void document.fonts.ready.then(size);
  onSeen(section, (now) => {
    seen = now;
    if (seen) paint();
  });
  if (painter) section.setAttribute("data-live", "");
  else text.textContent = words[0] ?? "";
}
