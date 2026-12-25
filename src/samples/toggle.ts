import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Turns a setting on or off, and it takes effect at once.",
  tile: {
    also: "switch on off",
    html: `<input class="toggle toggle-success toggle-xl" type="checkbox" checked />`,
  },
  sheets: ["list"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<label class="field-inline">
  <input class="[[toggle]]" type="checkbox" role="switch" switch checked />
  <span class="field-label">Mail me</span>
</label>`,
    },
    {
      title: "Colors",
      code: each(
        colors,
        (color) =>
          `<input class="toggle [[toggle-${color}]]" type="checkbox" role="switch" switch checked aria-label="${label(color)}" />`,
      ),
    },
    {
      title: "Sizes",
      code: each(
        sizes,
        (size) =>
          `<input class="toggle [[toggle-${size}]]" type="checkbox" role="switch" switch checked aria-label="${sizeNames[size]}" />`,
      ),
    },
    {
      title: "With marks inside",
      formerly: ["marks-in-the-switch"],
      note: "A cross and a check, or two characters of your own.",
      wide: true,
      code: `<label class="field-inline">
  <input class="toggle [[toggle-icons]]" type="checkbox" role="switch" switch checked />
  <span class="field-label">Wi-Fi</span>
</label>
<label class="field-inline">
  <input class="toggle [[toggle-icons]]" type="checkbox" role="switch" switch checked style="[[--ab-toggle-icon-off]]: '☀'; [[--ab-toggle-icon-on]]: '☾'" />
  <span class="field-label">Dark mode</span>
</label>`,
    },
    {
      title: "In a settings row",
      note: "A press anywhere on the row turns it.",
      wide: true,
      code: `<ul class="list">
  <li>
    <label class="[[list-item]]">
      <span class="list-content"><span class="list-title">Wi-Fi</span></span>
      <span class="[[list-trailing]]"><input class="toggle toggle-success" type="checkbox" role="switch" switch checked /></span>
    </label>
  </li>
  <li>
    <label class="[[list-item]]">
      <span class="list-content"><span class="list-title">Bluetooth</span></span>
      <span class="[[list-trailing]]"><input class="toggle toggle-success" type="checkbox" role="switch" switch /></span>
    </label>
  </li>
</ul>`,
    },
    {
      title: "Disabled",
      wide: true,
      code: `<label class="field-inline">
  <input class="toggle" type="checkbox" role="switch" switch checked [[disabled]] />
  <span class="field-label">Backup</span>
</label>
<label class="field-inline">
  <input class="toggle" type="checkbox" role="switch" switch [[disabled]] />
  <span class="field-label">Roaming</span>
</label>`,
    },
  ],
  classes: [
    ["Color", classesOf("toggle", colors)],
    ["Size", classesOf("toggle", sizes)],
    ["Look", "toggle-icons"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-toggle-color", "The color when it is on"],
        ["--ab-toggle-content", "The knob when it is on"],
        ["--ab-toggle-knob", "The knob when it is off"],
        ["--ab-toggle-bg", "The track when it is off"],
        ["--ab-toggle-border", "The line around it when it is off"],
        ["--ab-toggle-size", "How tall it is"],
        ["--ab-toggle-radius", "The corners"],
        ["--ab-toggle-stretch", "How much the knob stretches under a finger: 1 turns it off"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "It is a real checkbox, so Space turns it and a form sends it.",
        "Name the setting, not the state: “Wi-Fi”, not “Turn Wi-Fi on”.",
        "Use a checkbox when the choice counts only after a form is sent.",
        "On an iPhone the word switch lets people feel a small tick.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The knob goes to the left when it is on, and dragging follows.",
    },
  ],
};
