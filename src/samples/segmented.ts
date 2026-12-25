import type { ComponentGuide } from "../lib/docs/sample";

const colors = ["primary", "secondary", "accent", "neutral", "info", "success", "warning", "error"];
const sizes = ["xs", "sm", "md", "lg", "xl"];

const plan = (name: string, extra: string) =>
  `<fieldset class="segmented [[segmented-${extra}]]" aria-label="Pay">
  <label class="segmented-item"><input type="radio" name="${name}" checked />Monthly</label>
  <label class="segmented-item"><input type="radio" name="${name}" />Yearly</label>
</fieldset>`;

export const guide: ComponentGuide = {
  lead: "Picks one of a few choices that are all in view, such as day, week or month.",
  tile: {
    also: "control switch tabs",
    size: "small",
  },
  sheets: ["segmented"],
  samples: [
    {
      title: "Basic",
      code: `<fieldset class="[[segmented]]" aria-label="Calendar">
  <label class="[[segmented-item]]"><input type="radio" name="range" value="day" />Day</label>
  <label class="[[segmented-item]]"><input type="radio" name="range" value="week" checked />Week</label>
  <label class="[[segmented-item]]"><input type="radio" name="range" value="month" />Month</label>
</fieldset>`,
    },
    {
      title: "Colors",
      code: colors.map((color) => plan("pay-" + color, color)).join("\n"),
    },
    {
      title: "Sizes",
      code: sizes.map((size) => plan("pay-" + size, size)).join("\n"),
    },
    {
      title: "With icons",
      code: `<fieldset class="segmented" aria-label="Show files as">
  <label class="segmented-item"><input type="radio" name="files" checked />[[{{grid.icon}}]]Grid</label>
  <label class="segmented-item"><input type="radio" name="files" />[[{{list.icon}}]]List</label>
</fieldset>
<fieldset class="segmented" aria-label="Show photos as">
  <label class="segmented-item">
    <input type="radio" name="photos" checked />[[{{grid.icon}}]]<span class="[[visually-hidden]]">Grid</span>
  </label>
  <label class="segmented-item">
    <input type="radio" name="photos" />[[{{list.icon}}]]<span class="[[visually-hidden]]">List</span>
  </label>
</fieldset>`,
    },
    {
      title: "Full width",
      wide: true,
      code: `<fieldset class="segmented [[segmented-block]]" aria-label="Orders">
  <label class="segmented-item"><input type="radio" name="orders" checked />Open</label>
  <label class="segmented-item"><input type="radio" name="orders" />On the way</label>
  <label class="segmented-item"><input type="radio" name="orders" />Delivered</label>
</fieldset>`,
    },
  ],
  classes: [
    ["Inside", "segmented-item"],
    [
      "Color",
      "segmented-primary segmented-secondary segmented-accent segmented-neutral segmented-info segmented-success segmented-warning segmented-error",
    ],
    ["Size", "segmented-xs segmented-sm segmented-md segmented-lg segmented-xl"],
    ["Width", "segmented-block"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-segmented-bg", "The track"],
        ["--ab-segmented-color", "The part that slides"],
        ["--ab-segmented-content", "The text on it"],
        ["--ab-segmented-inset", "The space between the track and that part"],
        ["--ab-segmented-radius", "The corners"],
        ["--ab-segmented-height", "How tall it is"],
        ["--ab-segmented-padding", "The space at each end of a word"],
        ["--ab-segmented-font-size", "The size of the text"],
        ["--ab-segmented-lens-scale", "How much the glass grows while it moves, 1.3 at first"],
        ["--ab-segmented-shadow", "The shadow under the track"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "It is a group of radio buttons: Tab goes in, and the arrow keys move the choice.",
        "Name the group with aria-label or a legend.",
        "An icon alone needs its name in a visually-hidden span.",
        "Keep it to two to five short choices. For more, use a select.",
        "It only switches what people see. To go to another page, use tabs or links.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first choice is on the right, and the thumb slides the other way.",
    },
  ],
};
