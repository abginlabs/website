import { moveArea } from "@abgin/move";
import { HISTORY_EVENT, moveHistory,                    } from "@abgin/move/history";
import { loadLayout, saveLayout,                  } from "@abgin/move/layout";
                                           

export const start        = (page, scope) => {
  for (const area of page.querySelectorAll             (".move-area")) {
    moveArea.mount(area);
    scope.onDispose(() => {
      moveArea.unmount(area);
    });
  }
  const [desk, board] = page.querySelectorAll             (".move-area");
  const button = (id        ) => page.querySelector                   (`#${id}`);
  const [undo, redo, save, load] = [button("undo"), button("redo"), button("save"), button("load")];
  if (!desk || !board || !undo || !redo || !save || !load) return;

  const history = moveHistory(desk, scope);
  scope.listen(undo, "click", () => history.undo());
  scope.listen(redo, "click", () => history.redo());
  scope.listen(desk, HISTORY_EVENT, (event) => {
    const { canUndo, canRedo } = (event                              ).detail;
    undo.disabled = !canUndo;
    redo.disabled = !canRedo;
  });

  let saved                         ;
  scope.listen(save, "click", () => {
    saved = saveLayout(board);
    load.disabled = false;
  });
  scope.listen(load, "click", () => loadLayout(board, saved, { animate: true }));
};
