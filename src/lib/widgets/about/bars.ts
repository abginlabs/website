import type { About } from "./types.ts";

const about: About = {
  title: "Bars",
  group: "Charts",
  text: "A few values side by side, the newest one strong.",
  find: "column graph days orders",
  needs: ["chart", "badge"],
  script: "autoInit",
  look: ["sweep", "oklch(48% 0.19 12)", 40],
  empty: "No orders yet",
  error: "Can't reach the shop",
  html: `
<article class="card widget widget-m widget-bars" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Orders</h3>
    <p class="widget-value">1,970</p>
    <p class="widget-note widget-from-m"><span class="badge badge-sm badge-soft badge-success">+12%</span> this week</p>
    <div
      class="widget-detail chart chart-bars"
      data-values="240, 310, 180, 420, 390, 150, 280"
      aria-label="Orders this week"
      data-current="last"
      data-labels="Mon, Tue, Wed, Thu, Fri, Sat, Sun"
    ></div>
  </div>
</article>`,
};
export default about;
