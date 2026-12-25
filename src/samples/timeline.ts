import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const event = (time: string, name: string, more = "", extra = "") => `  <li${extra}>${more}
    <time>${time}</time>
    <strong>${name}</strong>
  </li>`;

export const guide: ComponentGuide = {
  lead: "What happened, and when, one thing under the other.",
  tile: {
    also: "history steps events",
    size: "small",
    html: `<ol class="timeline">
  <li><strong>Ordered</strong></li>
  <li><strong>On its way</strong></li>
  <li><strong>Delivered</strong></li>
</ol>`,
  },
  sheets: ["timeline"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<ol class="[[timeline]]">
  <li>
    <time datetime="2026-07-02">July 2</time>
    <strong>Ordered</strong>
    <p>Two chairs and a lamp.</p>
  </li>
  <li>
    <time datetime="2026-07-03">July 3</time>
    <strong>On its way</strong>
  </li>
  <li>
    <time datetime="2026-07-05">July 5</time>
    <strong>Delivered</strong>
  </li>
</ol>`,
    },
    {
      title: "Colors",
      note: "On one event, or on the list for all of them.",
      wide: true,
      code: `<ol class="timeline">
${each(colors, (color) => `  <li class="[[timeline-${color}]]"><strong>${label(color)}</strong></li>`)}
</ol>`,
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) => `<ol class="timeline [[timeline-${size}]]">
${event("July 2", sizeNames[size])}
${event("July 3", "On its way")}
</ol>`,
      ),
    },
    {
      title: "With icons",
      wide: true,
      code: `<ol class="timeline">
  <li class="timeline-success">
    <span class="[[timeline-icon]]" aria-hidden="true">{{check}}</span>
    <time>9:12</time>
    <strong>Tests passed</strong>
  </li>
  <li class="timeline-info">
    <span class="[[timeline-icon]]" aria-hidden="true">{{rocket}}</span>
    <time>9:20</time>
    <strong>Published</strong>
  </li>
</ol>`,
    },
    {
      title: "Now and later",
      note: "What comes after now is hollow.",
      wide: true,
      code: `<ol class="timeline timeline-primary">
${event("July 2", "Shared with the team")}
${event("Today", "In review", "", ' [[aria-current="time"]]')}
${event("July 8", "Planned to go online")}
</ol>`,
    },
    {
      title: "More inside an event",
      note: "Anything lines up with the text.",
      wide: true,
      code: `<ol class="timeline">
  <li>
    <time>Monday</time>
    <strong>At the lake</strong>
    <p>We stayed until the stars came out.</p>
    <img src="/lake.jpg" alt="A lake under the stars" width="280" />
  </li>
  <li>
    <time>Tuesday</time>
    <strong>The way home</strong>
    <p><button class="btn btn-sm">Show the route</button></p>
  </li>
</ol>`,
    },
  ],
  classes: [
    ["Parts", "timeline-icon"],
    ["Color", classesOf("timeline", colors)],
    ["Size", classesOf("timeline", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-timeline-color", "The color of the dots"],
        ["--ab-timeline-track", "The color of the line"],
        ["--ab-timeline-line", "How thick the line is"],
        ["--ab-timeline-dot", "The size of a dot"],
        ["--ab-timeline-icon", "The size of an icon’s circle"],
        ["--ab-timeline-gap", "The space between events"],
        ["--ab-timeline-font-size", "The size of the text"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give each time a datetime, so software reads it as a date.",
        "Say in words what is planned. A hollow dot alone doesn’t say it.",
        "Say in the name what a color means, such as “Failed”.",
      ],
    },
    { title: "Right-to-left", text: "The dots stand on the right. There is nothing to set." },
  ],
};
