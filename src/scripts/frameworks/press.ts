import { all, find } from "../home/page";

const styles = ["glass", "neumorphism", "clay", "jelly", "skeuo", "standard"];
const themes = [
  "firuzeh-light",
  "lajevard-light",
  "banafsheh-light",
  "golab-light",
  "pesteh-light",
];
/** How long the sample server takes for a payment. */
const answer = 1600;
const after = <T>(list: readonly T[], one: T) => list[(list.indexOf(one) + 1) % list.length] ?? one;

/** The state of the sample component, written in the code and shown on the screen. */
export function press(section: HTMLElement) {
  const screen = find(section, "[data-screen]");
  const range = find<HTMLInputElement>(section, "[data-range]");
  const toggle = find<HTMLInputElement>(section, "[data-yearly]");
  const pay = find(section, "[data-pay]");
  const users = all(section, "[data-uses]");
  const state = { seats: 4, yearly: true, paying: false, style: "glass", theme: "firuzeh-light" };
  type Name = keyof typeof state;
  let waits = 0;

  /** Lights up what has changed: the value, the lines that use it, and the parts of the screen. */
  function light(element: Element) {
    element.removeAttribute("data-lit");
    requestAnimationFrame(() => element.setAttribute("data-lit", ""));
  }
  function set<N extends Name>(name: N, value: (typeof state)[N]) {
    if (state[name] === value) return;
    state[name] = value;
    const written = find(section, `[data-state="${name}"]`);
    written.textContent = String(value);
    written.setAttribute("aria-label", `${name}: ${String(value)}. Press to change it.`);
    light(written);
    for (const user of users) if (user.dataset["uses"]?.split(" ").includes(name)) light(user);

    const { seats, yearly, paying, style, theme } = state;
    find(section, "[data-seats]").textContent = String(seats);
    find(section, "[data-price]").textContent = String(seats * (yearly ? 9 : 12));
    if (range.valueAsNumber !== seats) {
      range.value = String(seats);
      range.dispatchEvent(new Event("input", { bubbles: true }));
    }
    toggle.checked = yearly;
    if (paying) pay.setAttribute("aria-busy", "true");
    else pay.removeAttribute("aria-busy");
    Object.assign(screen.dataset, { style, theme });

    clearTimeout(waits);
    if (paying) waits = window.setTimeout(() => set("paying", false), answer);
  }

  range.addEventListener("input", () => set("seats", range.valueAsNumber));
  toggle.addEventListener("change", () => set("yearly", toggle.checked));
  pay.addEventListener("click", () => set("paying", true));
  section.addEventListener("click", ({ target }) => {
    const name = (target as Element).closest<HTMLElement>("[data-state]")?.dataset["state"];
    if (name === "seats") set("seats", (state.seats % 12) + 1);
    if (name === "yearly") set("yearly", !state.yearly);
    if (name === "paying") set("paying", !state.paying);
    if (name === "style") set("style", after(styles, state.style));
    if (name === "theme") set("theme", after(themes, state.theme));
  });
}
