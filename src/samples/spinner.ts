import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const kinds = ["dots", "bars", "pulse", "orbit", "morph"] as const;

const spinner = (names: string, name: string) =>
  `<span class="spinner ${names}" role="img" aria-label="${name}"></span>`;

export const guide: ComponentGuide = {
  lead: "Says that something is busy, when nobody knows how long it takes.",
  tile: {
    also: "loading loader busy",
    html: `<span class="spinner spinner-primary spinner-xl"></span>`,
  },
  sheets: ["spinner-kinds", "stack"],
  samples: [
    {
      title: "Basic",
      code: `<span class="[[spinner]]" role="img" aria-label="Loading"></span>`,
    },
    {
      title: "Colors",
      note: "Without a color it takes the one of the text around it.",
      code: each(colors, (color) => spinner(`[[spinner-${color}]]`, label(color))),
    },
    {
      title: "Sizes",
      code: each(sizes, (size) => spinner(`[[spinner-${size}]]`, sizeNames[size])),
    },
    {
      title: "All six kinds",
      note: "The ring needs no class. All of them come in every color and size.",
      code: [
        `<span class="spinner spinner-xl" role="img" aria-label="Ring"></span>`,
        each(kinds, (kind) => spinner(`spinner-xl [[spinner-${kind}]]`, label(kind))),
      ].join("\n"),
    },
    {
      title: "In a button",
      note: "A busy button draws the ring by itself. For another kind, put it in.",
      code: `<button class="btn btn-primary" [[aria-busy="true"]]>Saving</button>
<button class="btn" aria-busy="true">
  <span class="spinner btn-spinner [[spinner-dots]]" aria-hidden="true"></span>Sending
</button>`,
    },
    {
      title: "With a message",
      code: `<div class="stack stack-horizontal" [[role="status"]]>
  <span class="spinner" aria-hidden="true"></span>
  <span>Looking for trains</span>
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("spinner", colors)],
    ["Kind", classesOf("spinner", kinds)],
    ["Size", classesOf("spinner", sizes)],
  ],
  rows: [
    {
      title: "Spinner, progress or skeleton?",
      points: [
        "A spinner for a short wait.",
        "A progress bar when you know how far it is.",
        "A skeleton when a whole part of the page loads.",
      ],
    },
    {
      title: "Customize",
      settings: [
        ["--ab-spinner-size", "The size"],
        ["--ab-spinner-color", "The color"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        'Next to words, hide it with aria-hidden="true". Alone, give it a name.',
        'Set aria-busy="true" on the part of the page that changes.',
        "With reduced motion nothing turns. It only breathes.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The dots hop from right to left. The others turn clockwise everywhere.",
    },
  ],
};
