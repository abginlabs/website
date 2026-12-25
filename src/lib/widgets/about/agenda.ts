import type { About } from "./types.ts";

const about: About = {
  title: "Agenda",
  group: "Work",
  text: "Today, and what comes next. Each event can have its own color.",
  find: "calendar events today meeting",
  needs: [],
  look: ["sweep", "oklch(48% 0.19 295)", 45],
  empty: "Nothing today",
  error: "Can't reach the calendar",
  html: `
<article class="card widget widget-m widget-agenda" data-surface="bar">
  <div class="widget-body">
    <h3 class="widget-title">Thursday</h3>
    <p class="widget-value">24</p>
    <p class="widget-note widget-from-m">6 events</p>
    <ol class="widget-detail widget-rows">
      <li aria-current="time"><b>Design review</b><time>10:00 to 11:00</time></li>
      <li style="--ab-agenda-color: var(--ab-color-success)"><b>Lunch with Sara</b><time>12:30 to 13:30</time></li>
      <li style="--ab-agenda-color: var(--ab-color-warning)"><b>Release 0.5</b><time>15:00 to 15:30</time></li>
      <li><b>Call with Berlin</b><time>16:00 to 16:45</time></li>
      <li style="--ab-agenda-color: var(--ab-color-success)"><b>Gym</b><time>18:30 to 19:30</time></li>
      <li style="--ab-agenda-color: var(--ab-color-success)"><b>Dinner</b><time>20:00 to 21:30</time></li>
    </ol>
  </div>
</article>`,
  names: { "li > b": "Event", ".widget-value": "Day" },
  rows: [
    { label: "On now", as: "switch", attr: "aria-current", value: "time", one: true },
    { label: "Color of its line", as: "color", set: "--ab-agenda-color" },
  ],
};
export default about;
