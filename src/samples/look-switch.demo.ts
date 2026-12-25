import type { Scope } from "@abgin/core/lifecycle";
import { startLook } from "@abgin/styles/look";

/** Each switcher changes the box it stands in. When the top bar chooses, they start from there again. */
export function start(page: HTMLElement, scope: Scope) {
  const forms = [...page.querySelectorAll<HTMLFormElement>("docs-stage .look-switch")];
  let running: ReturnType<typeof startLook>[] = [];
  const stop = () => running.forEach((one) => one.stop());
  const begin = () => {
    stop();
    running = forms.map(startLook);
  };
  begin();
  scope.listen(document.documentElement, "docs:look", begin);
  scope.onDispose(stop);

  const themes = [...page.querySelectorAll<HTMLInputElement>('[data-look="colors"] input')]
    .map(({ value }) => value)
    .filter((name) => name !== "own");
  void window.abginDocs.prepare(themes);
}
