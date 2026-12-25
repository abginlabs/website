import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const place = (href: string, title: string, value = "") => `  <li>
    <a class="list-item" href="/${href}">
      <span class="list-content"><span class="list-title">${title}</span></span>${value && `\n      <span class="list-trailing">${value}</span>`}
      <span class="list-chevron" aria-hidden="true"></span>
    </a>
  </li>`;

const colored = (href: string, title: string, icon: string, color: string) => `  <li>
    <a class="list-item" href="/${href}">
      <span class="[[list-leading]]" [[style="--ab-list-leading-bg: var(--ab-color-${color}); --ab-list-leading-color: var(--ab-color-${color}-content)"]]>{{${icon}}}</span>
      <span class="list-content"><span class="list-title">${title}</span></span>
      <span class="list-chevron" aria-hidden="true"></span>
    </a>
  </li>`;

const toggle = (title: string, checked = "") => `  <li>
    <label class="list-item">
      <span class="list-content"><span class="list-title">${title}</span></span>
      <span class="list-trailing"><input class="toggle toggle-success" type="checkbox" role="switch"${checked} /></span>
    </label>
  </li>`;

const choice = (title: string, checked = "") => `    <li>
      <label class="list-item">
        <span class="list-content"><span class="list-title">${title}</span></span>
        <input class="[[list-check]]" type="radio" name="look" value="${title.toLowerCase()}"${checked} />
      </label>
    </li>`;

export const guide: ComponentGuide = {
  lead: "Rows in one rounded box, as in the settings of a phone.",
  tile: {
    also: "settings rows inset",
    size: "small",
  },
  sheets: ["list", "avatar"],
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<ul class="[[list]]">
  <li>
    <a class="[[list-item]]" href="/wifi">
      <span class="[[list-content]]"><span class="[[list-title]]">Wi-Fi</span></span>
      <span class="[[list-trailing]]">Home</span>
      <span class="[[list-chevron]]" aria-hidden="true"></span>
    </a>
  </li>
${place("sound", "Sound")}
</ul>`,
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) => `<ul class="list [[list-${size}]]">
${place("wifi", sizeNames[size])}
</ul>`,
      ),
    },
    {
      title: "With a header and a note",
      columns: true,
      code: `<section class="[[list-section]]" aria-labelledby="connections">
  <h3 class="[[list-header]]" id="connections">Connections</h3>
  <ul class="list">
${place("wifi", "Wi-Fi", "Home")}
${place("bluetooth", "Bluetooth", "Off")}
  </ul>
  <p class="[[list-footer]]">Turn both off to save the battery.</p>
</section>`,
    },
    {
      title: "With switches",
      note: "A press anywhere on the row turns the switch.",
      columns: true,
      code: `<ul class="list">
${toggle("Airplane mode")}
${toggle("Wi-Fi", " checked")}
</ul>`,
    },
    {
      title: "Pick one",
      note: "With checkboxes instead of radio buttons, people pick more than one.",
      columns: true,
      code: `<section class="list-section" role="radiogroup" aria-labelledby="look">
  <h3 class="list-header" id="look">Look</h3>
  <ul class="list">
${choice("Light")}
${choice("Dark", " checked")}
  </ul>
</section>`,
    },
    {
      title: "Colored icons",
      columns: true,
      code: `<ul class="list">
${colored("notices", "Notices", "bell", "error")}
${colored("sleep", "Sleep", "moon", "info")}
${colored("garden", "Garden", "leaf", "success")}
</ul>`,
    },
    {
      title: "With a second line",
      columns: true,
      code: `<ul class="list">
  <li>
    <a class="list-item" href="/mina">
      <span class="list-leading"><span class="avatar" aria-hidden="true">MR</span></span>
      <span class="list-content">
        <span class="list-title">Mina Rahimi</span>
        <span class="[[list-subtitle]]">See you on Friday</span>
      </span>
    </a>
  </li>
</ul>`,
    },
    {
      title: "Plain",
      note: "Without the box, as a list of messages.",
      columns: true,
      code: `<ul class="list [[list-plain]]">
${place("inbox", "Inbox", "12")}
${place("sent", "Sent")}
</ul>`,
    },
  ],
  classes: [
    [
      "Parts of a row",
      "list-item list-leading list-content list-title list-subtitle list-trailing list-chevron list-check",
    ],
    ["Around a list", "list-section list-header list-footer"],
    ["Look", "list-plain"],
    ["Size", classesOf("list", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-list-bg", "The fill of the box"],
        ["--ab-list-radius", "Its corners"],
        ["--ab-list-row-height", "The least height of a row"],
        ["--ab-list-row-padding", "The space above and below the text"],
        ["--ab-list-padding", "The space at the sides"],
        ["--ab-list-gap", "The space between the icon and the text"],
        ["--ab-list-separator", "The lines between rows"],
        ["--ab-list-pressed", "The fill of a pressed row"],
        ["--ab-list-leading-bg", "The color behind an icon"],
        ["--ab-list-leading-color", "The color of the icon"],
        ["--ab-list-leading-size", "The size of the icon’s square"],
        ["--ab-list-leading-radius", "The corners of that square"],
        ["--ab-list-font-size", "The size of the text"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "A row is one link, one button or one label, so the keyboard stops at it once.",
        'Give the section around a list to pick from role="radiogroup" and the name of its header.',
        'Turn a row off with disabled on a button, or aria-disabled="true" on a link.',
      ],
    },
    {
      title: "Right-to-left",
      text: "Icons stand on the right, values on the left, and the arrow turns around.",
    },
  ],
};
