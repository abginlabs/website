import { moveArea } from "@abgin/move";
import { align, bringToFront, pickAll, sendToBack, setLocked, tidy } from "@abgin/move/arrange";
import { MENU_EVENT, moveMenu,                 } from "@abgin/move/menu";
                                           

export const start        = (page, scope) => {
  for (const area of page.querySelectorAll             (".move-area")) {
    for (const part of [moveArea, moveMenu]) {
      part.mount(area);
      scope.onDispose(() => {
        part.unmount(area);
      });
    }
    scope.listen(area, MENU_EVENT, (event) => {
      const { action, objects } = (event                           ).detail;
      if (action === "front") bringToFront(area, objects);
      else if (action === "back") sendToBack(area, objects);
      else if (action === "lock")
        setLocked(area, objects, !objects.every((object) => object.hasAttribute("data-move-locked")));
      else if (action === "top" || action === "left") align(area, objects, action);
      else if (action === "tidy") tidy(area);
      else if (action === "all") pickAll(area);
    });
  }
};
