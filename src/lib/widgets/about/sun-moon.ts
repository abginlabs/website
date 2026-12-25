import type { About } from "./types.ts";

const about: About = {
  title: "Sun and moon",
  group: "Weather",
  text: "The sun on its way through the day, and the moon through the night.",
  find: "sunrise sunset night day",
  needs: [],
  script: "sunMoon",
  look: null,
  empty: "No place chosen",
  error: "Can't reach the weather",
  html: `
<article
  class="card widget widget-m widget-sun-moon"
  data-surface="bar"
  data-rise="07:11"
  data-set="16:58"
  data-time-zone="Asia/Tehran"
>
  <div class="widget-body">
    <h3 class="widget-title">Tehran</h3>
    <p class="widget-value"></p>
    <p class="widget-note" data-for="day">Sunset</p>
    <p class="widget-note" data-for="night">Sunrise</p>
    <div class="widget-way" aria-hidden="true"><i></i></div>
    <ul class="widget-rows widget-from-l">
      <li><span>Sunrise</span><b>07:11</b></li>
      <li><span>Daylight</span><b>9 h 47 min</b></li>
      <li><span>Moon</span><b>Nearly full</b></li>
    </ul>
  </div>
</article>`,
  speaks: ["hours"],
  written: ["--ab-sun-at", "[data-night]"],
  names: {
    '.widget-note[data-for="day"]': "Words by day",
    '.widget-note[data-for="night"]': "Words by night",
    "li > span": "Name",
    "li > b": "Answer",
  },
  show: { ".widget-rows": "Facts in large" },
  options: [
    { label: "The sun rises", as: "time", attr: "data-rise" },
    { label: "The sun sets", as: "time", attr: "data-set" },
    { label: "City", as: "zone", attr: "data-time-zone" },
    {
      label: "Sky by day",
      as: "paint",
      set: "--ab-sun-day",
      help: "Keep it light: the words on it are dark.",
    },
    {
      label: "Sky by night",
      as: "paint",
      set: "--ab-sun-night",
      help: "Keep it dark: the words on it are light.",
    },
  ],
};
export default about;
