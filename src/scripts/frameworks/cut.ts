import { all, find } from "../home/page";

/** The blade and the three screens. */
export function cut(section: HTMLElement) {
  const work = find(section, "[data-work]");
  const file = find(section, ".cut-bar [data-file]");
  const blade = find<HTMLInputElement>(section, "[data-blade]");
  const place = () => {
    work.style.setProperty("--at", blade.value);
    blade.setAttribute("aria-valuetext", `${Math.round(blade.valueAsNumber)} percent code`);
  };
  blade.addEventListener("input", place);
  place();

  section.addEventListener("change", ({ target }) => {
    const { name, value } = target as HTMLInputElement;
    if (name !== "cut-screen") return;
    for (const screen of all(work, "[data-screen]")) {
      screen.hidden = screen.dataset["screen"] !== value;
      if (!screen.hidden && screen.dataset["file"]) file.textContent = screen.dataset["file"];
    }
  });
}
