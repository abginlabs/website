import { moveArea } from "@abgin/move";
import { moveResize } from "@abgin/move/resize";
import { moveSnap } from "@abgin/move/snap";
                                           

export const start        = (page, scope) => {
  for (const area of page.querySelectorAll             (".move-area")) {
    for (const part of [moveArea, moveResize, moveSnap]) {
      part.mount(area);
      scope.onDispose(() => {
        part.unmount(area);
      });
    }
  }
};
