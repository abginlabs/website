import { start as run } from "@abgin/widgets";
import { sunMoon } from "@abgin/widgets/sun-moon";
                                           

export const start        = (_page, scope) => {
  scope.onDispose(run(sunMoon));
};
