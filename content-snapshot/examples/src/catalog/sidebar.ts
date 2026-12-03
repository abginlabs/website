import { createScope } from "@abgin/core/lifecycle";
import { sidebar } from "@abgin/ui/sidebar";
import { tooltip } from "@abgin/ui/tooltip";
import { drawIcons } from "./icons.ts";

drawIcons();

const scope = createScope();
const element = document.querySelector<HTMLElement>("#example-sidebar")!;
const scene = document.querySelector<HTMLElement>("#sidebar")!;

sidebar.mount(element);
tooltip.mount(document);
scope.onDispose(() => sidebar.unmount(element));
scope.onDispose(() => tooltip.unmount(document));

// The toggle's name follows the state, so it always says what pressing it does.
const toggle = element.querySelector<HTMLElement>(".sidebar-toggle")!;
const name = (): void => {
  const collapsed = element.classList.contains("sidebar-collapsed");
  toggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
};
name();
scope.listen(element, "abgin:sidebar", name);

for (const choice of document.querySelectorAll<HTMLButtonElement>("[data-appearance-choice]")) {
  scope.listen(choice, "click", () => {
    scene.dataset["appearance"] = choice.dataset["appearanceChoice"];
    for (const other of document.querySelectorAll("[data-appearance-choice]"))
      other.setAttribute("aria-pressed", String(other === choice));
  });
}

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
