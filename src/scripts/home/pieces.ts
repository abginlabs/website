// The floor of components slides a little as the page scrolls past it.
import { calm, find, onScroll, setStyle } from "./page";

export function pieces(section: HTMLElement) {
  const plane = find(section, "[data-pieces]");
  onScroll(section, (box, height) => {
    if (calm.matches) return undefined;
    const fromMiddle = box.top + box.height / 2 - height / 2;
    return () => setStyle(plane, "--sx", `${(fromMiddle * 0.16).toFixed(1)}px`);
  });
}
