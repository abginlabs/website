import { createScope } from "@abgin/core/lifecycle";
import { appbar } from "@abgin/ui/appbar";
import { tabbar } from "@abgin/ui/tabbar";
import { drawIcons } from "./icons.ts";

drawIcons();

const scope = createScope();
const dock = document.querySelector<HTMLElement>("#tabbar")!;

tabbar.mount(dock);
scope.onDispose(() => tabbar.unmount(dock));
const bar = document.querySelector<HTMLElement>("#appbar")!;
appbar.mount(bar);
scope.onDispose(() => appbar.unmount(bar));

// The tabs of the example switch in place, so the lens can be seen moving.
for (const item of dock.querySelectorAll<HTMLElement>(".tabbar-item")) {
  scope.listen(item, "click", (event) => {
    if (dock.classList.contains("tabbar-minimized")) return;
    event.preventDefault();
    for (const other of dock.querySelectorAll(".tabbar-item")) other.removeAttribute("aria-current");
    item.setAttribute("aria-current", "page");
  });
}

// The search filters the mixes as people type.
const search = document.querySelector<HTMLFormElement>("#search")!;
const field = search.querySelector<HTMLInputElement>(".search-input")!;
const empty = document.querySelector<HTMLElement>("#empty-state")!;
const emptyTitle = document.querySelector<HTMLElement>("#no-results-title")!;
const filter = (text: string): void => {
  let shown = 0;
  for (const card of document.querySelectorAll<HTMLElement>(".tabbar-example-card")) {
    card.hidden = !card.textContent.toLowerCase().includes(text.trim().toLowerCase());
    if (!card.hidden) shown++;
  }
  // Nothing matches: say so where the mixes were, with a way back.
  emptyTitle.textContent = `No results for “${text.trim()}”`;
  empty.hidden = shown > 0;
};
scope.listen(document.querySelector<HTMLButtonElement>("#clear-search")!, "click", () => {
  search.reset();
  field.focus();
});
scope.listen(field, "input", () => filter(field.value));
scope.listen(search, "reset", () => filter(""));
scope.listen(search, "submit", (event) => event.preventDefault());

for (const choice of document.querySelectorAll<HTMLButtonElement>("[data-style-choice]")) {
  scope.listen(choice, "click", () => {
    document.documentElement.dataset["style"] = choice.dataset["styleChoice"];
    for (const other of document.querySelectorAll("[data-style-choice]"))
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
