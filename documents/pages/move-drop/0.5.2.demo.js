import { moveArea } from "@abgin/move";
import { DROPPED_EVENT, moveDrop,                 } from "@abgin/move/drop";
                                           

export const start        = (page, scope) => {
  for (const area of page.querySelectorAll             (".move-area")) {
    for (const part of [moveArea, moveDrop]) {
      part.mount(area);
      scope.onDispose(() => {
        part.unmount(area);
      });
    }
    scope.listen(area, DROPPED_EVENT, (event) => {
      const { into, mode, objects } = (event                           ).detail;
      if (into === "object" && mode === "move") for (const object of objects) object.remove();
    });
  }
};
