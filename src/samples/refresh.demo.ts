import type { Scope } from "@abgin/core/lifecycle";
import { REFRESH_EVENT, startRefresh, type RefreshDetail } from "@abgin/ui/refresh";

/** Looks for mail for a moment, as a server would, and finds one message the first time. */
export function start(page: HTMLElement, scope: Scope) {
  const area = page.querySelector<HTMLElement>(".refresh");
  const list = area?.querySelector(".list");
  if (!area || !list) return;
  scope.listen(area, REFRESH_EVENT, (event) => {
    const work = new Promise((done) => setTimeout(done, 1600)).then(() => {
      if (list.children.length > 2) return;
      const mail = list.firstElementChild?.cloneNode(true) as HTMLElement;
      mail.querySelector(".list-title")?.replaceChildren("Tara Jalali");
      mail.querySelector(".list-subtitle")?.replaceChildren("See you at eight");
      list.prepend(mail);
    });
    (event as CustomEvent<RefreshDetail>).detail.waitUntil(work);
  });
  const button = page.querySelector("#check");
  if (button) scope.listen(button, "click", () => startRefresh(area));
}
