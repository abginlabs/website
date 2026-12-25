import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import { kinds } from "../lib/docs/kinds";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Puts a control, its label, a hint and an error together.",
  tile: {
    also: "label hint error form",
  },
  sheets: ["stack"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<div class="[[field]]">
  <label class="[[field-label]]" for="name">Name</label>
  <input class="input" id="name" autocomplete="name" />
</div>`,
    },
    {
      title: "Sizes",
      note: "The label and the control follow the size of the field.",
      columns: true,
      code: each(
        sizes,
        (size) => `<div class="field [[field-${size}]]">
  <label class="field-label" for="city-${size}">${sizeNames[size]}</label>
  <input class="input" id="city-${size}" value="Shiraz" />
</div>`,
      ),
    },
    {
      title: "Label and hint",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="email">Email</label>
  <input class="input" id="email" type="email" aria-describedby="email-hint" />
  <p class="[[field-hint]]" id="email-hint">We write once a month.</p>
</div>`,
    },
    {
      title: "One kind for a whole form",
      formerly: ["looks"],
      note: "The class on the form reaches every field in it.",
      more: ["See all eight kinds", "/docs/components/input-kinds/"],
      wide: true,
      code: `<form class="stack [[field-filled]]">
  <div class="field">
    <label class="field-label" for="street">Street</label>
    <input class="input" id="street" autocomplete="street-address" />
  </div>
  <div class="field">
    <label class="field-label" for="town">Town</label>
    <input class="input" id="town" autocomplete="address-level2" />
  </div>
</form>`,
    },
    {
      title: "An error that shows by itself",
      formerly: ["validation", "errors-that-show-by-themselves"],
      note: "Write half an address and leave the field.",
      columns: true,
      code: `<div class="field [[field-validate]]" [[data-required="Write your email."]] [[data-type="That isn't an email address yet."]]>
  <label class="field-label" for="mail">Email</label>
  <input class="input" id="mail" type="email" required />
  <p class="[[field-error]]"></p>
</div>`,
    },
    {
      title: "Required or optional",
      note: "The star comes by itself. Mark the required fields or the optional ones, whichever are fewer.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="phone">Phone</label>
  <input class="input" id="phone" type="tel" [[required]] />
</div>
<div class="field">
  <label class="field-label" for="company">Company <span class="[[field-optional]]">Optional</span></label>
  <input class="input" id="company" />
</div>`,
    },
    {
      title: "Label beside the field",
      note: "For a checkbox, a radio button or a switch. A fieldset gives a group its name.",
      columns: true,
      code: `<fieldset class="field">
  <legend class="field-label">Pay</legend>
  <label class="[[field-inline]]">
    <input class="radio" type="radio" name="pay" checked />
    <span class="field-label">Every month</span>
  </label>
  <label class="[[field-inline]]">
    <input class="radio" type="radio" name="pay" />
    <span class="field-label">Once a year</span>
  </label>
</fieldset>`,
    },
  ],
  classes: [
    ["Inside", "field-hint field-error field-optional"],
    [
      "Kind",
      classesOf(
        "field",
        kinds.map(([kind]) => kind),
      ),
    ],
    ["Size", classesOf("field", sizes)],
    ["Behavior", "field-inline field-validate"],
  ],
  rows: [
    {
      title: "Your own words for an error",
      text: "Each reason has an attribute on the field. Without one, people read the message of their browser, in their own language.",
      settings: [
        ["data-required", "Nothing is written"],
        ["data-type", "It isn’t an email address, a web address or a number"],
        ["data-pattern", "It doesn’t match the pattern"],
        ["data-short", "It has fewer letters than minlength"],
        ["data-long", "It has more letters than maxlength"],
        ["data-min", "The number or the date is too early or too small"],
        ["data-max", "The number or the date is too late or too large"],
        ["data-step", "The number is between two steps"],
      ],
    },
    {
      title: "An error from your server",
      text: "Use what every browser has. Set it to an empty text when someone changes the value.",
      code: `name.setCustomValidity("That name is taken.");
name.reportValidity();`,
    },
    {
      title: "Customize",
      text: "Set these on a class of your own, and every field inside gets your look.",
      code: `.checkout {
  [[--ab-field-fill]]: var(--ab-color-base-200);
  [[--ab-field-share]]: 0;
  [[--ab-field-line]]: 1;
}`,
      settings: [
        ["--ab-field-gap", "The space between the label, the control and the hint"],
        ["--ab-field-font-size", "The size of the label"],
        ["--ab-field-fill", "The fill"],
        ["--ab-field-fill-on", "The fill while people type"],
        ["--ab-field-edge", "The color of the edge"],
        ["--ab-field-share", "How much of the edge shows, from 0 to 1"],
        ["--ab-field-line", "1 draws a line under the text"],
        ["--ab-field-depth", "The shadow inside or under the field"],
        ["--ab-field-radius", "The corners"],
        ["--ab-field-glow", "How strong the light is that spreads when people touch the field"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Connect the label with for, and hints and errors with aria-describedby.",
        "An error that shows by itself is connected by the script. After sending, the first wrong field gets the focus.",
        "Name a group with a fieldset and a legend.",
        "The star is only a picture. The word required on the control says it to everyone.",
      ],
    },
    {
      title: "Right-to-left",
      text: "Labels, stars and controls beside a label move to the right. There is nothing to set.",
    },
  ],
};
