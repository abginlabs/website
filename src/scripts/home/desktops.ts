import { find } from "./page";

/** Moves the line between the two desktops. */
export function desktops(section: HTMLElement) {
  const frame = find(section, "[data-desktops]");
  const cut = find<HTMLInputElement>(frame, ".desktop-cut");
  const move = () => frame.style.setProperty("--cut", `${cut.value}%`);
  cut.addEventListener("input", move);
  move();
}
