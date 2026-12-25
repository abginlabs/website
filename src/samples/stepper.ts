import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const stepper = (
  extra: string,
  name: string,
  input: string,
  after = "",
) => `<div class="stepper${extra}">
  <button type="button" class="stepper-button" tabindex="-1" aria-label="Less">−</button>
  <input class="stepper-input" type="number" ${input} aria-label="${name}" />${after}
  <button type="button" class="stepper-button" tabindex="-1" aria-label="More">+</button>
</div>`;

export const guide: ComponentGuide = {
  lead: "Changes a small number one step at a time.",
  tile: {
    also: "number quantity plus minus",
  },
  sheets: ["stepper"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      note: "Hold a button, and the number runs.",
      code: `<div class="[[stepper]]">
  <button type="button" class="[[stepper-button]]" tabindex="-1" aria-label="Fewer tickets">−</button>
  <input class="[[stepper-input]]" type="number" value="2" min="1" max="10" aria-label="Tickets" />
  <button type="button" class="[[stepper-button]]" tabindex="-1" aria-label="More tickets">+</button>
</div>`,
    },
    {
      title: "Colors",
      code: each(colors, (color) => stepper(` [[stepper-${color}]]`, label(color), `value="2"`)),
    },
    {
      title: "Sizes",
      code: each(sizes, (size) => stepper(` [[stepper-${size}]]`, sizeNames[size], `value="2"`)),
    },
    {
      title: "With a unit",
      code: stepper(
        "",
        "Weight in kilograms",
        `value="1.5" min="0.5" step="0.5"`,
        `\n  <span class="[[stepper-unit]]">kg</span>`,
      ),
    },
    {
      title: "Smallest and largest number",
      note: "At the end a button fades and stops.",
      code: stepper("", "Guests", `value="4" [[min="1" max="4"]]`),
    },
    {
      title: "Set the value from somewhere else",
      formerly: ["the-value-somewhere-else"],
      code: `<input class="input" id="size" type="number" value="17" min="12" max="28" aria-label="Text size" style="inline-size: 5rem" />
<div class="stepper" role="group" aria-label="Text size">
  <button type="button" class="stepper-button" [[aria-controls="size"]] aria-label="Smaller">−</button>
  <button type="button" class="stepper-button" [[aria-controls="size"]] aria-label="Larger">+</button>
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("stepper", colors)],
    ["Size", classesOf("stepper", sizes)],
    ["Inside", "stepper-unit"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-stepper-color", "The color of the two signs"],
        ["--ab-stepper-bg", "The fill"],
        ["--ab-stepper-border", "The line around it"],
        ["--ab-stepper-height", "How tall it is"],
        ["--ab-stepper-font-size", "The size of the number"],
        ["--ab-stepper-radius", "The corners"],
        ["--ab-stepper-button-width", "How wide a button is"],
        ["--ab-stepper-input-width", "The room for the number: 5ch for five digits"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the input, and say on each button what it does: “Fewer tickets”.",
        'Keep tabindex="-1" on the buttons when the input is inside. The arrow keys change the number there.',
        "A screen reader says the new number after each press.",
        "On a touch screen each button is at least 44 pixels wide and tall.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The minus moves to the right and the plus to the left.",
    },
  ],
};
