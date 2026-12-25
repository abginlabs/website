/** A word lights the names that bring that feeling; pressed again, it lights them all. */
export function finder(section: HTMLElement) {
  const words = [...section.querySelectorAll<HTMLButtonElement>("[data-feeling]")];
  const list = section.querySelector<HTMLElement>(".finder-names");
  for (const word of words)
    word.addEventListener("click", () => {
      const on = word.getAttribute("aria-pressed") !== "true";
      const feeling = word.dataset["feeling"] ?? "";
      for (const other of words) other.setAttribute("aria-pressed", String(on && other === word));
      list?.toggleAttribute("data-chosen", on);
      for (const name of list?.querySelectorAll<HTMLElement>("[data-feels]") ?? [])
        name.toggleAttribute(
          "data-fits",
          on && (name.dataset["feels"] ?? "").split(" ").includes(feeling),
        );
    });
}
