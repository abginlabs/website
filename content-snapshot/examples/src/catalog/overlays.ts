import { createScope } from "@abgin/core/lifecycle";
import { drawer } from "@abgin/ui/drawer";
import { tooltip } from "@abgin/ui/tooltip";

const scope = createScope();
drawer.mount(document);
tooltip.mount(document);
scope.onDispose(() => drawer.unmount(document));
scope.onDispose(() => tooltip.unmount(document));

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
