import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A box for each digit of a code from a message or an email.",
  tile: {
    also: "otp pin one-time code",
    size: "small",
    html: `<div class="code-entry"><input maxlength="4" value="27" /></div>`,
  },
  sheets: ["code-entry"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      note: "It is one ordinary field, so pasting works, and a phone offers the code from the last message.",
      code: `<div class="[[code-entry]]">
  <input [[maxlength="6"]] inputmode="numeric" autocomplete="one-time-code" aria-label="Code" />
</div>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) => `<div class="code-entry [[code-entry-${color}]]">
  <input maxlength="4" inputmode="numeric" value="1404" aria-label="${label(color)}" />
</div>`,
      ),
    },
    {
      title: "Sizes",
      wide: true,
      code: each(
        sizes,
        (size) => `<div class="code-entry [[code-entry-${size}]]">
  <input maxlength="4" inputmode="numeric" value="1404" aria-label="${sizeNames[size]}" />
</div>`,
      ),
    },
    {
      title: "Four or six digits",
      note: "The boxes follow maxlength, from 4 to 8.",
      wide: true,
      code: `<div class="field">
  <label class="field-label" for="pin">PIN</label>
  <div class="code-entry">
    <input id="pin" [[maxlength="4"]] inputmode="numeric" />
  </div>
</div>
<div class="field">
  <label class="field-label" for="code">Code from the message</label>
  <div class="code-entry">
    <input id="code" [[maxlength="6"]] inputmode="numeric" autocomplete="one-time-code" />
  </div>
</div>`,
    },
    {
      title: "In two groups",
      formerly: ["codes-in-groups"],
      code: `<div class="code-entry" [[data-groups="3 3"]]>
  <input maxlength="6" inputmode="numeric" value="482" aria-label="Code" />
</div>`,
    },
    {
      title: "Letters and digits",
      note: "Leave inputmode out, and the phone shows its usual keyboard.",
      code: `<div class="code-entry">
  <input maxlength="6" [[autocapitalize="characters"]] value="YAZD27" aria-label="Gift card" />
</div>`,
    },
    {
      title: "Wrong code",
      note: "Type any six digits. The boxes turn red and shake once.",
      wide: true,
      code: `<div class="field">
  <label class="field-label" for="again">Code from the message</label>
  <div class="code-entry">
    <input id="again" maxlength="6" inputmode="numeric" value="112233" [[aria-invalid="true"]] aria-describedby="wrong" />
  </div>
  <p class="field-error" id="wrong" role="status">That isn't the code. Look at the message again.</p>
</div>

<script type="module">
  again.oninput = () => {
    const isWrong = again.value.length === 6 && again.value !== "482913";
    again.ariaInvalid = isWrong;
    wrong.hidden = !isWrong;
  };
</script>`,
    },
  ],
  classes: [
    ["Color", classesOf("code-entry", colors)],
    ["Size", classesOf("code-entry", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-code-entry-color", "The color of the edges and the ring"],
        ["--ab-code-entry-box", "How wide a box is"],
        ["--ab-code-entry-height", "How tall a box is"],
        ["--ab-code-entry-gap", "The space between the boxes"],
        ["--ab-code-entry-radius", "The corners"],
        ["--ab-code-entry-font-size", "The size of the characters"],
        ["--ab-code-entry-bg", "The fill"],
        ["--ab-code-entry-border", "The edges"],
        ["--ab-code-entry-ring", "The ring around the next box"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "A screen reader finds one text field with one name, not six.",
        "Say what the code looks like in a hint, such as “Six digits”.",
        "Red and a shake aren't enough for everyone, so say in words that the code is wrong.",
        "With reduced motion nothing shakes.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The boxes always run from left to right, as digits do. The label and the hint stand on the right.",
    },
  ],
};
