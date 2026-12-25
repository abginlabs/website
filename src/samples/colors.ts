import { colors, label } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

/** A piece of the page in one of the colors, for people to look at. It is not part of the code. */
const swatch = (name: string, style: string) =>
  `<div class="docs-swatch" style="${style}">${name}</div>`;
const swatches = (...all: string[]) => `<div class="docs-swatches">${all.join("")}</div>`;

export const guide: ComponentGuide = {
  lead: "Eight colors with a job each. Every component takes the same names, and every theme fills them in.",
  samples: [
    {
      title: "Basic",
      code: `<button class="btn btn-[[primary]]">Pay</button>
<span class="badge badge-[[success]]">Paid</span>
<input class="toggle toggle-[[accent]]" type="checkbox" checked aria-label="Night mode" />
<input class="checkbox checkbox-[[error]]" type="checkbox" checked aria-label="Delete it" />`,
    },
    {
      title: "The eight colors",
      note: "Each comes with a color for the text on it.",
      wide: true,
      plain: true,
      code: `.ribbon {
  background: [[var(--ab-color-primary)]];
  color: [[var(--ab-color-primary-content)]];
}`,
      live: swatches(
        ...colors.map((color) =>
          swatch(
            label(color),
            `background: var(--ab-color-${color}); color: var(--ab-color-${color}-content)`,
          ),
        ),
      ),
    },
    {
      title: "The page",
      note: "Three steps from the front to the back, and text in two strengths.",
      wide: true,
      plain: true,
      code: `.aside {
  background: [[var(--ab-color-base-200)]];
  color: [[var(--ab-color-base-content)]];
}
.aside small {
  color: [[var(--ab-color-muted)]];
}`,
      live: swatches(
        ...["100", "200", "300"].map((step) =>
          swatch(
            `<span>Base ${step}</span><small>Muted</small>`,
            `background: var(--ab-color-base-${step}); color: var(--ab-color-base-content); box-shadow: inset 0 0 0 1px var(--ab-color-border)`,
          ),
        ),
      ),
    },
    {
      title: "Lines",
      note: "A light one between things of a group, one around the group, and a strong one around what people can press.",
      wide: true,
      plain: true,
      code: `.price { border-block-end: 1px solid [[var(--ab-color-separator)]]; }
.plan { border: 1px solid [[var(--ab-color-border)]]; }
.choice { border: 1px solid [[var(--ab-color-border-strong)]]; }`,
      live: swatches(
        swatch(
          "Separator",
          "border-block-end: 1px solid var(--ab-color-separator); border-radius: 0",
        ),
        swatch("Border", "border: 1px solid var(--ab-color-border)"),
        swatch("Border strong", "border: 1px solid var(--ab-color-border-strong)"),
      ),
    },
  ],
  settings: [
    ["--ab-color-primary", "The main button, links, and what is chosen."],
    ["--ab-color-secondary", "A second color of your brand."],
    ["--ab-color-accent", "A third one, for something that may stand out."],
    ["--ab-color-neutral", "Plain things, such as a bar or a quiet badge."],
    ["--ab-color-info", "Good to know."],
    ["--ab-color-success", "It worked."],
    ["--ab-color-warning", "Look here before you go on."],
    ["--ab-color-error", "It went wrong, or it deletes something."],
    ["--ab-color-primary-content", "Text and icons on primary. Each of the eight has its own."],
    ["--ab-color-base-100", "The page."],
    ["--ab-color-base-200", "A part of the page set back from it."],
    ["--ab-color-base-300", "The deepest part, such as the inside of a field."],
    ["--ab-color-base-content", "Text on the page."],
    ["--ab-color-muted", "Text that matters less."],
    ["--ab-color-separator", "The line between the things of a group."],
    ["--ab-color-border", "The line around a group."],
    ["--ab-color-border-strong", "The edge of a control."],
    ["--ab-color-focus", "The ring around what the keyboard is on."],
    ["--ab-color-scrim", "The dark layer behind a dialog."],
  ],
  rows: [
    {
      title: "Your own colors",
      text: "Give a theme one color. Abgin works out the others, the dark ones, and the text that reads on them.",
      code: `{
  "name": "ocean",
  "light": { [["primary": "oklch(62% 0.21 255)"]] }
}`,
    },
    {
      title: "Which one to choose",
      points: [
        "One primary button in a dialog, a card or a form. The others stay plain.",
        "Red for what can’t be undone, and nothing else.",
        "The same color for the same job on every page, so people learn it once.",
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Text on each of the eight colors, and on the page, has a contrast of 4.5 to 1 or more, in every theme.",
        "Never let a color say something alone. Put a word or an icon beside it.",
        "When people choose their own colors in the system, Abgin follows them.",
      ],
    },
    {
      title: "Why oklch",
      text: "All colors are written as oklch(lightness strength hue). Two colors with the same lightness look equally light to the eye, so a yellow and a blue work the same way in a design.",
    },
  ],
};
