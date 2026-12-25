import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const item = (
  title: string,
  text: string,
  extra = "",
) => `  <details class="accordion-item"${extra}>
    <summary>${title}</summary>
    <p>${text}</p>
  </details>`;

const questions = [
  ["When does it arrive?", "Two days after you order."],
  ["Can I send it back?", "Yes, for thirty days."],
  ["Do you ship abroad?", "To forty countries."],
] as const;

const list = (extra: (index: number) => string) =>
  `<div class="accordion">
${questions.map(([title, text], index) => item(title, text, extra(index))).join("\n")}
</div>`;

export const guide: ComponentGuide = {
  lead: "Sections that open and close, for text people read one part at a time.",
  tile: {
    also: "collapse faq disclosure details",
    size: "small",
  },
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<div class="[[accordion]]">
  <details class="[[accordion-item]]">
    <summary>When does it arrive?</summary>
    <p>Two days after you order.</p>
  </details>
  <details class="[[accordion-item]]">
    <summary>Can I send it back?</summary>
    <p>Yes, for thirty days.</p>
  </details>
</div>`,
    },
    {
      title: "Sizes",
      wide: true,
      code: each(
        sizes,
        (size) => `<div class="accordion [[accordion-${size}]]">
${item(sizeNames[size], "The text has the size of the title.")}
</div>`,
      ),
    },
    {
      title: "Only one open at a time",
      note: "Sections with the same name close each other.",
      wide: true,
      code: list((index) => ` [[name="questions"]]${index ? "" : " open"}`),
    },
    {
      title: "Open from the start",
      wide: true,
      code: list((index) => (index ? "" : " [[open]]")),
    },
    {
      title: "Disabled",
      wide: true,
      code: `<div class="accordion">
  <details class="accordion-item">
    <summary>Print</summary>
    <p>On paper or as a PDF.</p>
  </details>
  <details class="accordion-item">
    <summary [[aria-disabled="true"]]>Export</summary>
    <p>Part of the Pro plan.</p>
  </details>
</div>`,
    },
  ],
  classes: [
    ["Parts", "accordion-item"],
    ["Size", classesOf("accordion", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-accordion-padding-block", "The space above and below a title"],
        ["--ab-accordion-padding-inline", "The space at the sides"],
        ["--ab-accordion-font-size", "The size of the text"],
        ["--ab-accordion-radius", "The corners"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Enter and Space open and close a section. The browser tells screen readers which it is.",
        "A heading inside the summary keeps the look of the title: <summary><h3>…</h3></summary>.",
        "A section that is turned off stays reachable with Tab, so people can still find it.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The arrow moves to the left end. It points down and up, so it doesn’t mirror.",
    },
  ],
};
