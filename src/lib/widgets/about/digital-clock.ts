import type { About } from "./types.ts";

const about: About = {
  title: "Digital clock",
  group: "Time",
  text: "The time in big type.",
  find: "time big city zone",
  needs: [],
  script: "digitalClock",
  look: ["sweep", "oklch(30% 0.1 285)", 60],
  empty: "No city chosen",
  error: "Can't show the time",
  html: `
<article class="card widget widget-m widget-digital-clock" data-surface="bar" data-time-zone="Asia/Tehran">
  <div class="widget-body">
    <h3 class="widget-title">Tehran</h3>
    <time class="widget-value"></time>
    <p class="widget-note"></p>
  </div>
</article>`,
  speaks: ["hours"],
  written: [".widget-value"],
  options: [
    { label: "City", as: "zone", attr: "data-time-zone" },
    { label: "Color of the minutes", as: "color", set: "--ab-clock-minute" },
  ],
};
export default about;
