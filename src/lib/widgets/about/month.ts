import type { About } from "./types.ts";

const about: About = {
  title: "Month",
  group: "Time",
  text: "This month, with a mark at the days that have something.",
  find: "calendar date days persian",
  needs: ["calendar"],
  script: "autoInit month",
  look: ["glow", "oklch(48% 0.19 5)", 40],
  empty: "No events",
  error: "Can't reach the calendar",
  html: `
<article
  class="card widget widget-m widget-month"
  data-surface="bar"
  data-marks="{month}-03 {month}-08 {month}-15 {month}-18 {month}-24 {month}-27"
>
  <div class="widget-body">
    <h3 class="widget-title"></h3>
    <p class="widget-value"></p>
    <p class="widget-note"></p>
    <div class="widget-detail calendar"><input type="date" aria-label="Day" /></div>
  </div>
</article>`,
  speaks: ["calendar"],
  written: ["[data-marked]"],
  options: [
    { label: "Days with a dot", as: "days", attr: "data-marks" },
    { label: "Color of the dots", as: "color", set: "--ab-month-mark" },
  ],
};
export default about;
