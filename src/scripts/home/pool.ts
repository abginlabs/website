// Water that calms down as you reach it. The word lies on the bottom; when the surface is still, it is glass.
import shader from "../../shaders/water.frag?raw";
import { calm, clamp, find, onScroll, onSeen, sketch } from "./page";
import { createPainter } from "./painter";

/** How many rings the pointer can leave on the water at once. */
const RINGS = 8;

export function pool(section: HTMLElement) {
  const canvas = find<HTMLCanvasElement>(section, "canvas");
  const word = find<SVGSVGElement>(section, "[data-word]");
  const painter = createPainter(canvas, shader);
  if (!painter) return;
  const { gl } = painter;
  const outline = new Path2D(find(word, "path").getAttribute("d") ?? "");
  const rings = new Float32Array(RINGS * 3).fill(-99);
  const began = performance.now();
  const time = () => (calm.matches ? 6 : 6 + (performance.now() - began) / 1000);

  let [width, height] = [0, 0];
  let [still, shown] = [0, 0];
  let seen = false;
  let frame = 0;

  function write() {
    const page = sketch(canvas, width, height);
    if (!page) return;
    const { pen } = page;
    const room = section.getBoundingClientRect();
    const place = word.getBoundingClientRect();
    const box = word.viewBox.baseVal;
    const scale = place.width / box.width;
    pen.translate(place.left - room.left, place.top - room.top);
    pen.scale(scale, scale);
    pen.translate(-box.x, -box.y);
    pen.fill(outline);
    painter?.upload(page.canvas);
  }
  function draw() {
    frame = 0;
    if (!painter || !width) return;
    shown += (still - shown) * (calm.matches ? 1 : 0.045);
    const wild = 1 - shown;
    gl.uniform2f(painter.place("uSize"), canvas.width, canvas.height);
    gl.uniform1f(painter.place("uTime"), time());
    gl.uniform1f(painter.place("uRough"), 0.02 + wild * wild * 0.95);
    gl.uniform1f(painter.place("uStill"), shown);
    gl.uniform3fv(painter.place("uRings[0]"), rings);
    painter.paint();
    if (seen && !calm.matches) paint();
  }
  function paint() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    width = section.clientWidth;
    height = section.clientHeight;
    if (!width) return;
    const scale = Math.min(devicePixelRatio || 1, 1.25);
    painter.resize(width * scale, height * scale);
    write();
    paint();
  }).observe(section);

  onScroll((view) => {
    const { top } = section.getBoundingClientRect();
    still = calm.matches ? 1 : clamp((view * 0.72 - top) / (view * 0.72));
  });
  onSeen(section, (now) => {
    seen = now;
    if (seen) paint();
  });

  let last = 0;
  let next = 0;
  section.addEventListener("pointermove", (event) => {
    const now = performance.now();
    if (now - last < 130 || calm.matches || !width) return;
    last = now;
    const room = section.getBoundingClientRect();
    const [x, y] = [event.clientX - room.left, event.clientY - room.top];
    rings.set([(x / width) * 1.7, (y / width) * 1.7, time()], next * 3);
    next = (next + 1) % RINGS;
  });
  section.setAttribute("data-live", "");
}
