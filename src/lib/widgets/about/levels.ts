import type { About } from "./types.ts";

const about: About = {
  title: "Levels",
  group: "Numbers",
  text: "How full several things are, such as batteries, disks or shelves.",
  find: "battery disk stock storage",
  needs: ["meter"],
  look: ["sweep", "oklch(34% 0.06 205)", 60],
  empty: "No devices yet",
  error: "Can't reach the devices",
  html: `
<article class="card widget widget-m widget-levels" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Batteries</h3>
    <ul class="widget-rows">
      <li>
        <span class="widget-ring">
          <meter class="meter meter-circle meter-success" value="0.84" aria-label="Phone" style="--ab-meter-value: 0.84"></meter>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="7" y="3" width="10" height="18" rx="2.5" />
            <path d="M11 17.5h2" />
          </svg>
        </span>
        <b>84%</b>
        <span>Phone</span>
      </li>
      <li>
        <span class="widget-ring">
          <meter
            class="meter meter-circle meter-success"
            value="0.62"
            aria-label="Laptop"
            style="--ab-meter-value: 0.62"
          ></meter>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="5" y="5" width="14" height="10" rx="1.5" />
            <path d="M2.5 19h19" />
          </svg>
        </span>
        <b>62%</b>
        <span>Laptop</span>
      </li>
      <li>
        <span class="widget-ring">
          <meter
            class="meter meter-circle meter-warning"
            value="0.35"
            aria-label="Headset"
            style="--ab-meter-value: 0.35"
          ></meter>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 17v-4a8 8 0 0 1 16 0v4" />
            <rect x="3.5" y="14" width="4" height="6" rx="1.5" />
            <rect x="16.5" y="14" width="4" height="6" rx="1.5" />
          </svg>
        </span>
        <b>35%</b>
        <span>Headset</span>
      </li>
      <li>
        <span class="widget-ring">
          <meter class="meter meter-circle meter-error" value="0.12" aria-label="Watch" style="--ab-meter-value: 0.12"></meter>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="7" y="7" width="10" height="10" rx="3" />
            <path d="M9 7l.5-4h5l.5 4M9 17l.5 4h5l.5-4" />
          </svg>
        </span>
        <b>12%</b>
        <span>Watch</span>
      </li>
      <li>
        <span class="widget-ring">
          <meter
            class="meter meter-circle meter-success"
            value="0.91"
            aria-label="Scanner"
            style="--ab-meter-value: 0.91"
          ></meter>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M8 3h8l-1 7H9ZM12 10v8M8 21h8" />
          </svg>
        </span>
        <b>91%</b>
        <span>Scanner</span>
      </li>
    </ul>
  </div>
</article>`,
  names: { "li > span:not(.widget-ring)": "Name", "li > b": "Number" },
  follow: [{ in: ".widget-rows > li", read: "b", to: "meter", by: "percent" }],
  options: [
    { label: "Size of the rings", as: "length", set: "--ab-levels-ring", min: 1.5, max: 6 },
  ],
};
export default about;
