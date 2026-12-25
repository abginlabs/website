import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "One line of text: a name, an email address, a number, a password.",
  tile: {
    also: "text field textbox",
  },
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<input class="[[input]]" placeholder="Your name" aria-label="Your name" />`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) =>
          `<input class="input [[input-${color}]]" placeholder="${label(color)}" aria-label="${label(color)}" />`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) =>
          `<input class="input [[input-${size}]]" placeholder="${sizeNames[size]}" aria-label="${sizeNames[size]}" />`,
      ),
    },
    {
      title: "Email, number and password",
      note: "The type brings the right keyboard on a phone.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="email">Email</label>
  <input class="input" id="email" [[type="email"]] autocomplete="email" placeholder="you@example.com" />
</div>
<div class="field">
  <label class="field-label" for="guests">Guests</label>
  <input class="input" id="guests" [[type="number"]] min="1" max="20" value="4" />
</div>
<div class="field">
  <label class="field-label" for="password">Password</label>
  <input class="input" id="password" [[type="password"]] autocomplete="current-password" value="blue-tulip" />
</div>`,
    },
    {
      title: "With an error",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="mail">Email</label>
  <input class="input" id="mail" type="email" value="leila@" [[aria-invalid="true"]] aria-describedby="mail-error" />
  <p class="[[field-error]]" id="mail-error">Write the part after the @ too.</p>
</div>`,
    },
    {
      title: "Disabled and read-only",
      note: "Text that is read-only can still be selected and copied.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="plan">Plan</label>
  <input class="input" id="plan" value="Free" [[disabled]] />
</div>
<div class="field">
  <label class="field-label" for="order">Order</label>
  <input class="input" id="order" value="AB-1042" [[readonly]] />
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("input", colors)],
    ["Size", classesOf("input", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-input-color", "A color for the line"],
        ["--ab-input-bg", "The fill"],
        ["--ab-input-fg", "The text"],
        ["--ab-input-border", "The line around it"],
        ["--ab-input-height", "How tall it is"],
        ["--ab-input-padding", "The space at each end"],
        ["--ab-input-font-size", "The size of the text"],
        ["--ab-input-radius", "The corners"],
        ["--ab-input-shadow", "Its depth"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give every input a label people can see. Use aria-label only where the place says it already, such as a search.",
        "A placeholder is an example. It goes away while people type, so it can’t be the label.",
        "Connect a hint or an error with aria-describedby, so a screen reader reads it too.",
        "On a touch screen the text is at least 16 pixels, so the phone doesn’t zoom in.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The text starts on the right. An email address or a link always reads from the left, so give such an input its own direction.",
      code: `<input class="input" type="email" [[dir="ltr"]] />`,
    },
  ],
};
