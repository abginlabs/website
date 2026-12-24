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

/** Gives the browser time to show a frame before the work goes on. */
export function nextFrame() {
  return new Promise<number>((go) => requestAnimationFrame(go));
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

const written = new WeakMap<Element, Map<string, string>>();
/** Writes a style value, but only when it is not there yet, so the browser has nothing to work out again. */
export function setStyle(element: HTMLElement | SVGElement, name: string, value: string) {
  let values = written.get(element);
  if (!values) written.set(element, (values = new Map()));
  if (values.get(name) === value) return;
  values.set(name, value);
  element.style.setProperty(name, value);
}

/** Looks at where an element is, and gives back what to change on the page, if anything. */
type Measure = (box: DOMRect, height: number) => (() => void) | undefined;
const scrolled: { element: Element; measure: Measure }[] = [];
let waiting = false;

/** First everyone measures, then everyone writes. The other way round, each one would make the browser start again. */
function runScrolled() {
  waiting = false;
  const height = innerHeight;
  const writes = scrolled.map(({ element, measure }) => {
    const box = element.getBoundingClientRect();
    // More than a screen away nobody sees it. It catches up before it comes into view.
    const away = box.top > height * 2 || box.bottom < -height;
    return away ? undefined : measure(box, height);
  });
  for (const write of writes) write?.();
}
function requestScrolled() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(runScrolled);
}
/** Runs now, and once a frame while the page scrolls or changes size and the element is near. */
export function onScroll(element: Element, measure: Measure) {
  if (!scrolled.length) {
    addEventListener("scroll", requestScrolled, { passive: true });
    addEventListener("resize", requestScrolled);
  }
  scrolled.push({ element, measure });
  measure(element.getBoundingClientRect(), innerHeight)?.();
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
