/** Removes a guest, and moves the focus to the next one, so the keyboard keeps its place. */
export function start(page             ) {
  const guests = page.querySelector             ("#guests");
  guests?.addEventListener("click", ({ target }) => {
    const button = (target           ).closest(".chip-remove");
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
