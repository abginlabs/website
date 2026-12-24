// The window lights up when you reach it. A dark pane lights while you press it, as it would with a sponsor.
import { find, onSeen } from "./page";

export function sponsors(section: HTMLElement) {
  onSeen(
    find(section, "[data-window]"),
    (seen) => {
      if (seen) section.setAttribute("data-lit", "");
    },
    { share: 0.15 },
  );
  section.addEventListener("click", ({ target }) => {
    const pane = target instanceof Element && target.closest("path[data-wait]");
    if (pane) pane.toggleAttribute("data-on");
  });
}
