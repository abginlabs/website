import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const figure = (name: string, value: string, note = "") => `  <div>
    <dt>${name}</dt>
    <dd>${value}</dd>${note && `\n    <dd>${note}</dd>`}
  </div>`;

export const guide: ComponentGuide = {
  lead: "A few numbers that matter, each with its name.",
  tile: {
    also: "number metric kpi",
    size: "small",
  },
  sheets: ["stat"],
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<dl class="[[stat]]">
  <div>
    <dt>Orders</dt>
    <dd>412</dd>
    <dd>This week</dd>
  </div>
</dl>`,
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) => `<dl class="stat [[stat-${size}]]">
${figure(sizeNames[size], "412")}
</dl>`,
      ),
    },
    {
      title: "Three in a row",
      note: "They go under each other when there is no room.",
      wide: true,
      code: `<dl class="stat">
${figure("Revenue", "$10,980", "Last week $9,870")}
${figure("Orders", "412", "Last week 398")}
${figure("Rating", "4.8<small> / 5</small>", "1,204 reviews")}
</dl>`,
    },
    {
      title: "Up or down",
      note: "Say it in a word too, not only with a color.",
      wide: true,
      code: `<dl class="stat">
${figure("Visitors", "8,204", '<span class="badge badge-soft badge-success">Up 11%</span>')}
${figure("Returns", "23", '<span class="badge badge-soft badge-error">Up 4%</span>')}
</dl>`,
    },
    {
      title: "Plain",
      note: "Without the box, for a card or the page itself.",
      wide: true,
      code: `<dl class="stat [[stat-plain]]">
${figure("Distance", "7.2<small> km</small>")}
${figure("Time", "41<small> min</small>")}
${figure("Heart rate", "128<small> bpm</small>")}
</dl>`,
    },
  ],
  classes: [
    ["Look", "stat-plain"],
    ["Size", classesOf("stat", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-stat-min", "The least width of a number before the next one goes under it"],
        ["--ab-stat-padding", "The space around each one"],
        ["--ab-stat-gap", "The space between the name, the number and the note"],
        ["--ab-stat-radius", "The corners of the box"],
        ["--ab-stat-bg", "Its fill"],
        ["--ab-stat-border", "The line around it"],
        ["--ab-stat-line", "The lines between the numbers"],
        ["--ab-stat-shadow", "A shadow. There is none at first"],
        ["--ab-stat-label-size", "The size of the names"],
        ["--ab-stat-value-size", "The size of the numbers"],
        ["--ab-stat-note-size", "The size of the notes"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Screen readers read the name first, then the number and the note.",
        "To name the whole group, put it in a section with aria-label.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first number stands on the right. There is nothing to set.",
    },
  ],
};
