import { kinds, type Kind } from "../lib/docs/kinds";
import type { ComponentGuide } from "../lib/docs/sample";

const notes: Record<Kind, string> = {
  box: "What every field is without a class: an edge all around and a light fill.",
  filled: "A tint and a line under it. Calm in a long form.",
  outline: "Only an edge. A label inside moves into a gap in it.",
  underline: "Only a line under the text, for a short form with room around it.",
  ghost:
    "Nothing until people point at it or write. For text they can change in place, such as a title.",
  solo: "Stands on the page and comes forward while people write. For a field on its own.",
  "solo-filled": "A tint that lifts from the page while people write.",
  "solo-inverted": "Turns dark while people write, so the eye finds it at once.",
};

export const guide: ComponentGuide = {
  lead: "A text field comes in eight kinds. Put the class on one field, or on a form to reach every field in it.",
  tile: {
    also: "variants filled outline underline ghost solo",
    html: `<input class="input field-underline" placeholder="Underline" />
<input class="input field-filled" placeholder="Filled" />`,
  },
  sheets: ["input-group"],
  samples: kinds.map(([kind, label]) => ({
    title: label,
    note: notes[kind],
    columns: true,
    code: `<div class="field [[field-${kind}]]">
  <label class="field-label" for="name-${kind}">Name</label>
  <input class="input" id="name-${kind}" placeholder="Your name" />
</div>
<div class="input input-group [[field-${kind}]]">
  <label class="input-float"><span>City</span><input placeholder=" " value="Shiraz" /></label>
</div>`,
  })),
  rows: [
    {
      title: "Which one to choose",
      points: [
        "Use one kind for a whole form, and best for your whole app.",
        "The button beside the title of an input page shows that page in the kind you choose, and writes the class into the code.",
        "Every kind has the same height and the same gaps, so a form keeps its rhythm when you change it.",
      ],
    },
    {
      title: "What follows",
      text: "Every control people write in or choose from: input, textarea, select, combobox, search, stepper, file input, code entry and input group. A checkbox, a radio button, a switch and a range keep their own look.",
    },
    {
      title: "Your own kind",
      text: "Set these on a class of your own, and every field inside follows.",
      code: `.checkout {
  [[--ab-field-fill]]: var(--ab-color-base-200);
  [[--ab-field-share]]: 0;
  [[--ab-field-line]]: 1;
}`,
    },
    {
      title: "Accessibility",
      points: [
        "Ghost shows no edge, so give it a label or a text that says it can be changed.",
        "A label above or inside the field stays while people write. A placeholder goes away.",
      ],
    },
  ],
};
