import type { About } from "./types.ts";

const about: About = {
  title: "Tracker",
  group: "Work",
  text: "Where an order, a deploy or a request is on its way.",
  find: "order delivery deploy steps",
  needs: ["steps"],
  look: ["glow", "oklch(85% 0.14 85)", 35],
  empty: "No order on its way",
  error: "Can't reach the driver",
  html: `
<article class="card widget widget-m widget-tracker" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Order 2841</h3>
    <p class="widget-value">On its way</p>
    <p class="widget-note">Today, 14:00 to 16:00</p>
    <ol class="steps" aria-label="Order 2841">
      <li>Packed</li>
      <li>Sent</li>
      <li aria-current="step">On its way</li>
      <li>Delivered</li>
    </ol>
    <ul class="widget-rows widget-from-l">
      <li><span>Driver</span><b>Paul Vidal</b></li>
      <li><span>To</span><b>12 Garden Street</b></li>
      <li><span>Parcels</span><b>2, one is heavy</b></li>
    </ul>
  </div>
</article>`,
  names: { ".steps > li": "Step", ".widget-rows span": "Name", ".widget-rows b": "Answer" },
  show: { ".widget-rows": "Facts in large" },
};
export default about;
