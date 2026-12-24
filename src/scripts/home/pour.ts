// The glass rises as you scroll, one word after another.
import { all, calm, clamp, find, onScroll, setStyle } from "./page";

/** When each word starts to fill, as a share of the way through the section. */
const starts = [0.02, 0.14, 0.34, 0.6];
/** How full each word gets. The last one is still being poured. */
const full = [1, 1, 1, 0.72];

export function pour(section: HTMLElement) {
  const art = find(section, "[data-pour]");
  const pools = all(art, "[data-pool]");
  const streams = all(art, "[data-stream]");
  const fill = (element: HTMLElement, amount: number) =>
    setStyle(element, "--pour-level", amount.toFixed(3));

  onScroll(art, (box, height) => {
    const way = calm.matches ? 1.2 : clamp((height * 0.86 - box.top) / (box.height * 0.98), 0, 1.2);
    return () => {
      pools.forEach((pool, index) => {
        const time = clamp((way - (starts[index] ?? 0)) / 0.44);
        fill(pool, time * (full[index] ?? 1) * (2 - time) * 0.96);
      });
      streams.forEach((stream, index) => {
        fill(stream, clamp((way - (starts[index] ?? 0) + 0.05) / 0.1));
      });
    };
  });
}
