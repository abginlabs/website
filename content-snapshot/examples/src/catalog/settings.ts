import { createScope } from "@abgin/core/lifecycle";
import { appbar } from "@abgin/ui/appbar";
import { sheet } from "@abgin/ui/sheet";
import { swipe } from "@abgin/ui/swipe";
import { drawIcons } from "./icons.ts";

drawIcons();

const scope = createScope();
const bar = document.querySelector<HTMLElement>("#appbar")!;
appbar.mount(bar);
scope.onDispose(() => appbar.unmount(bar));
sheet.mount(document);
scope.onDispose(() => sheet.unmount(document));

// Swipe a paired device to disconnect it or forget it.
for (const row of document.querySelectorAll<HTMLElement>(".swipe")) {
  swipe.mount(row);
  scope.onDispose(() => swipe.unmount(row));
}
scope.listen(document, "click", (event) => {
  const action = (event.target as Element).closest<HTMLButtonElement>("[data-device]");
  const row = action?.closest<HTMLElement>(".swipe");
  if (!action || !row) return;
  if (action.dataset["device"] === "forget") {
    const list = row.parentElement!;
    swipe.unmount(row);
    row.remove();
    if (!list.querySelector("li")) list.closest<HTMLElement>(".list-section")!.hidden = true;
  } else {
    row.querySelector(".list-trailing")!.textContent = "Not connected";
    action.remove();
  }
});

// The checkmark lists switch the theme and the material of the page.
const root = document.documentElement;
for (const input of document.querySelectorAll<HTMLInputElement>(".list-check")) {
  scope.listen(input, "change", () => {
    if (input.name === "theme") root.dataset["theme"] = input.value;
    if (input.name === "design") root.dataset["style"] = input.value;
  });
}

// The profile color: a swatch, or any color from the well, which then leaves no swatch chosen.
const colors = document.querySelector<HTMLFieldSetElement>("#color-well")!;
scope.listen(colors, "input", (event) => {
  const input = event.target as HTMLInputElement;
  if (input.type === "color")
    for (const swatch of colors.querySelectorAll<HTMLInputElement>("[type=radio]")) swatch.checked = false;
  root.style.setProperty("--settings-profile", input.value);
});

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
