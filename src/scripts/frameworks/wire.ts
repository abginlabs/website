import { calm, find } from "../home/page";

/** How long the light needs for one way, and how long the server thinks. */
const way = 360;
const wait = (time: number) => new Promise((go) => setTimeout(go, time));

/** A sample of what Livewire does: something is pressed, the server is asked, and the page changes. */
export function wire(section: HTMLElement) {
  const save = find<HTMLButtonElement>(section, "[data-save]");
  const saved = find(section, "[data-saved]");
  const express = find<HTMLInputElement>(section, "[data-express]");
  const says = find(section, "[data-says]");
  let calls = 0;

  /** Sends one call along the wire. Only the light of the newest one is shown. */
  async function call(line: string, thinks: number, answer: () => void) {
    const mine = ++calls;
    const show = (light?: "out" | "back") => {
      if (mine !== calls) return;
      if (light && !calm.matches) section.dataset["way"] = light;
      else delete section.dataset["way"];
    };
    const how = find(section, `[data-line="${line}"]`);
    how.toggleAttribute("data-now", true);
    show("out");
    await wait(way + thinks);
    show("back");
    await wait(way);
    answer();
    show();
    how.removeAttribute("data-now");
  }

  express.addEventListener("change", () => {
    void call("switch", 80, () => {
      says.textContent = express.checked ? "Arrives tomorrow, for $9" : "Arrives on Friday, for $4";
      saved.textContent = "Not saved yet";
    });
  });
  save.addEventListener("click", () => {
    if (save.getAttribute("aria-busy") === "true") return;
    save.setAttribute("aria-busy", "true");
    void call("save", 700, () => {
      save.removeAttribute("aria-busy");
      saved.textContent = "Saved. The tab you chose is still open.";
    });
  });
  find(section, "[data-tabs]").addEventListener("click", () => {
    const how = find(section, '[data-line="tabs"]');
    how.toggleAttribute("data-now", true);
    setTimeout(() => how.removeAttribute("data-now"), 1200);
  });
}
