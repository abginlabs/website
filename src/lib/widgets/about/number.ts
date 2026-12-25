import type { About } from "./types.ts";

const about: About = {
  title: "Number",
  group: "Numbers",
  first: true,
  text: "One value, how it changed, and where it comes from.",
  find: "kpi stat sales money total metric",
  needs: ["badge", "meter"],
  look: ["glow", "oklch(52% 0.18 262)", 50],
  empty: "No sales yet",
  error: "Can't reach the shop",
  html: `
<article class="card widget widget-m widget-number" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Sales today</h3>
    <p class="widget-value">$12,480</p>
    <p class="widget-note"><span class="badge badge-sm badge-soft badge-success">+12%</span> in a day</p>
    <ul class="widget-detail widget-rows">
      <li><span>Website</span><meter class="meter meter-sm" value="0.62" aria-label="Website"></meter><b>$7,740</b></li>
      <li><span>App</span><meter class="meter meter-sm" value="0.27" aria-label="App"></meter><b>$3,370</b></li>
      <li><span>Shops</span><meter class="meter meter-sm" value="0.08" aria-label="Shops"></meter><b>$998</b></li>
      <li><span>Partners</span><meter class="meter meter-sm" value="0.03" aria-label="Partners"></meter><b>$372</b></li>
    </ul>
  </div>
</article>`,
  names: { "li > span": "Name", "li > b": "Number" },
  show: { "li > meter": "Bars" },
  follow: [{ in: ".widget-rows > li", read: "b", to: "meter", by: "sum" }],
};
export default about;
