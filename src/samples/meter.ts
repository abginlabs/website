import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const storage = (id: string, value: string, text: string) => `<div class="stack stack-sm">
  <label for="${id}">${text}</label>
  <meter class="meter" id="${id}" value="${value}" max="10" [[low="6" high="9" optimum="2"]]></meter>
</div>`;

export const guide: ComponentGuide = {
  lead: "Shows how much of something there is, such as the space left on a phone.",
  tile: {
    also: "gauge level ring",
    html: `<meter class="meter meter-circle meter-xl" value="0.72"></meter>`,
  },
  sheets: ["meter", "stack"],
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<div class="stack stack-sm">
  <label for="battery">Battery, 72%</label>
  <meter class="[[meter]]" id="battery" value="72" max="100"></meter>
</div>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) =>
          `<meter class="meter [[meter-${color}]]" value="0.7" aria-label="${label(color)}"></meter>`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) =>
          `<meter class="meter [[meter-${size}]]" value="0.7" aria-label="${sizeNames[size]}"></meter>`,
      ),
    },
    {
      title: "Good, fair and poor",
      note: "Say where low and high begin, and what is best. The browser picks the color. Stripes say it without color.",
      columns: true,
      code: [
        storage("photos", "4", "4 GB of 10 GB used"),
        storage("videos", "7.8", "7.8 GB of 10 GB used"),
        storage("backup", "9.5", "9.5 GB of 10 GB used"),
      ].join("\n"),
    },
    {
      title: "As a ring",
      note: "With a progress element that has no value, a part of the ring goes round.",
      code: `<meter class="meter [[meter-circle]]" value="0.72" aria-label="Steps, 72%"></meter>
<meter class="meter [[meter-circle]] meter-success" value="0.4" aria-label="Training, 40%"></meter>
<meter class="meter [[meter-circle]] meter-warning meter-xl" value="0.9" aria-label="Storage, 90%"></meter>
<progress class="meter [[meter-circle]]" aria-label="Loading"></progress>`,
    },
  ],
  classes: [
    ["Color", classesOf("meter", colors)],
    ["Shape", "meter-circle"],
    ["Size", classesOf("meter", sizes)],
  ],
  rows: [
    {
      title: "Meter or progress?",
      text: "A meter shows how full something is. A progress bar shows how far a task has come.",
    },
    {
      title: "The ring in Firefox and Safari",
      text: "They don’t tell the stylesheet the value yet. This script passes it on. Without it the ring stays empty there.",
      code: `import { meter } from "@abgin/ui/meter";

for (const ring of document.querySelectorAll(".meter-circle")) meter.mount(ring);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-meter-color", "A good value, and the ring"],
        ["--ab-meter-fair", "A fair value"],
        ["--ab-meter-poor", "A poor value"],
        ["--ab-meter-track", "The empty part"],
        ["--ab-meter-size", "How thick the bar is"],
        ["--ab-meter-radius", "The corners of the bar"],
        ["--ab-meter-ring", "How big the ring is"],
        ["--ab-meter-thickness", "How thick the band of the ring is"],
        ["--ab-meter-value", "How full the ring is, from 0 to 1"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give it a label, and write the value with its unit next to it.",
        "A ring keeps its color. When it runs full, change its color class and say it in words too.",
      ],
    },
    {
      title: "Right-to-left",
      text: "A bar fills from the right. A ring goes clockwise everywhere.",
    },
  ],
};
