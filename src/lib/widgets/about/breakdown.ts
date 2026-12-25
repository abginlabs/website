import type { About } from "./types.ts";

const about: About = {
  title: "Breakdown",
  group: "Charts",
  text: "The parts of a whole on one bar.",
  find: "parts share split whole",
  needs: ["chart"],
  script: "autoInit",
  look: ["glow", "oklch(82% 0.12 165)", 45],
  empty: "No payments yet",
  error: "Can't reach the shop",
  html: `
<article class="card widget widget-m widget-breakdown" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Payments</h3>
    <p class="widget-value">52%</p>
    <p class="widget-note">by card</p>
    <div
      class="widget-detail chart chart-split chart-values"
      data-values="0.52, 0.26, 0.14, 0.08"
      aria-label="How people pay"
      data-format="percent"
      data-labels="Card, Cash, Wallet, Other"
    ></div>
  </div>
</article>`,
};
export default about;
