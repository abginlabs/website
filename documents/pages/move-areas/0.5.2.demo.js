import { moveArea } from "@abgin/move";
                                           

export const start        = (page, scope) => {
  for (const area of page.querySelectorAll             (".move-area")) {
    moveArea.mount(area);
    scope.onDispose(() => {
      moveArea.unmount(area);
    });
  }
};
