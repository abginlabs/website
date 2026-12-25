import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A choice to check or leave.",
  tile: {
    also: "tick check",
    html: `<input class="checkbox checkbox-primary checkbox-xl" type="checkbox" checked />`,
  },
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<label class="field-inline">
  <input class="[[checkbox]]" type="checkbox" checked />
  <span class="field-label">Send me the news</span>
</label>`,
    },
    {
      title: "Colors",
      code: each(
        colors,
        (color) =>
          `<input class="checkbox [[checkbox-${color}]]" type="checkbox" checked aria-label="${label(color)}" />`,
      ),
    },
    {
      title: "Sizes",
      code: each(
        sizes,
        (size) =>
          `<input class="checkbox [[checkbox-${size}]]" type="checkbox" checked aria-label="${sizeNames[size]}" />`,
      ),
    },
    {
      title: "Half checked",
      note: "Only a script can set this state. HTML has no attribute for it.",
      wide: true,
      code: `<label class="field-inline">
  <input class="checkbox" id="half" type="checkbox" />
  <span class="field-label">All photos</span>
</label>

<script type="module">
  half.[[indeterminate = true]];
</script>`,
    },
    {
      title: "A list with one for all",
      wide: true,
      code: `<fieldset class="field" id="extras">
  <legend class="field-label">Breakfast</legend>
  <label class="field-inline">
    <input class="checkbox" id="everything" type="checkbox" />
    <span class="field-label">Everything</span>
  </label>
  <label class="field-inline">
    <input class="checkbox" type="checkbox" name="extras" value="bread" checked />
    <span class="field-label">Fresh bread</span>
  </label>
  <label class="field-inline">
    <input class="checkbox" type="checkbox" name="extras" value="honey" checked />
    <span class="field-label">Honey</span>
  </label>
  <label class="field-inline">
    <input class="checkbox" type="checkbox" name="extras" value="tea" />
    <span class="field-label">Tea</span>
  </label>
</fieldset>

<script type="module">
  const items = [...extras.querySelectorAll("[name=extras]")];

  const show = () => {
    const count = items.filter((item) => item.checked).length;
    everything.checked = count === items.length;
    [[everything.indeterminate = count > 0 && count < items.length;]]
  };
  extras.onchange = ({ target }) => {
    if (target === everything) for (const item of items) item.checked = everything.checked;
    show();
  };
  show();
</script>`,
    },
    {
      title: "Disabled",
      wide: true,
      code: `<label class="field-inline">
  <input class="checkbox" type="checkbox" checked [[disabled]] />
  <span class="field-label">Updates</span>
</label>
<label class="field-inline">
  <input class="checkbox" type="checkbox" [[disabled]] />
  <span class="field-label">Offers</span>
</label>`,
    },
  ],
  classes: [
    ["Color", classesOf("checkbox", colors)],
    ["Size", classesOf("checkbox", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-checkbox-color", "The fill when checked"],
        ["--ab-checkbox-content", "The check mark"],
        ["--ab-checkbox-size", "The size of the box"],
        ["--ab-checkbox-bg", "The fill when not checked"],
        ["--ab-checkbox-border", "The line when not checked"],
        ["--ab-checkbox-radius", "The corners"],
        ["--ab-checkbox-target", "The area that reacts to a press"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Put the input and its text in one label, so a press on the text works too.",
        "Name a group with a fieldset and a legend.",
        "On a touch screen it reacts in an area of 44 by 44 pixels, however small it looks.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The box moves to the right of its text. The check mark keeps its direction.",
    },
  ],
};
