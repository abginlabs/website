import { all } from "../home/page";

/** The six materials. The screens of the same section wear the one a visitor picks. */
export function made(choice: HTMLElement) {
  const screens = all(choice.closest("section") ?? document, "[data-wears]");
  choice.addEventListener("change", ({ target }) => {
    for (const screen of screens) screen.dataset["style"] = (target as HTMLInputElement).value;
  });
}
