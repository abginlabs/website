// Six switches. The more of them are off, the further the evening goes.
import { all, find } from "./page";

export function lights(section: HTMLElement) {
  const lamps = all(section, ".lights-arc li").map((lamp) => ({
    lamp,
    button: find(lamp, "button"),
  }));

  function count() {
    let off = 0;
    for (const { lamp, button } of lamps) {
      const pressed = button.getAttribute("aria-pressed") === "true";
      if (pressed) off++;
      lamp.dataset["theme"] = `${lamp.dataset["base"]}-${pressed ? "dark" : "light"}`;
    }
    section.style.setProperty("--off", String(off));
  }
  const watcher = new MutationObserver(count);
  for (const { button } of lamps) watcher.observe(button, { attributeFilter: ["aria-pressed"] });
}
