import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const alert = (names: string, text: string) =>
  `<div class="alert ${names}" role="status"><span>${text}</span></div>`;

export const guide: ComponentGuide = {
  lead: "Tells people how something went, next to the place where it happened.",
  tile: {
    also: "message notice banner",
    size: "small",
    html: `<div class="alert alert-success alert-soft">{{check.icon}}<span>It is paid.</span></div>`,
  },
  sheets: ["icon"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<div class="[[alert]]" role="status">
  {{bell.icon}}
  <span>Your trip starts tomorrow.</span>
</div>`,
    },
    {
      title: "Colors",
      wide: true,
      code: each(colors, (color) => alert(`[[alert-${color}]]`, label(color))),
    },
    {
      title: "Sizes",
      wide: true,
      code: each(sizes, (size) => alert(`[[alert-${size}]]`, sizeNames[size])),
    },
    {
      title: "Soft and outline",
      wide: true,
      code: [
        alert("[[alert-soft]] alert-success", "Your changes are saved."),
        alert("[[alert-outline]] alert-success", "Your changes are saved."),
        alert("[[alert-soft]] alert-error", "The payment didn’t go through."),
        alert("[[alert-outline]] alert-error", "The payment didn’t go through."),
      ].join("\n"),
    },
    {
      title: "With a button",
      note: "On a narrow screen the button moves under the text.",
      wide: true,
      code: `<div class="alert alert-soft alert-success" role="status">
  {{check.icon}}
  <span>Your message is in the trash.</span>
  [[<button class="btn btn-sm">Undo</button>]]
</div>`,
    },
    {
      title: "With a title",
      wide: true,
      code: `<div class="alert alert-soft alert-warning" role="status">
  {{clock.icon}}
  [[<div>
    <strong>Two seats left</strong>
    <p>We hold yours for ten minutes.</p>
  </div>]]
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("alert", colors)],
    ["Look", "alert-soft alert-outline"],
    ["Size", classesOf("alert", sizes)],
  ],
  rows: [
    {
      title: "Alert or toast?",
      text: "An alert is a part of the page and stays there. A toast floats above the page and goes away by itself.",
    },
    {
      title: "Customize",
      settings: [
        ["--ab-alert-color", "The color"],
        ["--ab-alert-content", "The text on that color"],
        ["--ab-alert-text", "The text and the line of the soft and the outline alert"],
        ["--ab-alert-bg", "The fill"],
        ["--ab-alert-fg", "The text"],
        ["--ab-alert-border", "The line around it"],
        ["--ab-alert-font-size", "The size of the text"],
        ["--ab-alert-padding-block", "The space above and below the text"],
        ["--ab-alert-padding-inline", "The space on both sides"],
        ["--ab-alert-radius", "The corners"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        'With role="status" a screen reader reads it when it has finished its sentence. Take role="alert" only for what can’t wait.',
        "Say in words what happened. A color alone is not enough.",
        "An alert that is there from the start needs no role.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The icon stands on the right and the button on the left. There is nothing to set.",
    },
  ],
};
