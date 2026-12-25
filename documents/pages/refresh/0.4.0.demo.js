                                                   
import { REFRESH_EVENT, startRefresh,                    } from "@abgin/ui/refresh";

/** Looks for mail for a moment, as a server would, and finds one message the first time. */
export function start(page             , scope       ) {
  const area = page.querySelector             (".refresh");
  const list = area?.querySelector(".list");
  if (!area || !list) return;
  scope.listen(area, REFRESH_EVENT, (event) => {
    const work = new Promise((done) => setTimeout(done, 1600)).then(() => {
      if (list.children.length > 2) return;
      const mail = list.firstElementChild?.cloneNode(true)               ;
      mail.querySelector(".list-title")?.replaceChildren("Tara Jalali");
      mail.querySelector(".list-subtitle")?.replaceChildren("See you at eight");
      list.prepend(mail);
    });
    (event                              ).detail.waitUntil(work);
  });
  const button = page.querySelector("#check");
  if (button)
    scope.listen(button, "click", () => {
      startRefresh(area);
    });
}
