import { colorField } from "@abgin/ui/color-field";

/** Someone has just written a word that is no color, and left the field. */
export function start(page: HTMLElement) {
  const code = page.querySelector<HTMLInputElement>("#wrong");
  const field = code?.closest<HTMLElement>(".color-field");
  if (!code || !field) return;
  colorField.mount(field);
  code.value = code.defaultValue;
  code.dispatchEvent(new Event("change", { bubbles: true }));
}
