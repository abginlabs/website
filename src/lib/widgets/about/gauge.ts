import type { About } from "./types.ts";

const about: About = {
  title: "Gauge",
  group: "Numbers",
  text: "One value between two ends.",
  find: "speed load temperature arc dial",
  needs: ["meter"],
  look: ["glow", "oklch(32% 0.05 265)", 50],
  empty: "No server chosen",
  error: "Can't reach the server",
  html: `
<article class="card widget widget-m widget-gauge" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Server load</h3>
    <div class="widget-ring">
      <meter class="meter meter-circle" value="0.68" aria-label="Server load" style="--ab-meter-value: 0.68"></meter>
      <p class="widget-value">68%</p>
      <small>0</small>
      <small>100</small>
    </div>
    <p class="widget-note widget-from-m">Normal, 12 of 18 cores busy</p>
  </div>
</article>`,
  names: { small: "End of the scale" },
  show: { ".widget-ring > small": "Ends of the scale" },
  follow: [{ read: ".widget-value", to: "meter", by: "percent" }],
  options: [{ label: "Size of the arc", as: "length", set: "--ab-gauge-ring", min: 3, max: 20 }],
};
export default about;
