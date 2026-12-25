import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Room for more than one line of text.",
  tile: {
    also: "message multiline",
  },
  sheets: ["input-group"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<textarea class="[[textarea]]" rows="3" placeholder="Your message" aria-label="Message"></textarea>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) =>
          `<textarea class="textarea [[textarea-${color}]]" rows="2" placeholder="${label(color)}" aria-label="${label(color)}"></textarea>`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) =>
          `<textarea class="textarea [[textarea-${size}]]" rows="2" placeholder="${sizeNames[size]}" aria-label="${sizeNames[size]}"></textarea>`,
      ),
    },
    {
      title: "Grows with the text",
      note: "It starts with two lines and stops at ten. Then it scrolls.",
      columns: true,
      code: `<div class="input input-group [[input-group-grow]]">
  <textarea aria-label="Note">The tulips are open since Friday.
Bring the camera and come early,
the light is best before ten.</textarea>
</div>`,
    },
    {
      title: "With a counter",
      columns: true,
      code: `<div class="input input-group input-group-grow">
  <textarea [[maxlength="120"]] aria-label="Review">A quiet garden with good tea.</textarea>
  <div class="[[input-bar]]"><span class="[[input-count]]"></span></div>
</div>`,
    },
  ],
  classes: [
    ["Color", classesOf("textarea", colors)],
    ["Size", classesOf("textarea", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-textarea-color", "A color for the line"],
        ["--ab-textarea-bg", "The fill"],
        ["--ab-textarea-fg", "The text"],
        ["--ab-textarea-border", "The line around it"],
        ["--ab-textarea-height", "The least height"],
        ["--ab-textarea-padding", "The space at each end"],
        ["--ab-textarea-font-size", "The size of the text"],
        ["--ab-textarea-radius", "The corners"],
        ["--ab-textarea-shadow", "Its depth"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give it a label people can see, as for an input.",
        "Set the first height with rows.",
        "People can pull the corner to make it taller.",
      ],
    },
    {
      title: "Right-to-left",
      text: 'The text starts on the right. With dir="auto" the first letter people type decides the side.',
    },
  ],
};
