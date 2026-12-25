import { classesOf, colors, each } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A line between two things.",
  tile: {
    also: "separator line hr",
    html: `<div><p>Breakfast</p><hr class="divider" /><p>Dinner</p></div>`,
  },
  sheets: ["stack"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<p>Breakfast from seven to ten</p>
<hr class="[[divider]]" />
<p>Dinner from six to nine</p>`,
      live: `<div><p>Breakfast from seven to ten</p><hr class="divider" /><p>Dinner from six to nine</p></div>`,
    },
    {
      title: "Colors",
      wide: true,
      code: each(colors, (color) => `<hr class="divider [[divider-${color}]]" />`),
    },
    {
      title: "With a word",
      columns: true,
      code: `<div class="stack">
  <button class="btn">Continue with email</button>
  <div class="divider">[[or]]</div>
  <button class="btn">Continue with a passkey</button>
</div>`,
    },
    {
      title: "Between things in a row",
      code: `<div class="stack stack-horizontal">
  <span>Shiraz</span>
  <div class="divider" role="separator" [[aria-orientation="vertical"]]></div>
  <span>24 °C</span>
  <div class="divider" role="separator" [[aria-orientation="vertical"]]></div>
  <span>Clear sky</span>
</div>`,
    },
  ],
  classes: [["Color", classesOf("divider", colors)]],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-divider-color", "The color of the line"],
        ["--ab-divider-space", "The space on each side of it"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Use an hr where the topic changes. Screen readers say it.",
        'For a line that is only for the eye, use a div with aria-hidden="true".',
      ],
    },
    {
      title: "Right-to-left",
      text: "The line and its word look the same. There is nothing to set.",
    },
  ],
};
