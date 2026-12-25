// The shape module: every dial of the theme, the looks of its fields, and its fonts.
import type { FieldLook } from "@abgin/css/theme-file";
import type { Bench } from "./bench";
import { all, chosen, find, press } from "./dom";
import { settings } from "./draft";

export function mountShape(bench: Bench) {
  const module = find(".module-shape");
  const dials = all<HTMLInputElement>("[data-dial]", module);
  const fonts = all<HTMLSelectElement>("[data-font]", module);

  bench.onShow(() => {
    for (const dial of dials) {
      const setting = settings[dial.dataset["dial"] ?? ""];
      if (!setting) continue;
      const value = setting.read(bench.draft);
      const words = setting.say(value);
      dial.setAttribute("aria-valuetext", words);
      const said = dial.parentElement?.querySelector(".knob-value, output");
      if (said) said.textContent = words;
      if (Number(dial.value) !== value) {
        dial.value = String(value);
        // Abgin's knob turns its hand when it hears of a new value.
        dial.dispatchEvent(new CustomEvent("input", { bubbles: false }));
      }
    }
    press("field", bench.draft.field ?? "box", module);
    for (const font of fonts) font.value = bench.draft.font?.[font.dataset["font"] ?? ""] ?? "";
    for (const sample of all("[data-sample]", module)) {
      sample.dataset["theme"] = bench.theme;
      sample.dataset["style"] = bench.style;
    }
    find("#glass-note").hidden = bench.style === "glass";
  });

  function show(page: string) {
    module.dataset["page"] = page;
    press("shape-page", page, module);
    for (const part of all("[data-shape]", module)) part.hidden = part.dataset["shape"] !== page;
  }

  module.addEventListener("input", (event) => {
    const dial = event.target as HTMLInputElement;
    const setting = settings[dial.dataset["dial"] ?? ""];
    if (setting) bench.preview((draft) => setting.write(draft, Number(dial.value)));
  });
  module.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement | HTMLSelectElement;
    const { dial, font } = input.dataset;
    if (dial) bench.keep();
    else if (font)
      bench.change((draft) => {
        draft.font = { ...draft.font, [font]: input.value };
        if (!input.value) delete draft.font[font];
      });
    else if (input.name === "shape-page") show(chosen("shape-page"));
    else if (input.name === "field")
      bench.change((draft) => {
        draft.field = input.value as FieldLook;
        if (input.value === "box") delete draft.field;
      });
  });

  return { show };
}
