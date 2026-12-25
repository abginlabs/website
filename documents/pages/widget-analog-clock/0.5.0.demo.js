import { start as run } from "@abgin/widgets";
import { analogClock } from "@abgin/widgets/analog-clock";
                                           

export const start        = (_page, scope) => {
  scope.onDispose(run(analogClock));
};
