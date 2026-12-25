import type { Scope } from "@abgin/core/lifecycle";

/** Sliders that change a sample, and the numbers in its code at the same time. */
export function mountKnobs(scope: Scope) {
  for (const board of document.querySelectorAll<HTMLElement>("[data-docs-knobs]")) {
    const sample = board.closest(".docs-sample");
    const piece = sample?.querySelector<HTMLElement>("[data-tuned]");
    const copy = sample?.querySelector<HTMLElement>("[data-docs-copy]");
    const lines = [...(sample?.querySelectorAll(".docs-code b") ?? [])];
    if (!piece) continue;
    const set = (knob: HTMLInputElement) => {
      const property = knob.dataset["knob"] ?? "";
      const value = knob.value + (knob.dataset["unit"] ?? "");
      const text = `${property}: ${value}`;
      piece.style.setProperty(property, value);
      const output = knob.parentElement?.querySelector("output");
      if (output) output.value = value;
      const line = lines.find(({ textContent }) => textContent?.startsWith(property + ":"));
      if (copy && line?.textContent) {
        copy.dataset["docsCopy"] = copy.dataset["docsCopy"]?.replace(line.textContent, text);
        line.textContent = text;
      }
    };
    const knobs = board.querySelectorAll<HTMLInputElement>("[data-knob]");
    for (const knob of knobs) {
      set(knob);
      scope.listen(knob, "input", () => set(knob));
    }
  }
}
