import { busy } from "@abgin/ui/button";

/** The first button of “Working, done, failed” really works: it takes a moment, then it is done. */
export function start(page             ) {
  const save = page.querySelector             ('[data-demo="save"]');
  save?.addEventListener("click", () => {
    if (save.hasAttribute("data-feedback")) return;
    void busy(save, new Promise((resolve) => setTimeout(resolve, 1600)));
  });
}
