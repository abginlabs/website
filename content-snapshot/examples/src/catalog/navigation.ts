import { createScope } from "@abgin/core/lifecycle";
import { dropdown } from "@abgin/ui/dropdown";
import { modal } from "@abgin/ui/modal";
import { popover } from "@abgin/ui/popover";
import { tabs } from "@abgin/ui/tabs";
import { toolbar } from "@abgin/ui/toolbar";

const scope = createScope();
const tabSet = document.querySelector<HTMLElement>("#tabs")!;
const commandBar = document.querySelector<HTMLElement>("#toolbar")!;
const reviewMenu = document.querySelector<HTMLElement>("#review-menu")!;
const reset = document.querySelector<HTMLDialogElement>("#modal")!;
const status = document.querySelector<HTMLElement>("#review-status")!;

dropdown.mount(document);
popover.mount(document);
modal.mount(document);
tabs.mount(tabSet);
toolbar.mount(commandBar);
scope.onDispose(() => dropdown.unmount(document));
scope.onDispose(() => popover.unmount(document));
scope.onDispose(() => modal.unmount(document));
scope.onDispose(() => tabs.unmount(tabSet));
scope.onDispose(() => toolbar.unmount(commandBar));

scope.listen(reviewMenu, "click", (event) => {
  const command = (event.target as Element).closest("[role=menuitem]");
  if (command) status.textContent = `Status: ${command.textContent}`;
});
scope.listen(reset, "close", () => {
  if (reset.returnValue === "reset") status.textContent = "Status: Draft";
  reset.returnValue = "";
});
window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
