import type { About } from "./types.ts";

const about: About = {
  title: "Rings",
  group: "Numbers",
  text: "Up to three goals in one picture.",
  find: "goals activity three progress",
  needs: ["meter"],
  look: ["sweep", "oklch(47% 0.17 28)", 35],
  empty: "No goals set",
  error: "Can't reach the numbers",
  html: `
<article class="card widget widget-m widget-rings" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Today's goals</h3>
    <div class="widget-ring">
      <meter
        class="meter meter-circle"
        value="0.82"
        aria-label="Sales"
        style="--ab-meter-value: 0.82; --ab-rings-color: var(--ab-color-error)"
      ></meter>
      <meter
        class="meter meter-circle"
        value="0.6"
        aria-label="Calls"
        style="--ab-meter-value: 0.6; --ab-rings-color: var(--ab-color-success)"
      ></meter>
      <meter
        class="meter meter-circle"
        value="0.45"
        aria-label="Replies"
        style="--ab-meter-value: 0.45; --ab-rings-color: var(--ab-color-info)"
      ></meter>
    </div>
    <ul class="widget-detail widget-rows">
      <li style="--ab-rings-color: var(--ab-color-error)"><span>Sales</span><b>82%</b></li>
      <li style="--ab-rings-color: var(--ab-color-success)"><span>Calls</span><b>60%</b></li>
      <li style="--ab-rings-color: var(--ab-color-info)"><span>Replies</span><b>45%</b></li>
    </ul>
  </div>
</article>`,
  twins: ".widget-ring > meter",
  names: { "li > span": "Name", "li > b": "Number" },
  rows: [{ label: "Color", as: "color", set: "--ab-rings-color", twin: true, page: true }],
  follow: [{ in: ".widget-rows > li", read: "b", to: "twin", by: "percent" }],
  options: [{ label: "Size of the rings", as: "length", set: "--ab-rings-size", min: 3, max: 20 }],
};
export default about;
