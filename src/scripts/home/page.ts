// Small things every section of the home page needs.

export const calm = matchMedia("(prefers-reduced-motion: reduce)");

export function clamp(value: number, low = 0, high = 1) {
  return Math.min(high, Math.max(low, value));
}
export function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

/** The first element that matches. The page is ours, so a missing one is a mistake worth stopping at. */
export function find<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`The home page has no ${selector}.`);
  return element;
}
export function all<T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] {
  return [...root.querySelectorAll<T>(selector)];
}

/** Says when an element comes into view and when it leaves. */
export function onSeen(
  element: Element,
  tell: (seen: boolean) => void,
  { margin = "0px", share = 0 }: { margin?: string; share?: number } = {},
) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting } of entries) tell(isIntersecting);
    },
    { rootMargin: margin, threshold: share },
  );
  observer.observe(element);
}

type Scrolled = (height: number) => void;
const scrolled: Scrolled[] = [];
let waiting = false;

function runScrolled() {
  waiting = false;
  for (const run of scrolled) run(innerHeight);
}
function requestScrolled() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(runScrolled);
}
/** Runs now, and once a frame while the page scrolls or changes size. */
export function onScroll(run: Scrolled) {
  if (!scrolled.length) {
    addEventListener("scroll", requestScrolled, { passive: true });
    addEventListener("resize", requestScrolled);
  }
  scrolled.push(run);
  run(innerHeight);
}

/** A canvas the size of another one, to draw words on that a shader then bends. */
export function sketch(like: HTMLCanvasElement, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = like.width;
  canvas.height = like.height;
  const pen = canvas.getContext("2d");
  if (!pen) return undefined;
  pen.scale(like.width / width, like.height / height);
  pen.fillStyle = "white";
  return { canvas, pen };
}
