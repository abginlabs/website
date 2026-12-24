// How heavy the parts are. The number gets as thick as what it counts.
import { all, calm, find } from "./page";

export function size(section: HTMLElement) {
  const number = find(section, "[data-total]");
  const parts = all<HTMLInputElement>(section, "[data-kb]");
  const empty = Number(section.dataset["empty"]);
  const weigh = (chosen: HTMLInputElement[]) =>
    chosen.reduce((sum, part) => sum + Number(part.dataset["kb"]), empty);
  const goal = () => weigh(parts.filter(({ checked }) => checked));
  const most = weigh(parts);

  let current = goal();
  let frame = 0;
  function show() {
    const heavy = (current - empty) / (most - empty);
    number.textContent = String(Math.round(current));
    number.style.fontWeight = (210 + heavy * 690).toFixed(0);
    number.style.fontStretch = `${(80 + heavy * 45).toFixed(1)}%`;
  }
  function step() {
    const target = goal();
    current += (target - current) * 0.14;
    if (calm.matches || Math.abs(target - current) < 0.05) current = target;
    show();
    frame = current === target ? 0 : requestAnimationFrame(step);
  }
  section.addEventListener("change", () => {
    if (!frame) frame = requestAnimationFrame(step);
  });
  show();
}
