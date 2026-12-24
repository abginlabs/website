import { createScope } from "@abgin/core/lifecycle";
import { command } from "@abgin/ui/command";
import { contextMenu } from "@abgin/ui/context-menu";
import { drawer } from "@abgin/ui/drawer";
import { tooltip } from "@abgin/ui/tooltip";

const scope = createScope();
contextMenu.mount(document);
drawer.mount(document);
tooltip.mount(document);
scope.onDispose(() => contextMenu.unmount(document));
scope.onDispose(() => drawer.unmount(document));
scope.onDispose(() => tooltip.unmount(document));

// The command palette opens with ⌘K on Apple devices and Ctrl+K elsewhere; the hint says which. Its rows are plain links
// and buttons: this only makes two of the buttons do something.
const commands = document.querySelector<HTMLDialogElement>("#commands")!;
const status = document.querySelector<HTMLElement>("#command-status")!;
const theme = document.querySelector<HTMLButtonElement>("#command-theme")!;
command.mount(commands);
scope.onDispose(() => command.unmount(commands));
if (/Mac|iPhone|iPad|iPod/.test(navigator.userAgent)) document.querySelector("#command-key")!.textContent = "⌘K";
scope.listen(theme, "click", () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  theme.textContent = dark ? "Switch to light mode" : "Switch to dark mode";
  status.textContent = dark ? "Dark mode is on" : "Light mode is on";
});
scope.listen(document.querySelector("#command-archive")!, "click", () => {
  status.textContent = "Review archived";
});

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
