// The dial gives one color, and the section wears the theme that Abgin makes of it.
import { colorsAt, firstHue, themeAt } from "../../lib/home/drop";
import { all, find, setStyle } from "./page";

export function oneColor(section: HTMLElement) {
  const dial = find<HTMLInputElement>(section, "[data-hue]");
  const lines = all(section, "[data-line]");
  let worn = themeAt(firstHue);

  let waiting = false;
  function draw() {
    waiting = false;
    const hue = Number(dial.value);
    const theme = themeAt(hue);
    for (const [name, value] of theme) {
      if (worn.get(name) !== value) section.style.setProperty(name, value);
    }
    worn = theme;
    const colors: Record<string, string> = colorsAt(hue);
    for (const line of lines) {
      const color = colors[line.dataset["line"] ?? ""] ?? "";
      setStyle(line, "--swatch", color);
      find(line, "b").textContent = color;
    }
  }
  dial.addEventListener("input", () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(draw);
  });
  // The rings move outward once you let go, as if the color had fallen in.
  dial.addEventListener("change", () => {
    section.removeAttribute("data-drop");
    void section.offsetWidth;
    section.setAttribute("data-drop", "");
  });
  // The browser may bring back an earlier turn of the dial.
  if (Number(dial.value) !== firstHue) draw();
}
