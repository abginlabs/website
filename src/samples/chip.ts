import type { ComponentGuide } from "../lib/docs/sample";

const colors = [
  ["primary", "Unread"],
  ["secondary", "Flagged"],
  ["accent", "New"],
  ["neutral", "Archived"],
  ["info", "Sent"],
  ["success", "Paid"],
  ["warning", "Due soon"],
  ["error", "Overdue"],
];

export const guide: ComponentGuide = {
  lead: "A small filter to turn on and off, or a value to remove.",
  tile: {
    also: "tag filter",
  },
  sheets: ["chip"],
  samples: [
    {
      title: "Basic",
      code: `<label class="[[chip]]"><input type="checkbox" checked />Unread</label>`,
    },
    {
      title: "Colors",
      code: colors
        .map(
          ([color, label]) =>
            `<label class="chip [[chip-${color}]]"><input type="checkbox" checked />${label}</label>`,
        )
        .join("\n"),
    },
    {
      title: "Sizes",
      code: `<label class="chip [[chip-xs]]"><input type="checkbox" checked />Paid</label>
<label class="chip [[chip-sm]]"><input type="checkbox" checked />Paid</label>
<label class="chip"><input type="checkbox" checked />Paid</label>
<label class="chip [[chip-lg]]"><input type="checkbox" checked />Paid</label>
<label class="chip [[chip-xl]]"><input type="checkbox" checked />Paid</label>`,
    },
    {
      title: "Soft and outline",
      code: `<label class="chip [[chip-soft]]"><input type="checkbox" checked />Vegan</label>
<label class="chip [[chip-soft]]"><input type="checkbox" />Spicy</label>
<label class="chip [[chip-outline]]"><input type="checkbox" checked />Vegan</label>
<label class="chip [[chip-outline]]"><input type="checkbox" />Spicy</label>`,
    },
    {
      title: "Filters in a row",
      code: `<fieldset class="[[chip-group]]" aria-label="Show">
  <label class="chip"><input type="checkbox" name="show" value="open" checked />Open now</label>
  <label class="chip"><input type="checkbox" name="show" value="near" checked />Near me</label>
  <label class="chip"><input type="checkbox" name="show" value="garden" />With a garden</label>
  <label class="chip"><input type="checkbox" name="show" value="music" />Live music</label>
</fieldset>`,
    },
    {
      title: "Choose one, with a reset",
      formerly: ["a-row-of-filters"],
      wide: true,
      note: "Choose another one, and Clear appears. On a narrow screen the row scrolls.",
      code: `<form>
  <fieldset class="[[chip-filter]]" aria-label="Kind">
    <label class="chip"><input type="radio" name="kind" value="all" checked />All</label>
    <label class="chip"><input type="radio" name="kind" value="photos" />Photos</label>
    <label class="chip"><input type="radio" name="kind" value="videos" />Videos</label>
    <label class="chip"><input type="radio" name="kind" value="files" />Files</label>
    <button class="chip [[chip-reset]]" type="reset">Clear</button>
  </fieldset>
</form>`,
    },
    {
      title: "Remove a value",
      code: `<div class="chip-group" id="guests">
  <span class="chip">Mina<button class="[[chip-remove]]" aria-label="Remove Mina"></button></span>
  <span class="chip">Navid<button class="[[chip-remove]]" aria-label="Remove Navid"></button></span>
  <span class="chip">Leila<button class="[[chip-remove]]" aria-label="Remove Leila"></button></span>
</div>

<script type="module">
  guests.onclick = ({ target }) => {
    if (target.matches(".chip-remove")) target.parentElement.remove();
  };
</script>`,
    },
  ],
  classes: [
    [
      "Color",
      "chip-primary chip-secondary chip-accent chip-neutral chip-info chip-success chip-warning chip-error",
    ],
    ["Look", "chip-soft chip-outline"],
    ["Size", "chip-xs chip-sm chip-md chip-lg chip-xl"],
    ["Inside", "chip-remove"],
    ["Together", "chip-group chip-filter chip-reset"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-chip-color", "The color when it is on"],
        ["--ab-chip-content", "The text on that color"],
        ["--ab-chip-fill", "The gray when it is off"],
        ["--ab-chip-border", "The line around it"],
        ["--ab-chip-height", "How tall it is"],
        ["--ab-chip-padding", "The space at each end"],
        ["--ab-chip-font-size", "The size of the text"],
        ["--ab-chip-radius", "The corners"],
        ["--ab-chip-icon", "The size of an icon inside"],
        ["--ab-chip-target", "The height that reacts to a finger"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Put filters in a fieldset with a name, so a screen reader says what they are for.",
        "Name each remove button after its value, such as “Remove Mina”.",
        "After a chip is removed, move the focus to the next one, or to the group after the last one.",
        "A chip reacts in an area 44 pixels tall on a touch screen.",
        'Turn a chip off with disabled on its input. A button uses aria-pressed="true" when it is on.',
      ],
    },
    {
      title: "Right-to-left",
      text: "The row starts on the right and scrolls from there. The remove button moves to the left end.",
    },
  ],
};
