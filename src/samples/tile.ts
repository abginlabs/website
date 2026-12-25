import type { ComponentGuide } from "../lib/docs/sample";

const tile = (extra: string, icon: string, label: string) => `<button class="tile${extra}">
  <span class="tile-media" aria-hidden="true">{{${icon}}}</span>
  <span class="tile-label">${label}</span>
</button>`;

const choice = (type: string, name: string, icon: string, label: string, checked = "") =>
  `  <label class="tile"><input type="${type}" name="${name}"${checked} />
    <span class="tile-media" aria-hidden="true">{{${icon}}}</span>
    <span class="tile-label">${label}</span>
  </label>`;

const picture = (file: string, label: string) => `  <a class="tile tile-lg" href="/${file}">
    <span class="[[tile-media]]"><img class="cutout cutout-squircle" src="/${file}.jpg" alt="" /></span>
    <span class="tile-label">${label}</span>
  </a>`;

const colors = [
  ["primary", "music", "Music"],
  ["secondary", "book", "Reading"],
  ["accent", "sun-rays", "Weather"],
  ["neutral", "gear", "Settings"],
  ["info", "cloud", "Files"],
  ["success", "leaf", "Garden"],
  ["warning", "bell", "Reminders"],
  ["error", "heart", "Health"],
] as const;

export const guide: ComponentGuide = {
  lead: "A square to press, with a picture or an icon above a short name.",
  tile: {
    also: "app grid icon",
  },
  sheets: ["tile", "cutout"],
  samples: [
    {
      title: "Basic",
      code: `<a class="[[tile]]" href="/music">
  <span class="[[tile-media]]" aria-hidden="true">{{music}}</span>
  <span class="[[tile-label]]">Music</span>
</a>`,
    },
    {
      title: "Colors",
      code: colors
        .map(([color, icon, label]) => tile(` [[tile-${color}]]`, icon, label))
        .join("\n"),
    },
    {
      title: "Sizes",
      code: ["xs", "sm", "md", "lg", "xl"]
        .map((size) => tile(` [[tile-${size}]]`, "music", "Music"))
        .join("\n"),
    },
    {
      title: "Soft and outline",
      code: [
        tile(" tile-primary [[tile-soft]]", "calendar", "Calendar"),
        tile(" tile-accent [[tile-soft]]", "camera", "Camera"),
        tile(" tile-primary [[tile-outline]]", "calendar", "Calendar"),
        tile(" tile-accent [[tile-outline]]", "camera", "Camera"),
      ].join("\n"),
    },
    {
      title: "With a picture",
      code: `<nav class="[[tile-group]]" aria-label="Flowers">
${picture("tulips", "Tulips")}
${picture("lupines", "Lupines")}
${picture("magnolia", "Magnolia")}
</nav>`,
    },
    {
      title: "Choose one",
      formerly: ["a-choice"],
      code: `<fieldset class="[[tile-group]]" aria-label="Your sport">
${choice("[[radio]]", "sport", "run", "Running", " checked")}
${choice("[[radio]]", "sport", "bike", "Cycling")}
${choice("[[radio]]", "sport", "swim", "Swimming")}
</fieldset>`,
    },
    {
      title: "Choose several",
      code: `<fieldset class="[[tile-group]]" aria-label="What you like">
${choice("[[checkbox]]", "likes", "music", "Music", " checked")}
${choice("[[checkbox]]", "likes", "book", "Books", " checked")}
${choice("[[checkbox]]", "likes", "plant", "Plants")}
</fieldset>`,
    },
  ],
  classes: [
    ["Inside", "tile-media tile-label"],
    [
      "Color",
      "tile-primary tile-secondary tile-accent tile-neutral tile-info tile-success tile-warning tile-error",
    ],
    ["Look", "tile-soft tile-outline"],
    ["Size", "tile-xs tile-sm tile-md tile-lg tile-xl"],
    ["Together", "tile-group"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-tile-color", "The color, and the ring when it is chosen"],
        ["--ab-tile-content", "The text and the icon on that color"],
        ["--ab-tile-size", "The side of the square"],
        ["--ab-tile-media-size", "The size of the picture"],
        ["--ab-tile-media-color", "The color of the icon"],
        ["--ab-tile-radius", "The corners"],
        ["--ab-tile-padding", "The space inside"],
        ["--ab-tile-gap", "The space between the picture and the name"],
        ["--ab-tile-font-size", "The size of the name"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Use a link to go somewhere and a button to do something.",
        'The name of the tile is its label. Hide the picture with aria-hidden="true" or an empty alt.',
        'A button that stays on takes aria-pressed="true", and the link to this page aria-current="page". Both show the ring.',
        "Put a choice in a fieldset with a name.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The row starts on the right. A tile itself looks the same both ways.",
    },
  ],
};
