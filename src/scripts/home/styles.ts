// Six styles in one place. Scrolling slides the next one over the last.
import { all, clamp, find, onScroll, setStyle } from "./page";

/** How long each style stays before the next one comes, and how long it takes to come. */
const STAY = 0.42;
const SLIDE = 0.55;

export function styles(section: HTMLElement) {
  const worlds = all(section, "[data-world]");
  const dots = all(section, ".style-dots li");
  const pin = find(section, ".style-pin");
  const line = find(section, ".style-edge");

  onScroll(section, (box) => {
    const walked = clamp(-box.top / (box.height - pin.clientHeight)) * (worlds.length - 0.65);
    let current = 0;
    let edge = -5;
    const cuts = worlds.map((_, index) => {
      if (!index) return 0;
      const time = clamp((walked - (index - 1) - STAY) / SLIDE);
      const slid = time < 0.5 ? 2 * time * time : 1 - Math.pow(-2 * time + 2, 2) / 2;
      const cut = 100 - slid * 100;
      if (slid > 0 && slid < 1) edge = cut;
      if (time >= 0.5) current = index;
      return cut;
    });
    return () => {
      worlds.forEach((world, index) => {
        if (index) setStyle(world, "--style-cut", `${(cuts[index] ?? 100).toFixed(2)}%`);
        // Only the one you see can be reached with the keyboard.
        world.toggleAttribute("inert", index !== current);
      });
      dots.forEach((dot, index) => dot.toggleAttribute("data-current", index === current));
      // On a whole pixel of the screen, so the edge stays sharp.
      const at = Math.round((edge / 100) * box.width * devicePixelRatio) / devicePixelRatio;
      setStyle(line, "translate", `${at}px`);
    };
  });
}
