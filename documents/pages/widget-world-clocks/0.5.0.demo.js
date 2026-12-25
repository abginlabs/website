import { start as run } from "@abgin/widgets";
import { worldClocks } from "@abgin/widgets/world-clocks";
                                           

export const start        = (_page, scope) => {
  scope.onDispose(run(worldClocks));
};
