import type { Scope } from "@abgin/core/lifecycle";

/** Types a word that is not in the list, so the sample shows what people see then. */
export function start(page: HTMLElement, scope: Scope) {
  const dialog = page.querySelector<HTMLDialogElement>("#nothing");
  const field = dialog?.querySelector<HTMLInputElement>(".command-input");
  if (!dialog || !field) return;
  scope.listen(dialog, "toggle", () => {
    if (!dialog.open) return;
    field.value = "zebra";
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
