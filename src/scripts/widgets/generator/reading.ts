// Can people read the words where they stand now? Measured on what is behind them: a color, a gradient or a picture.

import { luminance, oklchToSrgb, read, type Oklch } from "./color";
import { getStyle } from "./html";
import { gradient, picture, WEAK, type Picture } from "./dress";
import { pixels, rgbAt } from "./pictures";
import { tinted } from "./settings";
import { S } from "./store";

/** A word and its place in the widget, as shares of its width and height. */
interface Word {
  readonly text: string;
  readonly light: number;
  /** The contrast it needs: less if it is big. */
  readonly need: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
export interface Reading {
  /** The words that are hard to read, the hardest first. */
  readonly bad: readonly string[];
  /** The shade that would help, over a picture. */
  readonly shade: number | null;
}

const lightOf = (color: Oklch): number => luminance(oklchToSrgb(color));
const ratio = (a: number, b: number): number => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** Words on a ground of their own, whose color belongs to that part. */
const PLATES =
  ".badge, .btn, .avatar, .tile, .widget-sign, .indicator-item, .timeline-icon, .countdown-value, .calendar-day, .visually-hidden, .steps, [data-night], .widget-art, .chart, svg";
function wordsIn(widget: HTMLElement): Word[] {
  const frame = widget.getBoundingClientRect();
  const all: Word[] = [];
  const walker = document.createTreeWalker(widget, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const element = node.parentElement;
    const text = (node.textContent ?? "").trim();
    if (!text || !element || element.closest(PLATES)) continue;
    range.selectNodeContents(node);
    const box = range.getBoundingClientRect();
    const seen =
      box.width > 2 && box.height > 2 && box.left < frame.right - 4 && box.top < frame.bottom - 4;
    if (!seen || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      continue;
    const { color, fontSize, fontWeight } = getComputedStyle(element);
    const size = Number.parseFloat(fontSize);
    const paint = read(color);
    if (!paint) continue;
    all.push({
      text,
      light: lightOf(paint),
      need: size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700) ? 3 : 4.5,
      x: (box.left - frame.left) / frame.width,
      y: (box.top - frame.top) / frame.height,
      width: box.width / frame.width,
      height: box.height / frame.height,
    });
  }
  return all;
}

/** How bright it is behind a word, at several places. */
type Behind = (word: Word) => number[];

/** On a picture, under a shade that is strong on one side. */
function onPicture(image: ImageData, { at, side }: Picture, frame: number, tone: Oklch) {
  const { width, height } = image;
  const [across = 50, down = 50] = at.match(/[\d.]+/g)?.map(Number) ?? [];
  // What `cover` cuts out of the picture.
  const cut = width / height > frame ? [height * frame, height] : [width, width / frame];
  const [wide = width, tall = height] = cut;
  const [left, top] = [((width - wide) * across) / 100, ((height - tall) * down) / 100];
  const paint = oklchToSrgb(tone);
  return (shade: number): Behind =>
    (word) => {
      const out: number[] = [];
      for (let row = 0; row < 5; row++)
        for (let column = 0; column < 12; column++) {
          const x = Math.min(1, word.x + (word.width * column) / 11);
          const y = Math.min(1, word.y + (word.height * row) / 4);
          const place =
            Math.min(height - 1, Math.floor(top + y * tall)) * width +
            Math.min(width - 1, Math.floor(left + x * wide));
          const strength = { all: 1, below: y, above: 1 - y, start: 1 - x }[side];
          const over = side === "all" ? shade : shade * (WEAK + (1 - WEAK) * strength);
          const [r, g, b] = rgbAt(image, place * 4);
          const mixed = [r, g, b].map((value, i) => value * (1 - over) + (paint[i] ?? 0) * over);
          out.push(luminance([mixed[0] ?? 0, mixed[1] ?? 0, mixed[2] ?? 0]));
        }
      return out;
    };
}
/** On a color, or on each color of a gradient. */
function onColors(widget: HTMLElement): Behind {
  const own = tinted() ? gradient() : null;
  if (own) {
    const all = own.stops.flatMap((stop) => read(stop.color) ?? []).map(lightOf);
    return () => all;
  }
  const style = getComputedStyle(widget);
  const mixed = widget.matches(".widget-sweep, .widget-glow");
  const tones = [
    "--ab-widget-tone",
    ...(mixed ? ["--ab-widget-tone-2", "--ab-widget-tone-3"] : []),
  ];
  const colors = tinted()
    ? tones.map((name) => style.getPropertyValue(name))
    : [style.backgroundColor];
  const all = colors
    .flatMap((color) => read(color) ?? [])
    .filter(({ alpha }) => alpha > 0.5)
    .map(lightOf);
  return () => all;
}

function hard(words: readonly Word[], behind: Behind): string[] {
  return words
    .map((word) => {
      const seen = behind(word)
        .map((light) => ratio(word.light, light))
        .sort((a, b) => a - b);
      // A few single dots of a picture take no word away.
      return {
        text: word.text,
        share: (seen[Math.floor(seen.length * 0.04)] ?? 21) / (word.need - 0.05),
      };
    })
    .filter(({ share }) => share < 1)
    .sort((a, b) => a.share - b.share)
    .map(({ text }) => text);
}

/** Null when it can't be measured, such as on a sky that each city has for itself. */
export async function reading(widget: HTMLElement | null): Promise<Reading | null> {
  if (!widget?.isConnected || widget.dataset["state"] === "loading") return null;
  if (widget.matches(".widget-photo, .widget-world-clocks, .widget-sun-moon:not([data-theme])"))
    return null;
  const shown = tinted() ? picture() : null;
  if (!shown) {
    const words = wordsIn(widget);
    return words.length ? { bad: hard(words, onColors(widget)), shade: null } : null;
  }
  const image = await pixels(shown.name);
  const tone = read(getStyle(S.widget, "--ab-widget-color")) ?? { l: 0.25, c: 0, h: 0, alpha: 1 };
  const words = wordsIn(widget);
  if (!words.length) return null;
  const { width, height } = widget.getBoundingClientRect();
  const at = onPicture(image, shown, width / height, tone);
  const bad = hard(words, at(shown.shade));
  for (let shade = Math.ceil(shown.shade * 20) / 20; bad.length > 0 && shade <= 1; shade += 0.05)
    if (!hard(words, at(shade)).length)
      return { bad, shade: Math.min(1, Math.round((shade + 0.03) * 100) / 100) };
  return { bad, shade: null };
}
