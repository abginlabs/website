// The stained-glass window: the pane you choose colors the room, the slider and the switch move the sun behind it.
import { all, find } from "./page";

export function themes(section: HTMLElement) {
  const choices = all<HTMLInputElement>(section, "[name=theme-pane]");
  const panes = all(section, ".window-glass [data-pane]");
  const glass = find(section, ".window-glass");
  const sun = find<HTMLInputElement>(section, "[data-light]");
  const open = find<HTMLInputElement>(section, "[data-open]");
  const name = find(section, ".window-name [data-name]");
  const meaning = find(section, ".window-name [data-meaning]");

  function choose(index: number) {
    const choice = choices[index];
    if (!choice) return;
    choice.checked = true;
    section.dataset["theme"] = choice.dataset["name"];
    name.textContent = choice.nextElementSibling?.textContent ?? "";
    meaning.textContent = choice.dataset["meaning"] ?? "";
    for (const pane of panes) {
      pane.toggleAttribute("data-chosen", Number(pane.dataset["pane"]) === index);
    }
  }
  choices.forEach((choice, index) => choice.addEventListener("change", () => choose(index)));
  for (const pane of panes) {
    pane.addEventListener("click", () => choose(Number(pane.dataset["pane"])));
  }

  // The light on the floor belongs to the window: the same place, the same brightness.
  function place() {
    const window = glass.getBoundingClientRect();
    const room = section.getBoundingClientRect();
    section.style.setProperty("--wx", `${(window.left - room.left).toFixed(1)}px`);
    section.style.setProperty("--ww", `${window.width.toFixed(1)}px`);
  }
  function shine() {
    const strength = open.checked ? 0.12 + 0.88 * (Number(sun.value) / 100) : 0;
    section.style.setProperty("--sun", strength.toFixed(3));
  }
  new ResizeObserver(place).observe(section);
  sun.addEventListener("input", shine);
  open.addEventListener("change", shine);
  shine();
  choose(choices.findIndex(({ checked }) => checked));
}
