// The trays: another finish for all of them, a copy of one, and color for the one a finger is near.
import { styleLoader } from "../../themes/generator/styles";

export function trays(gallery: HTMLElement) {
  const walls = [...gallery.querySelectorAll<HTMLElement>("[data-wall]")];
  const said = gallery.querySelector("[data-said]");

  // ---- Another finish ----
  const sheets = styleLoader(
    JSON.parse(gallery.dataset["files"] ?? "{}") as Record<string, string>,
  );
  const keys = [...gallery.querySelectorAll<HTMLButtonElement>("[data-wear]")];
  for (const key of keys)
    key.addEventListener("click", () => {
      const style = key.dataset["wear"] ?? "standard";
      for (const other of keys) other.setAttribute("aria-pressed", String(other === key));
      for (const wall of walls) wall.dataset["style"] = style;
      for (const link of gallery.querySelectorAll<HTMLAnchorElement>(".tray-make"))
        link.search = link.search.replace(
          /(&style=.*)?$/,
          style === "standard" ? "" : `&style=${style}`,
        );
      void sheets.wear(style);
    });

  // ---- Without a pointer, the widgets in the middle of the screen have their color ----
  const places = gallery.querySelectorAll("[data-trays] li[data-widget]");
  if (!matchMedia("(hover: hover)").matches) {
    const near = new IntersectionObserver(
      (seen) => {
        for (const { target, isIntersecting } of seen)
          target.toggleAttribute("data-lit", isIntersecting);
      },
      { rootMargin: "-40% -30% -40% -30%" },
    );
    for (const place of places) near.observe(place);
  }

  // ---- Copy one: its code comes when the trays are near, so that a press has it at once ----
  const codes = () => import("../../../lib/widgets/gallery");
  new IntersectionObserver((seen, watch) => {
    if (!seen.some(({ isIntersecting }) => isIntersecting)) return;
    watch.disconnect();
    void codes();
  }).observe(walls.at(-1) ?? gallery);
  gallery.addEventListener("click", async ({ target }) => {
    const button = (target as Element).closest<HTMLElement>("[data-copy]");
    if (!button) return;
    const { aboutOf, widgetHtml, widgetNames } = await codes();
    const name = widgetNames.find((known) => known === button.dataset["copy"]);
    if (!name || !said) return;
    const size = button.closest("li")?.dataset["size"];
    try {
      await navigator.clipboard.writeText(
        widgetHtml(name, { size: size === "s" || size === "l" ? size : "m" }),
      );
      said.textContent = `Copied ${aboutOf(name).title}`;
      button.toggleAttribute("data-copied", true);
      setTimeout(() => button.removeAttribute("data-copied"), 1600);
    } catch {
      said.textContent = "Your browser did not let the page copy.";
    }
  });
}
