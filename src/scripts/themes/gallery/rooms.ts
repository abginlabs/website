/** The small things in a room: its card by day and by night, and its name to take away. */
export function rooms(all: HTMLElement) {
  const said = all.querySelector<HTMLElement>("[data-said]");
  let rest: ReturnType<typeof setTimeout> | undefined;
  /** Says where the line goes, long enough to do it. Every second piece is code. */
  const say = (...pieces: string[]) => {
    if (!said) return;
    clearTimeout(rest);
    said.replaceChildren(
      ...pieces.map((piece, index) => {
        if (index % 2 === 0) return piece;
        const element = document.createElement("code");
        element.textContent = piece;
        return element;
      }),
    );
    rest = setTimeout(() => said.replaceChildren(), 12_000);
  };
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
    const theme = button.dataset["copy"] ?? "";
    const own = theme === "abgineh";
    const code = own ? 'data-theme="auto"' : `@import "@abgin/css/themes/${theme}.css";`;
    try {
      await navigator.clipboard.writeText(code);
      if (own) say("Copied ", code, ". It comes with Abgin: write it in the ", "<html>", " tag.");
      else
        say(
          "Copied ",
          code,
          " Paste it below Abgin in your stylesheet, then write ",
          `<html data-theme="${theme}">`,
          ".",
        );
      button.toggleAttribute("data-copied", true);
      setTimeout(() => button.removeAttribute("data-copied"), 1600);
    } catch {
      say("Your browser didn’t let the page copy. This is the line: ", code);
    }
  });
}
