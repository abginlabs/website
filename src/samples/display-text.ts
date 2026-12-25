import { classesOf, colors, each, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const clock = (names: string) => `<time class="display-text ${names}" datetime="09:41">9:41</time>`;

export const guide: ComponentGuide = {
  lead: "One very big thing on a screen. In Glass its letters are made of glass.",
  tile: {
    also: "big glass letters headline",
    size: "small",
  },
  sheets: ["display-text"],
  samples: [
    { title: "Basic", code: `<p class="[[display-text]]">Salam</p>` },
    {
      title: "Colors",
      note: "Neutral and warning are too pale to read on a light page. Use them on a dark one.",
      plain: true,
      code: each(colors, (color) => clock(`display-text-sm [[display-text-${color}]]`)),
    },
    { title: "Sizes", code: each(sizes, (size) => clock(`[[display-text-${size}]]`)) },
    {
      title: "A clock",
      note: "Change the text as the time goes on, and the glass follows.",
      code: `<div>
  <p>Sunday 21 March</p>
  <time class="display-text [[display-text-lg]]" datetime="09:41">9:41</time>
</div>`,
    },
    {
      title: "Letters that bend the photo behind them",
      note: "In Glass, with the glass engine and a photo marked as the backdrop.",
      wide: true,
      code: `<div class="background">
  <img class="background-media" src="/field.jpg" alt="" [[data-backdrop-source]] />
  <div class="background-content" style="padding: var(--ab-gap-section)">
    <p class="display-text display-text-lg">Bahar</p>
  </div>
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("display-text", colors)],
    ["Size", classesOf("display-text", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-display-text-size", "The size"],
        ["--ab-display-text-weight", "The weight. Heavy letters show more glass"],
        ["--ab-display-text-tracking", "The space between letters"],
        ["--ab-display-text-color", "A color of your own"],
        ["--ab-display-text-blur", "How soft the picture behind the letters gets"],
        ["--ab-display-text-rim", "The light along the edges"],
        ["--ab-display-text-rim-width", "How wide that light is"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "It stays real text. People can select it, and screen readers read it.",
        "Glass letters are harder to read than solid ones, so write what matters a second time.",
        "With less transparency or more contrast, the letters turn solid.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The text follows its language. The light always comes from above.",
    },
  ],
};
