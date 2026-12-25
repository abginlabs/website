import type { Scope } from "@abgin/core/lifecycle";
import { applyTheme } from "@abgin/css/theme-file";
import tokens from "@abgin/css/tokens.json";
import { isDark, onLook } from "../scripts/docs/looks";

/** The sliders write a theme file. It goes on the pieces, and into the code to copy. */
export function start(page: HTMLElement, scope: Scope) {
  const pieces = page.querySelector<HTMLElement>("[data-made]");
  const sample = pieces?.closest<HTMLElement>(".docs-sample");
  const copy = sample?.querySelector<HTMLElement>("[data-docs-copy]");
  const marks = [...(sample?.querySelectorAll(".docs-code b") ?? [])];
  const knobs = [...(sample?.querySelectorAll<HTMLInputElement>("[data-knob]") ?? [])];
  if (!pieces || !copy) return;

  const make = () => {
    const at = Object.fromEntries(knobs.map(({ dataset, value }) => [dataset["knob"], value]));
    const primary = `oklch(${at["lightness"]}% ${at["strength"]} ${at["hue"]})`;
    const control = `${at["corners"]}rem`;
    applyTheme({ name: "ocean", light: { primary }, radius: { control } }, tokens);
    const code = [primary, control];
    for (const [index, mark] of marks.entries()) mark.textContent = code[index] ?? "";
    copy.dataset["docsCopy"] = sample?.querySelector(".docs-code code")?.textContent ?? "";
  };
  const wear = () => {
    // A theme inside a style colors everything only where the style is named again.
    pieces.dataset["style"] = window.abginDocs.look.style;
    pieces.dataset["theme"] = `ocean-${isDark() ? "dark" : "light"}`;
  };
  for (const knob of knobs) {
    scope.listen(knob, "input", () => {
      const output = knob.parentElement?.querySelector("output");
      if (output) output.value = knob.value + (knob.dataset["unit"] ?? "");
      make();
    });
  }
  onLook(scope, wear);
  make();
  wear();
}
