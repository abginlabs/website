import type { About } from "./types.ts";

const about: About = {
  title: "Heat map",
  group: "Charts",
  text: "When something happens most, by day and hour.",
  find: "busy hours week grid",
  needs: ["chart"],
  script: "autoInit",
  look: ["sweep", "oklch(44% 0.19 290)", 50],
  empty: "No visits yet",
  error: "Can't reach the numbers",
  html: `
<article class="card widget widget-m widget-heat-map" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Busy hours</h3>
    <p class="widget-value">Wed, 14:00</p>
    <p class="widget-note">is the busiest</p>
    <div
      class="widget-detail chart chart-heat"
      data-values="0, 0, 7, 11, 20, 24, 19, 14, 0, 4, 8, 17, 26, 30, 25, 15, 1, 10, 14, 23, 27, 36, 31, 21, 0, 1, 10, 19, 23, 32, 22, 17, 0, 0, 6, 10, 19, 28, 18, 13, 0, 0, 2, 6, 15, 19, 14, 9, 0, 0, 0, 2, 11, 15, 10, 0"
      aria-label="Customers by day and hour"
      data-columns="9, 10, 11, 12, 13, 14, 15, 16"
      data-rows="Mon, Tue, Wed, Thu, Fri, Sat, Sun"
    ></div>
  </div>
</article>`,
};
export default about;
