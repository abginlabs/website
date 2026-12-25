import { start as run } from "@abgin/widgets";
import { digitalClock } from "@abgin/widgets/digital-clock";
                                           

export const start        = (_page, scope) => {
  scope.onDispose(run(digitalClock));
};
