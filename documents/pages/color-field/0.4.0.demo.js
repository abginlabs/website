import { colorField } from "@abgin/ui/color-field";

/** Someone has just written a word that is no color, and left the field. */
export function start(page             ) {
  const code = page.querySelector                  ("#wrong");
  const field = code?.closest             (".color-field");
  if (!code || !field) return;
  colorField.mount(field);
  code.value = code.defaultValue;
  code.dispatchEvent(new Event("change", { bubbles: true }));
}
