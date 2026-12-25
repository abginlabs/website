import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Shows how far a task has come, or that it is still going on.",
  tile: {
    also: "bar loading upload",
    html: `<progress class="progress progress-primary" value="60" max="100"></progress>`,
  },
  sheets: ["stack"],
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<progress class="[[progress]]" value="40" max="100" aria-label="Upload"></progress>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) =>
          `<progress class="progress [[progress-${color}]]" value="60" max="100" aria-label="${label(color)}"></progress>`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) =>
          `<progress class="progress [[progress-${size}]]" value="60" max="100" aria-label="${sizeNames[size]}"></progress>`,
      ),
    },
    {
      title: "Unknown time",
      note: "Leave the value out.",
      columns: true,
      code: `<progress class="progress" aria-label="Loading"></progress>`,
    },
    {
      title: "With a number",
      columns: true,
      code: `<div class="stack stack-sm">
  <div class="stack stack-horizontal">
    [[<label for="photos">Uploading 5 photos</label>]]
    <span class="stack-spacer"></span>
    [[<span>40%</span>]]
  </div>
  <progress class="progress" id="photos" value="40" max="100"></progress>
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("progress", colors)],
    ["Size", classesOf("progress", sizes)],
  ],
  rows: [
    {
      title: "Move it",
      text: "Set the value. The bar slides there by itself.",
      code: `photos.value = 60;`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-progress-color", "The color"],
        ["--ab-progress-fill", "The filled part"],
        ["--ab-progress-text", "The thin edge around the filled part"],
        ["--ab-progress-track", "The empty part"],
        ["--ab-progress-size", "How thick the bar is"],
        ["--ab-progress-radius", "The corners"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give it a label, or a name with aria-label.",
        'While a part of the page loads, set aria-busy="true" on that part.',
        "With reduced motion a bar without a value stays in place and only breathes.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The bar fills from the right.",
    },
  ],
};
