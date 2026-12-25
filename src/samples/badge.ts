import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const badge = (names: string, text: string) => `<span class="badge ${names}">${text}</span>`;

export const guide: ComponentGuide = {
  lead: "A word or a number beside the thing it is about.",
  tile: {
    also: "tag label count",
    html: `<span class="badge badge-primary">New</span>
<span class="badge badge-accent">Sale</span>`,
  },
  samples: [
    { title: "Basic", code: `<span class="[[badge]]">New</span>` },
    { title: "Colors", code: each(colors, (color) => badge(`[[badge-${color}]]`, label(color))) },
    { title: "Sizes", code: each(sizes, (size) => badge(`[[badge-${size}]]`, sizeNames[size])) },
    {
      title: "Soft and outline",
      code: [
        badge("badge-success [[badge-soft]]", "Paid"),
        badge("badge-warning [[badge-soft]]", "Waiting"),
        badge("badge-success [[badge-outline]]", "Paid"),
        badge("badge-warning [[badge-outline]]", "Waiting"),
      ].join("\n"),
    },
    {
      title: "A count on a button",
      code: `<button class="btn">
  Inbox <span class="badge badge-error badge-sm">7<span class="visually-hidden"> unread</span></span>
</button>`,
    },
  ],
  classes: [
    ["Color", classesOf("badge", colors)],
    ["Look", "badge-soft badge-outline"],
    ["Size", classesOf("badge", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-badge-color", "A color of your own"],
        ["--ab-badge-content", "The text on that color"],
        ["--ab-badge-text", "The text of a soft or outline badge"],
        ["--ab-badge-bg", "The fill"],
        ["--ab-badge-fg", "The color of the text"],
        ["--ab-badge-border", "The line around it"],
        ["--ab-badge-height", "How tall it is"],
        ["--ab-badge-padding", "The space at each end"],
        ["--ab-badge-font-size", "The size of the text"],
        ["--ab-badge-radius", "The corners"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Say it in the word. The color only helps.",
        "A number alone may need a hidden word, such as “unread”.",
        "A badge is not for pressing. Use a small button or a chip.",
      ],
    },
    { title: "Right-to-left", text: "It looks the same. There is nothing to set." },
  ],
};
