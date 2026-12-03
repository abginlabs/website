import { createScope } from "@abgin/core/lifecycle";
import { appbar } from "@abgin/ui/appbar";
import { sheet } from "@abgin/ui/sheet";
import { drawIcons } from "./icons.ts";

drawIcons();

const scope = createScope();
const bar = document.querySelector<HTMLElement>("#appbar")!;
appbar.mount(bar);
scope.onDispose(() => appbar.unmount(bar));
sheet.mount(document);
scope.onDispose(() => sheet.unmount(document));

// The checkmark lists switch the theme and the material of the page.
const root = document.documentElement;
for (const input of document.querySelectorAll<HTMLInputElement>(".list-check")) {
  scope.listen(input, "change", () => {
    if (input.name === "theme") root.dataset["theme"] = input.value;
    if (input.name === "appearance") root.dataset["appearance"] = input.value;
  });
}

// The search hides the rows that do not match, and the sections left with none.
const search = document.querySelector<HTMLFormElement>("#search")!;
const field = search.querySelector<HTMLInputElement>(".search-input")!;
const filter = (text: string): void => {
  const query = text.trim().toLowerCase();
  for (const item of document.querySelectorAll<HTMLElement>(".settings-example li"))
    item.hidden = !item.textContent.toLowerCase().includes(query);
  for (const section of document.querySelectorAll<HTMLElement>(".settings-example .list-section"))
    section.hidden = !section.querySelector("li:not([hidden])");
};
scope.listen(field, "input", () => filter(field.value));
scope.listen(search, "reset", () => filter(""));
scope.listen(search, "submit", (event) => event.preventDefault());

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
