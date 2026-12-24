// The framework's own behaviors for the controls on the page, and two habits of this page: controls with the same
// `data-sync` move together, and a button with `data-press` stays pressed.
import { start } from "@abgin/styles/engine";
import { knob } from "@abgin/ui/knob";
import { meter } from "@abgin/ui/meter";
import { stepper } from "@abgin/ui/stepper";
import { toggle } from "@abgin/ui/toggle";
import { all } from "./page";

export function controls(page: HTMLElement) {
  for (const element of all(page, ".knob")) knob.mount(element);
  for (const element of all(page, ".stepper")) stepper.mount(element);
  for (const element of all(page, ".meter-circle")) meter.mount(element);
  // The wall of switches moves as one, so its 120 switches need no hands of their own.
  for (const element of all<HTMLInputElement>(page, ".toggle:not([data-wall] *)")) {
    toggle.mount(element);
  }
  start();

  let following = false;
  const follow = ({ target }: Event) => {
    if (following || !(target instanceof HTMLInputElement) || !target.dataset["sync"]) return;
    following = true;
    for (const other of all<HTMLInputElement>(page, `[data-sync="${target.dataset["sync"]}"]`)) {
      if (other === target) continue;
      if (target.type === "radio") {
        if (other.value === target.value) other.checked = true;
      } else if (target.type === "checkbox") {
        other.checked = target.checked;
      } else if (other.value !== target.value) {
        other.value = target.value;
        other.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
    following = false;
  };
  page.addEventListener("input", follow);
  page.addEventListener("change", follow);

  page.addEventListener("click", ({ target }) => {
    const button = target instanceof Element && target.closest("[data-press]");
    if (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    }
  });
}
