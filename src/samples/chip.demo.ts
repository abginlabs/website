/** Removes a guest, and moves the focus to the next one, so the keyboard keeps its place. */
export function start(page: HTMLElement) {
  const guests = page.querySelector<HTMLElement>("#guests");
  guests?.addEventListener("click", ({ target }) => {
    const button = (target as Element).closest(".chip-remove");
    const chip = button?.parentElement;
    if (!chip) return;
    const next = chip.nextElementSibling ?? chip.previousElementSibling;
    chip.remove();
    if (next) next.querySelector("button")?.focus();
    else {
      guests.tabIndex = -1;
      guests.focus();
    }
  });
}
