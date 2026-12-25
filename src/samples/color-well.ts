import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A round button that shows a color and opens the color window of the device.",
  tile: {
    also: "color picker swatch",
    html: `<input class="color-well color-well-xl" type="color" value="#0a84ff" />`,
  },
  sheets: ["color-well"],
  samples: [
    {
      title: "Basic",
      code: `<input class="[[color-well]]" type="color" value="#0a84ff" aria-label="Highlight color" />`,
    },
    {
      title: "Colors",
      note: "On a radio button it is a swatch, and a class gives it its color.",
      code: `<fieldset class="[[color-well-group]]" aria-label="Label">
${each(
  colors,
  (color) =>
    `  <input class="color-well [[color-well-${color}]]" type="radio" name="label" value="${color}" aria-label="${label(color)}"${color === "primary" ? " checked" : ""} />`,
)}
</fieldset>`,
    },
    {
      title: "Sizes",
      code: each(
        sizes,
        (size) =>
          `<input class="color-well [[color-well-${size}]]" type="color" value="#0a84ff" aria-label="${sizeNames[size]}" />`,
      ),
    },
    {
      title: "Swatches to choose from",
      formerly: ["well-or-swatches"],
      note: "The colors of your app, and a well at the end for any other color.",
      code: `<fieldset class="color-well-group" id="tag">
  <legend>Tag color</legend>
  <input class="color-well" type="radio" name="tag" value="sky" aria-label="Sky" checked style="[[--ab-color-well-color]]: oklch(70% 0.14 235)" />
  <input class="color-well" type="radio" name="tag" value="mint" aria-label="Mint" style="[[--ab-color-well-color]]: oklch(80% 0.13 165)" />
  <input class="color-well" type="radio" name="tag" value="saffron" aria-label="Saffron" style="[[--ab-color-well-color]]: oklch(80% 0.16 75)" />
  <input class="color-well" type="radio" name="tag" value="rose" aria-label="Rose" style="[[--ab-color-well-color]]: oklch(65% 0.21 12)" />
  <input class="color-well" type="color" value="#bf5af2" aria-label="Another color" />
</fieldset>

<script type="module">
  // Another color takes the ring away from the swatches.
  tag.querySelector("[type=color]").oninput = () => {
    for (const swatch of tag.querySelectorAll("[type=radio]")) swatch.checked = false;
  };
</script>`,
    },
  ],
  classes: [
    ["Together", "color-well-group"],
    ["Color", classesOf("color-well", colors)],
    ["Size", classesOf("color-well", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-color-well-color", "The color of a swatch"],
        ["--ab-color-well-size", "The size, with its ring"],
        ["--ab-color-well-ring", "How wide the ring is"],
        ["--ab-color-well-gap", "The space between the ring and the color"],
        ["--ab-color-well-spectrum", "The rainbow around a well"],
        ["--ab-color-well-target", "The area that reacts to a finger"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name each swatch after its color, and the group with a legend.",
        "The chosen one has a ring, so nobody has to see its color to find it.",
        "The arrow keys move between the swatches.",
      ],
    },
    {
      title: "Right-to-left",
      text: "A row of swatches starts on the right. There is nothing to set.",
    },
  ],
};
