// The floor of components slides a little as the page scrolls past it.
import { calm, find, onScroll } from "./page";

export function pieces(section: HTMLElement) {
  const plane = find(section, "[data-pieces]");
  onScroll((height) => {
    if (calm.matches) return;
    const box = section.getBoundingClientRect();
    if (box.bottom < -200 || box.top > height + 200) return;
    const fromMiddle = box.top + box.height / 2 - height / 2;
    plane.style.setProperty("--sx", `${(fromMiddle * 0.16).toFixed(1)}px`);
  });
}
