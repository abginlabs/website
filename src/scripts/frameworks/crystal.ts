// The crystal of the first screen turns with the pointer, or with a finger on it. The pictures of its turn come when the
// page is finished, and until then, or without them, the still one stands there.
import { calm, clamp, find } from "../home/page";

/** How much of the way to the new place it goes in one frame of 16 ms: heavy glass, not a toy. */
const pull = 0.085;

export function crystal(section: HTMLElement) {
  const files = section.dataset["turns"]?.split(" ").filter(Boolean) ?? [];
  const canvas = find<HTMLCanvasElement>(section, "[data-turn]");
  const context = canvas.getContext("2d", { alpha: false });
  const wide = matchMedia("(min-aspect-ratio: 1/1) and (hover: hover)");
  if (!files.length || !context || calm.matches || !wide.matches) return;

  let pictures: ImageBitmap[] = [];
  /** Where it is and where it wants to be, both from 0 to 1. The still picture is the middle one. */
  let now = 0.5;
  let goal = 0.5;
  let last = 0;
  let running = false;

  function draw() {
    if (!context) return;
    const at = now * (pictures.length - 1);
    const [low, share] = [Math.floor(at), at % 1];
    const [below, above] = [pictures[low], pictures[low + 1]];
    if (!below) return;
    context.globalAlpha = 1;
    context.drawImage(below, 0, 0);
    // Between two pictures there is a bit of both, so the turn has no steps.
    if (above && share > 0.02) {
      context.globalAlpha = share;
      context.drawImage(above, 0, 0);
    }
  }
  function step(time: number) {
    const frames = Math.min((time - last) / 16.7, 4) || 1;
    last = time;
    now += (goal - now) * (1 - (1 - pull) ** frames);
    if (Math.abs(goal - now) < 0.0008) now = goal;
    draw();
    running = now !== goal;
    if (running) requestAnimationFrame(step);
  }
  function turnTo(place: number) {
    goal = clamp(place);
    canvas.toggleAttribute("data-turning", true);
    if (running || !pictures.length) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  }

  async function load() {
    pictures = await Promise.all(
      files.map(async (file) => createImageBitmap(await (await fetch(file)).blob())),
    );
    const [first] = pictures;
    if (!first) return;
    canvas.width = first.width;
    canvas.height = first.height;
    draw();
    canvas.hidden = false;
    section.addEventListener("pointermove", ({ clientX }) => turnTo(1 - clientX / innerWidth));
    section.addEventListener("pointerleave", () => turnTo(0.5));
  }
  const begin = () =>
    void load().catch((error: unknown) => console.error("The crystal does not turn:", error));
  if (document.readyState === "complete") begin();
  else addEventListener("load", begin, { once: true });
}
