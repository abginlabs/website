// Six styles in one place. Scrolling slides the next one over the last.
import { all, clamp, find, onScroll } from "./page";

/** How long each style stays before the next one comes, and how long it takes to come. */
const STAY = 0.42;
const SLIDE = 0.55;

export function styles(section: HTMLElement) {
  const worlds = all(section, "[data-world]");
  const dots = all(section, ".style-dots li");
  const pin = find(section, ".style-pin");

  onScroll(() => {
    const box = section.getBoundingClientRect();
    const walked = clamp(-box.top / (box.height - pin.clientHeight)) * (worlds.length - 0.65);
    let current = 0;
    let edge = -5;
    worlds.forEach((world, index) => {
      if (!index) return;
      const time = clamp((walked - (index - 1) - STAY) / SLIDE);
      const slid = time < 0.5 ? 2 * time * time : 1 - Math.pow(-2 * time + 2, 2) / 2;
      world.style.setProperty("--x", `${(100 - slid * 100).toFixed(2)}%`);
      if (slid > 0 && slid < 1) edge = 100 - slid * 100;
      if (time >= 0.5) current = index;
    });
    // Only the one you see can be reached with the keyboard.
    worlds.forEach((world, index) => (world.inert = index !== current));
    dots.forEach((dot, index) => dot.toggleAttribute("data-current", index === current));
    section.style.setProperty("--e", `${edge}%`);
  });
}
