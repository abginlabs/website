import type { About } from "./types.ts";

const about: About = {
  title: "World clocks",
  group: "Time",
  text: "The time in several cities, light by day and dark by night.",
  find: "cities zones offices",
  needs: [],
  script: "worldClocks",
  look: null,
  empty: "No cities yet",
  error: "Can't show the times",
  html: `
<article class="card widget widget-m widget-world-clocks" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">World clocks</h3>
    <ul class="widget-rows">
      <li data-time-zone="Europe/Berlin"><b>Berlin</b><span></span><time></time></li>
      <li data-time-zone="Asia/Tokyo"><b>Tokyo</b><span></span><time></time></li>
      <li data-time-zone="America/New_York"><b>New York</b><span></span><time></time></li>
      <li data-time-zone="Australia/Sydney"><b>Sydney</b><span></span><time></time></li>
      <li data-time-zone="America/Los_Angeles"><b>Los Angeles</b><span></span><time></time></li>
    </ul>
  </div>
</article>`,
  speaks: ["hours"],
  written: ["li > span", "li > time", "[data-night]"],
  names: { "li > b": "Name" },
  rows: [
    { label: "City", as: "zone", attr: "data-time-zone" },
    { label: "Its sky by day", as: "paint", set: "--ab-world-day" },
    { label: "Its sky by night", as: "paint", set: "--ab-world-night" },
  ],
  options: [
    {
      label: "Sky by day",
      as: "paint",
      set: "--ab-world-day",
      help: "Keep it light: the words on it are dark.",
    },
    {
      label: "Sky by night",
      as: "paint",
      set: "--ab-world-night",
      help: "Keep it dark: the words on it are light.",
    },
  ],
};
export default about;
