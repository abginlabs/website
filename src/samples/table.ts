import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const rows = `    <tr><th scope="row">Shiraz</th><td>24 °C</td><td>Clear</td></tr>
    <tr><th scope="row">Tabriz</th><td>11 °C</td><td>Rain</td></tr>
    <tr><th scope="row">Rasht</th><td>16 °C</td><td>Fog</td></tr>`;

const head = `  <thead>
    <tr><th scope="col">City</th><th scope="col">Now</th><th scope="col">Sky</th></tr>
  </thead>`;

/** The weather for some hours, from six in the morning. */
const weather = (hours: number, more = "") => {
  const degrees = [12, 13, 15, 17, 19, 21, 23, 24, 25, 24, 23, 21, 20, 18, 17, 16].slice(0, hours);
  const cells = (city: string, less: number) =>
    `<tr><th scope="row">${city}</th>${degrees.map((degree) => `<td>${degree - less}°</td>`).join("")}${more}</tr>`;
  return `<div class="[[table-scroll]]" role="region" aria-label="The weather, hour by hour" tabindex="0">
  <table class="table">
    <thead>
      <tr><th scope="col">City</th>${degrees.map((_, hour) => `<th scope="col">${hour + 6}:00</th>`).join("")}${more}</tr>
    </thead>
    <tbody>
      ${cells("Shiraz", 0)}
      ${cells("Tabriz", 9)}
    </tbody>
  </table>
</div>`;
};

export const guide: ComponentGuide = {
  lead: "Rows and columns to compare. To sort, search or choose rows, take a data table.",
  tile: {
    also: "rows columns",
    size: "tiny",
  },
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<table class="[[table]]">
  <caption>The weather today</caption>
${head}
  <tbody>
${rows}
  </tbody>
</table>`,
    },
    {
      title: "Sizes",
      wide: true,
      code: each(
        sizes,
        (size) => `<table class="table [[table-${size}]]">
  <tbody>
    <tr><th scope="row">${sizeNames[size]}</th><td>24 °C</td><td>Clear</td></tr>
  </tbody>
</table>`,
      ),
    },
    {
      title: "Striped",
      wide: true,
      code: `<table class="table [[table-zebra]]">
${head}
  <tbody>
${rows}
  </tbody>
</table>`,
    },
    {
      title: "Wide, with its own scrolling",
      note: "The box scrolls sideways, not the page.",
      wide: true,
      code: weather(3, "<!-- More hours -->"),
      live: weather(16),
    },
    {
      title: "A chosen row",
      wide: true,
      code: `<table class="table">
${head}
  <tbody>
    <tr><th scope="row">Shiraz</th><td>24 °C</td><td>Clear</td></tr>
    <tr [[aria-selected="true"]]><th scope="row">Tabriz</th><td>11 °C</td><td>Rain</td></tr>
  </tbody>
</table>`,
    },
  ],
  classes: [
    ["Look", "table-zebra"],
    ["Around it", "table-scroll"],
    ["Size", classesOf("table", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-table-padding-block", "The space above and below the text"],
        ["--ab-table-padding-inline", "The space at its sides"],
        ["--ab-table-font-size", "The size of the text"],
        ["--ab-table-border", "The lines between rows"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Use th with scope for the titles of rows and columns, and a caption for the name.",
        'The box that scrolls needs a name and tabindex="0", so the keyboard can scroll it.',
      ],
    },
    {
      title: "Right-to-left",
      text: "The first column stands on the right. There is nothing to set.",
    },
  ],
};
