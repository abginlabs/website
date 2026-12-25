import type { About } from "./types.ts";

const about: About = {
  title: "Trend",
  group: "Charts",
  first: true,
  text: "One value and the way it took.",
  find: "line graph time revenue",
  needs: ["chart", "badge"],
  script: "autoInit",
  look: ["glow", "oklch(46% 0.17 258)", 45],
  empty: "No sales yet",
  error: "Can't reach the shop",
  html: `
<article class="card widget widget-m widget-trend" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Revenue</h3>
    <p class="widget-value">$48,200</p>
    <p class="widget-note widget-from-m"><span class="badge badge-sm badge-soft badge-success">+8%</span> this year</p>
    <div
      class="widget-detail chart chart-line"
      data-values="21000, 24500, 23800, 29000, 33500, 31800, 36200, 39900, 38400, 43100, 45600, 48200"
      aria-label="Revenue this year"
      data-format="currency:USD"
      data-labels="Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec"
    ></div>
  </div>
</article>`,
};
export default about;
