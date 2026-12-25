import { classesOf, each, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A key on the keyboard.",
  tile: {
    also: "key shortcut keyboard",
    html: `<span class="kbd-group"><kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">K</kbd></span>`,
  },
  sheets: ["kbd"],
  samples: [
    { title: "Basic", code: `<kbd class="[[kbd]]">Esc</kbd>` },
    { title: "Sizes", code: each(sizes, (size) => `<kbd class="kbd [[kbd-${size}]]">Esc</kbd>`) },
    {
      title: "Keys pressed together",
      note: "They stay in this order in every language.",
      code: `<span class="[[kbd-group]]" dir="ltr"><kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">Shift</kbd> + <kbd class="kbd">P</kbd></span>`,
    },
    {
      title: "In a sentence",
      wide: true,
      code: `<p>Press <kbd class="kbd">/</kbd> to search, and <kbd class="kbd">Esc</kbd> to go back.</p>`,
    },
  ],
  classes: [
    ["Size", classesOf("kbd", sizes)],
    ["Around several", "kbd-group"],
  ],
  rows: [
    { title: "Customize", settings: [["--ab-kbd-font-size", "The size of the text"]] },
    {
      title: "Accessibility",
      points: [
        "Write names people can read. Say an arrow in words too.",
        "It only shows the keys. Your app makes the shortcut work.",
      ],
    },
    {
      title: "Right-to-left",
      text: 'Give a combination dir="ltr", so Ctrl stays in front.',
    },
  ],
};
