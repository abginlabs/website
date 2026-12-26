import type { Scope } from "@abgin/core/lifecycle";

/** One way along the figure eight and back, in milliseconds. */
const lap = 14_000;
/** How long the glass takes to stop, and to go on. */
const ease = 450;
/** What stays free at the edges of the picture: beside the pieces there is room for the button in the corner. */
const beside = 68;
const above = 24;

interface Room {
  x: number;
  y: number;
}

/** How far the pieces can go to each side before one of them reaches the edge. */
function roomOf(pieces: HTMLElement): Room {
  const box = pieces.getBoundingClientRect();
  let [x, y] = [Infinity, Infinity];
  for (const piece of pieces.children) {
    const rect = piece.getBoundingClientRect();
    x = Math.min(x, rect.left - box.left, box.right - rect.right);
    y = Math.min(y, rect.top - box.top, box.bottom - rect.bottom);
  }
  return { x: Math.max(0, x - beside) || 0, y: Math.max(0, y - above) || 0 };
}

/**
 * Glass shows what it does when the picture behind it changes. So the pieces drift over their photo, a film plays, and
 * both rest as soon as someone points at a piece, drags it or reaches it with the keyboard. The button in the corner
 * stops them all. With reduced motion they wait for it.
 */
export function mountDrift(scope: Scope) {
  const stages = [...document.querySelectorAll<HTMLElement>("docs-stage[data-photo]")];
  if (!stages.length) return;
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-docs-drift]");
  let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tell: (() => void)[] = [];

  const show = () => {
    for (const button of buttons) {
      button.toggleAttribute("data-moving", moving);
      button.setAttribute("aria-label", moving ? "Stop the motion" : "Start the motion");
    }
    for (const go of tell) go();
  };

  for (const stage of stages) {
    const scene = stage.querySelector(".docs-scene");
    const pieces = stage.querySelector<HTMLElement>(".docs-pieces");
    if (!scene || !pieces) continue;
    // Drops flow into one, and part again.
    const drops = pieces.querySelector<HTMLElement>("[data-glass-group]");
    const apart = drops ? parseFloat(getComputedStyle(drops).columnGap) : 0;
    let seen = false;
    let held = false;
    let frame = 0;
    let task = 0;
    let last = 0;
    let speed = 0;
    let time = 0;
    let room: Room = { x: 0, y: 0 };

    const measure = () => {
      room = roomOf(pieces);
    };
    const step = (now: number) => {
      const passed = Math.min(now - last, 64);
      last = now;
      const wanted = moving && seen && !held ? 1 : 0;
      const change = passed / ease;
      speed = wanted ? Math.min(1, speed + change) : Math.max(0, speed - change);
      time += passed * speed;
      const turn = (time / lap) * Math.PI * 2;
      const x = Math.sin(turn) * room.x;
      const y = Math.sin(turn * 2) * room.y;
      // Not in this frame: the engine may have drawn in it already, and would hide glass that moves after that. In a
      // task of its own the move always comes before the engine's next frame.
      clearTimeout(task);
      task = window.setTimeout(() => {
        pieces.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        if (drops) drops.style.gap = `${((apart * (1 + Math.cos(turn * 3))) / 2).toFixed(2)}px`;
      });
      frame = speed || wanted ? requestAnimationFrame(step) : 0;
    };
    const go = () => {
      const film = scene.querySelector("video");
      if (film) {
        // The glass needs a frame of the film, also when it stands still.
        if (seen) film.preload = "auto";
        if (moving && seen) void film.play().catch(() => undefined);
        else film.pause();
      }
      if (frame || !moving || !seen || held) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const hold = (on: boolean) => () => {
      held = on;
      go();
    };

    tell.push(go);
    scope.listen(pieces, "pointerover", hold(true));
    scope.listen(pieces, "pointerleave", hold(false));
    scope.listen(pieces, "focusin", hold(true));
    scope.listen(pieces, "focusout", hold(false));
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry?.isIntersecting ?? false;
      go();
    });
    const size = new ResizeObserver(measure);
    sight.observe(stage);
    size.observe(pieces);
    scope.onDispose(() => {
      sight.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(task);
    });
  }

  for (const button of buttons)
    scope.listen(button, "click", () => {
      moving = !moving;
      show();
    });
  show();
}
