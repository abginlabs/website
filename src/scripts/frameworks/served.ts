import { find } from "../home/page";

/** The switch for JavaScript. What needs it goes out, the rest stays. */
export function served(section: HTMLElement) {
  const script = find<HTMLInputElement>(section, "[data-script]");
  const count = find(section, "[data-count]");
  const show = () => {
    const { all = "", left = "" } = section.dataset;
    section.toggleAttribute("data-off", !script.checked);
    count.textContent = script.checked ? all : left;
  };
  script.addEventListener("change", show);
  show();
}
