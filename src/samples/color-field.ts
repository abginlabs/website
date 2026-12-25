import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const code = {
  primary: "oklch(52% 0.2 262)",
  secondary: "oklch(52% 0.2 300)",
  accent: "oklch(58% 0.12 190)",
  neutral: "oklch(30% 0.02 260)",
  info: "oklch(60% 0.14 235)",
  success: "oklch(58% 0.15 150)",
  warning: "oklch(75% 0.15 75)",
  error: "oklch(55% 0.21 25)",
};

const field = (extra: string, name: string, value: string) => `<div class="color-field${extra}">
  <input class="color-field-swatch" type="color" aria-label="Pick a color" />
  <input class="color-field-code" value="${value}" aria-label="${name}" spellcheck="false" autocomplete="off" />
</div>`;

export const guide: ComponentGuide = {
  lead: "Picks an exact color: from the color window of the device, or as a code.",
  tile: {
    also: "hex color picker code",
    plain: true,
    size: "tiny",
    html: `<div class="color-field">
  <input class="color-field-swatch" type="color" />
  <input class="color-field-code" value="oklch(62% 0.2 255)" />
</div>`,
  },
  sheets: ["color-field", "color-well"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      note: "Paste a code in oklch, hex or rgb. The field writes every color in oklch.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="brand">Brand color</label>
  <div class="[[color-field]]">
    <input class="[[color-field-swatch]]" type="color" aria-label="Pick a color" />
    <input class="[[color-field-code]]" id="brand" value="oklch(62% 0.2 255)" spellcheck="false" autocomplete="off" />
  </div>
</div>`,
    },
    {
      title: "Colors",
      note: "The color of the line around it, for a field that needs one.",
      columns: true,
      code: each(colors, (color) => field(` [[color-field-${color}]]`, label(color), code[color])),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(sizes, (size) =>
        field(` [[color-field-${size}]]`, sizeNames[size], "oklch(62% 0.2 255)"),
      ),
    },
    {
      title: "With ready colors",
      note: "The script keeps the row and the field together.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="tag">Tag</label>
  <div class="color-field">
    <input class="color-field-swatch" type="color" aria-label="Pick a color" />
    <input class="color-field-code" id="tag" value="oklch(75% 0.2 147)" spellcheck="false" autocomplete="off" />
  </div>
  <fieldset class="[[color-well-group]]" aria-label="Ready colors">
    <input class="color-well color-well-sm" type="radio" value="oklch(62% 0.2 255)" aria-label="Blue" />
    <input class="color-well color-well-sm" type="radio" value="oklch(75% 0.2 147)" aria-label="Green" checked />
    <input class="color-well color-well-sm" type="radio" value="oklch(78% 0.17 67)" aria-label="Orange" />
    <input class="color-well color-well-sm" type="radio" value="oklch(65% 0.22 10)" aria-label="Rose" />
  </fieldset>
</div>`,
    },
    {
      title: "With an error",
      note: "A code that is no color becomes an error when people leave the field.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="wrong">Highlight</label>
  <div class="color-field">
    <input class="color-field-swatch" type="color" aria-label="Pick a color" />
    <input class="color-field-code" id="wrong" value="light blue" [[aria-invalid="true"]] aria-describedby="wrong-error" spellcheck="false" autocomplete="off" />
  </div>
  <p class="field-error" id="wrong-error">Write a code, such as #0A84FF.</p>
</div>`,
    },
    {
      title: "Disabled",
      columns: true,
      code: `<div class="color-field">
  <input class="color-field-swatch" type="color" aria-label="Pick a color" [[disabled]] />
  <input class="color-field-code" value="oklch(62% 0.2 255)" aria-label="Color" [[disabled]] />
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("color-field", colors)],
    ["Size", classesOf("color-field", sizes)],
  ],
  rows: [
    {
      title: "In a form",
      text: "Give the swatch a name, and the form gets its color as #rrggbb. That is the only way a browser sends a color.",
      code: `<input class="color-field-swatch" type="color" [[name="brand"]] aria-label="Pick a color" />`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-color-field-color", "The color of the line and the light"],
        ["--ab-color-field-bg", "The fill"],
        ["--ab-color-field-border", "The line around it"],
        ["--ab-color-field-height", "How tall it is"],
        ["--ab-color-field-font-size", "The size of the code"],
        ["--ab-color-field-radius", "The corners"],
        ["--ab-color-field-code-width", "The room for the code"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name both parts: the swatch with aria-label, the code with a label.",
        "Say in words what a right code looks like.",
        "Without the script both parts still work, but they don't follow each other.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The swatch stands on the right. The code is always written from left to right.",
    },
  ],
};
