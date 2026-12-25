import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "One choice from a list that opens, drawn by the device itself.",
  tile: {
    also: "dropdown options",
    html: `<select class="select"><option>Shiraz</option></select>`,
  },
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<select class="[[select]]" aria-label="City">
  <option>Isfahan</option>
  <option>Shiraz</option>
  <option>Tabriz</option>
</select>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) => `<select class="select [[select-${color}]]" aria-label="${label(color)}">
  <option>${label(color)}</option>
</select>`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) => `<select class="select [[select-${size}]]" aria-label="${sizeNames[size]}">
  <option>${sizeNames[size]}</option>
</select>`,
      ),
    },
    {
      title: "In groups",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="place">Where to?</label>
  <select class="select" id="place">
    <option value="">Choose a place</option>
    [[<optgroup label="By the sea">]]
      <option>Hormuz</option>
      <option>Ramsar</option>
    </optgroup>
    [[<optgroup label="In the mountains">]]
      <option>Masuleh</option>
      <option>Palangan</option>
    </optgroup>
  </select>
</div>`,
    },
    {
      title: "Disabled",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="region">Region</label>
  <select class="select" id="region" [[disabled]]>
    <option>Choose a country first</option>
  </select>
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("select", colors)],
    ["Size", classesOf("select", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      text: "It takes the looks of a field, such as field-outline.",
      settings: [
        ["--ab-select-color", "A color for the line"],
        ["--ab-select-bg", "The fill"],
        ["--ab-select-fg", "The text"],
        ["--ab-select-border", "The line around it"],
        ["--ab-select-height", "How tall it is"],
        ["--ab-select-padding", "The space at each end"],
        ["--ab-select-font-size", "The size of the text"],
        ["--ab-select-radius", "The corners"],
        ["--ab-select-shadow", "Its depth"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give it a label people can see.",
        "The list that opens is the one of the device, so it works with every keyboard and screen reader.",
        "For a long list people want to search, use a combobox around the same select.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The arrow moves to the left and the text starts on the right.",
    },
  ],
};
