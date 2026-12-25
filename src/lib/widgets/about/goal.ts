import type { About } from "./types.ts";

const about: About = {
  title: "Goal",
  group: "Numbers",
  text: "How far a value is to its target.",
  find: "target progress percent ring",
  needs: ["meter"],
  look: ["sweep", "oklch(58% 0.2 15)", 45],
  empty: "No goal set",
  error: "Can't reach the numbers",
  html: `
<article class="card widget widget-m widget-goal" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Monthly goal</h3>
    <div class="widget-ring">
      <meter class="meter meter-circle" value="0.72" aria-label="Monthly goal" style="--ab-meter-value: 0.72"></meter>
      <p class="widget-value">72%</p>
    </div>
    <p class="widget-note widget-from-m">$72k of $100k, 8 days left</p>
  </div>
</article>`,
  follow: [{ read: ".widget-value", to: "meter", by: "percent" }],
  options: [{ label: "Size of the ring", as: "length", set: "--ab-goal-ring", min: 3, max: 20 }],
};
export default about;
