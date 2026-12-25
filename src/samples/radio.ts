import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "One choice from a few that stand next to each other.",
  tile: {
    also: "option choice",
    html: `<input class="radio radio-primary radio-xl" type="radio" name="tile" checked />
<input class="radio radio-primary radio-xl" type="radio" name="tile" />`,
  },
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<label class="field-inline">
  <input class="[[radio]]" type="radio" name="size" value="small" checked />
  <span class="field-label">Small</span>
</label>
<label class="field-inline">
  <input class="[[radio]]" type="radio" name="size" value="large" />
  <span class="field-label">Large</span>
</label>`,
    },
    {
      title: "Colors",
      code: each(
        colors,
        (color) =>
          `<input class="radio [[radio-${color}]]" type="radio" name="${color}" checked aria-label="${label(color)}" />`,
      ),
    },
    {
      title: "Sizes",
      code: each(
        sizes,
        (size) =>
          `<input class="radio [[radio-${size}]]" type="radio" name="${size}" checked aria-label="${sizeNames[size]}" />`,
      ),
    },
    {
      title: "In a field",
      wide: true,
      code: `<fieldset class="[[field]]">
  <legend class="[[field-label]]">Pay</legend>
  <label class="field-inline">
    <input class="radio" type="radio" name="pay" value="month" checked />
    <span class="field-label">Every month</span>
  </label>
  <label class="field-inline">
    <input class="radio" type="radio" name="pay" value="year" />
    <span class="field-label">Once a year</span>
  </label>
</fieldset>`,
    },
    {
      title: "Disabled",
      wide: true,
      code: `<label class="field-inline">
  <input class="radio" type="radio" name="ship" checked />
  <span class="field-label">By post</span>
</label>
<label class="field-inline">
  <input class="radio" type="radio" name="ship" [[disabled]] />
  <span class="field-label">Pick it up</span>
</label>`,
    },
  ],
  classes: [
    ["Color", classesOf("radio", colors)],
    ["Size", classesOf("radio", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-radio-color", "The fill when chosen"],
        ["--ab-radio-content", "The dot"],
        ["--ab-radio-size", "The size of the circle"],
        ["--ab-radio-bg", "The fill when not chosen"],
        ["--ab-radio-border", "The line when not chosen"],
        ["--ab-radio-target", "The area that reacts to a press"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give the radio buttons of a group the same name. The arrow keys then move between them.",
        "Name the group with a fieldset and a legend.",
        "Choose one from the start when there is a sensible one.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The circle moves to the right of its text. There is nothing to set.",
    },
  ],
};
