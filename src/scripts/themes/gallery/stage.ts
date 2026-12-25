import { ownerOf } from "./today";

/** The first screen: the light of the hour, the theme of the day, and the color of the glass somebody points at. */
export function stage(section: HTMLElement, bar: HTMLElement | null) {
  document.body.dataset["light"] = section.dataset["light"];
  if (bar)
    new IntersectionObserver(([seen]) =>
      bar.toggleAttribute("data-past", !seen?.isIntersecting),
    ).observe(section.querySelector(".stage-words")!);

  const glasses = [...section.querySelectorAll<HTMLAnchorElement>("[data-glass]")];
  const colorOf = (name: string) => {
    const drop = document.querySelector(`[data-finder] a[href="#${name}"] i`);
    return drop ? getComputedStyle(drop).getPropertyValue("--ab-color-primary") : "";
  };
  const glow = section.querySelector<HTMLElement>(".stage-glow");
  for (const glass of glasses) {
    const light = () => {
      const place = glass.parentElement;
      if (!glow || !place) return;
      const x = place.offsetLeft + place.offsetWidth / 2;
      const y = place.offsetTop + place.offsetHeight / 2;
      glow.style.setProperty("--glow-x", `${x}px`);
      glow.style.setProperty("--glow-y", `${y}px`);
      glow.style.setProperty("--glow", colorOf(glass.dataset["glass"] ?? ""));
      section.toggleAttribute("data-lit", true);
    };
    const rest = () => section.removeAttribute("data-lit");
    glass.addEventListener("pointerenter", light);
    glass.addEventListener("focus", light);
    glass.addEventListener("pointerleave", rest);
    glass.addEventListener("blur", rest);
  }

  const today = section.querySelector<HTMLElement>("[data-today]");
  const link = today?.querySelector("a");
  const owner = ownerOf(
    new Date(),
    glasses.map(({ dataset }) => dataset["glass"] ?? ""),
  );
  const glass = glasses.find(({ dataset }) => dataset["glass"] === owner);
  if (today && link && glass) {
    link.href = glass.hash;
    link.textContent = glass.querySelector("strong")?.textContent ?? "";
    today.hidden = false;
  }
}
