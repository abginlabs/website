import type { About } from "./types.ts";

const about: About = {
  title: "Analog clock",
  group: "Time",
  first: true,
  text: "The time is real.",
  find: "watch hands city zone",
  needs: [],
  script: "analogClock",
  look: ["sweep", "oklch(79% 0.15 355)", -60],
  html: `
<article class="card widget widget-m widget-analog-clock" data-surface="bar" data-time-zone="Asia/Tehran">
  <div class="widget-body">
    <h3 class="widget-title">Tehran</h3>
    <div class="widget-dial" role="img" aria-label="Clock">
      <i class="widget-hand widget-hand-hour"></i>
      <i class="widget-hand widget-hand-minute"></i>
      <i class="widget-hand widget-hand-second"></i>
    </div>
    <p class="widget-value widget-from-m"></p>
    <p class="widget-note widget-from-m"></p>
  </div>
</article>`,
  show: { ".widget-hand-second": "Second hand" },
  speaks: ["hours"],
  written: ["--ab-clock-time", "[data-jump]"],
  options: [
    { label: "City", as: "zone", attr: "data-time-zone" },
    {
      label: "Face",
      as: "choice",
      attr: "data-face",
      values: {
        Bars: null,
        Dots: "dots",
        Numbers: "numbers",
        "Roman numbers": "roman",
        Empty: "none",
      },
    },
    { label: "Full dial", as: "switch", on: ".widget-dial", has: "widget-dial-solid" },
    {
      label: "How thick the hands are",
      as: "number",
      set: "--ab-clock-width",
      min: 0.5,
      max: 2.5,
      step: 0.1,
      auto: 1,
    },
    { label: "Dial", as: "paint", set: "--ab-clock-face" },
    { label: "Marks and numbers", as: "color", set: "--ab-clock-mark" },
    { label: "Hands", as: "color", set: "--ab-clock-hand" },
    { label: "Second hand", as: "color", set: "--ab-clock-second" },
  ],
};
export default about;
