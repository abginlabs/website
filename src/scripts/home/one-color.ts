// One color in, a whole theme out. This is the framework's own theme file and its own function, in the page.
import tokens from "@abgin/css/tokens.json";
import { applyTheme, type ModeColors } from "@abgin/css/theme-file";
import { find } from "./page";

export function oneColor(section: HTMLElement) {
  const dial = find<HTMLInputElement>(section, "[data-hue]");
  const file = find(section, "[data-file]");

  /** A few colors from one angle on the color wheel. */
  function colors(hue: number): ModeColors & Record<string, string> {
    const color = (lightness: number, chroma: number, turn = 0) =>
      `oklch(${lightness}% ${chroma} ${Math.round((hue + turn) % 360)})`;
    return {
      primary: color(60, 0.17),
      secondary: color(74, 0.12, 38),
      accent: color(84, 0.09, 74),
      "base-100": color(97.5, 0.014),
      "base-200": color(94, 0.03, 8),
      "base-300": color(89.5, 0.05, 18),
      "base-content": color(22, 0.05),
    };
  }

  function show(light: Record<string, string>) {
    const lines = ["primary", "secondary", "accent", "base-100"].flatMap((name, index, names) => {
      const swatch = document.createElement("i");
      swatch.style.background = light[name] ?? "";
      const end = index < names.length - 1 ? "," : "";
      return ["    ", swatch, `"${name}": "${light[name]}"${end}\n`];
    });
    file.replaceChildren('{\n  "name": "my-shop",\n  "light": {\n', ...lines, "  }\n}");
  }

  let waiting = false;
  function draw() {
    waiting = false;
    const light = colors(Number(dial.value));
    applyTheme({ name: "drop", light }, tokens);
    show(light);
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
  draw();
}
