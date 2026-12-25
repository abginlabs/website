import { label } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const shapes = ["square", "soft", "regular", "round"] as const;
const corners = [
  ["indicator", "Badges, checkboxes"],
  ["control", "Buttons, fields"],
  ["container", "Cards, dialogs"],
] as const;
const steps = [1, 2, 3, 4] as const;

export const guide: ComponentGuide = {
  lead: "How round, how deep, and how strong the lines are. Each style draws them in its own way.",
  samples: [
    {
      title: "Basic",
      note: "On the page, or on a part of it. Every corner inside follows.",
      columns: true,
      code: shapes
        .map(
          (shape) => `<div class="card" [[data-shape="${shape}"]]>
  <div class="card-body">
    <button class="btn">${label(shape)}</button>
  </div>
</div>`,
        )
        .join("\n"),
    },
    {
      title: "Three corners",
      note: "The bigger the thing, the rounder its corners.",
      wide: true,
      plain: true,
      code: `.photo {
  border-radius: [[var(--ab-radius-container)]];
}`,
      live: `<div class="docs-swatches">${corners
        .map(
          ([name, use]) =>
            `<div class="docs-swatch docs-shape" style="border-radius: var(--ab-radius-${name})"><span>${label(name)}</span><small>${use}</small></div>`,
        )
        .join("")}</div>`,
    },
    {
      title: "Four steps of depth",
      note: "The higher something floats, the softer and wider its shadow.",
      wide: true,
      plain: true,
      code: `.player {
  box-shadow: [[var(--ab-elevation-3)]];
}`,
      live: `<div class="docs-swatches docs-depths">${steps
        .map(
          (step) =>
            `<div class="docs-swatch" style="background: var(--ab-color-base-100); box-shadow: var(--ab-elevation-${step})">${step}</div>`,
        )
        .join("")}</div>`,
    },
  ],
  settings: [
    ["data-shape", "square, soft, regular or round, on any element."],
    ["--ab-roundness", "The same as a number: 0 is square, 1 is regular, 2 is round."],
    ["--ab-radius-indicator", "The corners of small things, such as a badge or a checkbox."],
    ["--ab-radius-control", "The corners of a button and a field."],
    ["--ab-radius-container", "The corners of a card, a dialog and a menu."],
    ["--ab-radius-pill", "Fully round ends."],
    ["--ab-elevation-1", "Just off the page. The other steps are 2, 3 and 4, the highest."],
    ["--ab-border-width", "The lines around fields and groups."],
    ["--ab-border-width-strong", "A line that has to stand out."],
  ],
  rows: [
    {
      title: "In a theme",
      text: "A theme sets all of it at once, for every style.",
      code: `{
  "name": "ocean",
  "light": { "primary": "oklch(62% 0.21 255)" },
  [["radius": { "control": "0.75rem", "box": "1.25rem" },
  "border": { "width": "1px" },
  "depth": 1.2]]
}`,
    },
    {
      title: "What gets a shadow",
      points: [
        "Something that floats over the page, such as a menu, a dialog or a player.",
        "What lies on the page gets a line or a tint. A shadow on everything says nothing.",
        "One sign for each step is enough: a tint, a line or a shadow.",
      ],
    },
    {
      title: "Accessibility",
      text: "When people ask for more contrast, Abgin draws stronger lines. A shadow alone can't be seen by everyone, so a menu has a line too.",
    },
  ],
};
