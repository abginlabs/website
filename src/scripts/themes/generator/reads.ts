// The contrast screen: how well words can be read on each color, and what Abgin moved to keep them readable.
import { colorOf } from "../../../lib/themes/generator";
import type { Bench } from "./bench";
import { contrast, formatOklch } from "./color";
import { all, find } from "./dom";

const least = 4.5;

export function mountReads(bench: Bench) {
  const module = find(".module-reads");
  const say = find("#reads-say");
  const settle = find('[data-do="settle"]');

  bench.onShow(() => {
    let low = 0;
    for (const read of all(".read", module)) {
      const words = bench.color(read.dataset["words"] ?? "");
      const behind = bench.color(read.dataset["behind"] ?? "");
      const ratio = contrast(words, behind);
      // The same rounding as the number that is shown, so 4.5 is never called too low.
      const isLow = Math.round(ratio * 10) / 10 < least;
      if (isLow) low++;
      read.toggleAttribute("data-low", isLow);
      // The marks grow with the logarithm: from 1 to 2 is as big a step as from 10 to 20.
      const lit = Math.round((Math.log(ratio) / Math.log(21)) * 20) / 20;
      read.style.setProperty("--lit", String(lit));
      find("b", read).textContent = ratio.toFixed(1);
      const chip = find(".read-chip", read);
      chip.style.background = formatOklch(behind);
      chip.style.color = formatOklch(words);
    }

    const { moved } = bench;
    const names = moved.map((key) => colorOf(key)?.label ?? key);
    const line = low
      ? { state: "low", words: `${low} too low` }
      : moved.length > 0
        ? { state: "moved", words: `${names.join(", ")} moved a little` }
        : { state: "good", words: "All text reads" };
    module.dataset["state"] = line.state;
    if (say.textContent !== line.words) say.textContent = line.words;
    find(".reads-say", module).title =
      line.state === "moved"
        ? `Words on ${names.join(" and ")} could not be read, so the theme shows ${moved.length > 1 ? "colors" : "a color"} close by. Fix it writes ${moved.length > 1 ? "those" : "that one"} into the theme.`
        : "";
    settle.hidden = line.state !== "moved";
  });
}
