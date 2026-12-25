/** The small things in a room: its card by day and by night, and its name to take away. */
export function rooms(all: HTMLElement) {
  const said = all.querySelector("[data-said]");
  all.addEventListener("click", async ({ target }) => {
    const button = (target as Element).closest<HTMLButtonElement>("[data-turn], [data-copy]");
    if (!button) return;
    if ("turn" in button.dataset) {
      const card = button.closest(".room")?.querySelector<HTMLElement>("[data-wears]");
      if (!card) return;
      const dark = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(dark));
      card.dataset["theme"] = (card.dataset["theme"] ?? "").replace(
        /(light|dark)$/,
        dark ? "dark" : "light",
      );
      return;
    }
    const name = button.dataset["copy"] ?? "";
    const code = name === "abgineh" ? 'data-theme="auto"' : `data-theme="${name}"`;
    try {
      await navigator.clipboard.writeText(code);
      if (said) said.textContent = `Copied ${code}`;
      button.toggleAttribute("data-copied", true);
      setTimeout(() => button.removeAttribute("data-copied"), 1600);
    } catch {
      if (said) said.textContent = "Your browser did not let the page copy.";
    }
  });
}
