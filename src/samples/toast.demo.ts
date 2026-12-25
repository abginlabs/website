import type { Scope } from "@abgin/core/lifecycle";
import { createToaster, type ToastOptions } from "@abgin/ui/toast";

/** What each button says. The toasts take the style and the theme of the sample they belong to. */
const messages: Record<string, ToastOptions> = {
  save: { message: "Draft saved" },
  delete: { message: "Message deleted", action: { label: "Undo", onClick: () => undefined } },
  pay: { message: "Thank you, it is paid.", color: "success" },
  upload: { title: "The photo is too big", message: "Take one under 10 MB.", color: "error" },
  copy: { message: "Link copied" },
};

export function start(page: HTMLElement, scope: Scope) {
  const buttons = Object.keys(messages).flatMap(
    (id) => page.querySelector<HTMLElement>(`#${id}`) ?? [],
  );
  if (buttons.length === 0) return;
  const toaster = createToaster(scope, {
    container: page,
    placement: page.querySelector("#copy") ? "block-start end" : "block-end end",
  });
  for (const button of buttons)
    scope.listen(button, "click", () => {
      const options = messages[button.id];
      if (options) toaster.show(options);
    });
}
