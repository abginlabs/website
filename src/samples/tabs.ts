import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

interface Tab {
  name: string;
  text: string;
  icon?: string;
}

const account: readonly Tab[] = [
  { name: "Profile", text: "Your name and your picture." },
  { name: "Billing", text: "Your cards and your invoices." },
  { name: "Team", text: "The people you work with." },
];

const tabs = (id: string, name: string, names = "", list = account) => `<div class="tabs${names}">
  <div class="tabs-list" role="tablist" aria-label="${name}">
${list
  .map(
    ({ name, icon }, index) =>
      `    <button class="tab" role="tab" id="${id}-${index}" aria-controls="${id}-panel-${index}" aria-selected="${index === 0}">${icon ? `{{${icon}.icon}}` : ""}${name}</button>`,
  )
  .join("\n")}
  </div>
${list
  .map(
    ({ text }, index) =>
      `  <div class="tabs-panel" role="tabpanel" id="${id}-panel-${index}" aria-labelledby="${id}-${index}"${index ? " hidden" : ""}>${text}</div>`,
  )
  .join("\n")}
</div>`;

export const guide: ComponentGuide = {
  lead: "Several panels in one place. People see one at a time.",
  tile: {
    also: "panels tablist",
    size: "small",
    html: `<div class="tabs">
  <div class="tabs-list">
    <button class="tab" aria-selected="true">Profile</button>
    <button class="tab">Billing</button>
  </div>
</div>`,
  },
  sheets: ["icon"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<div class="[[tabs]]">
  <div class="[[tabs-list]]" [[role="tablist"]] aria-label="Account">
    <button class="[[tab]]" [[role="tab"]] id="profile" [[aria-controls="profile-panel" aria-selected="true"]]>Profile</button>
    <button class="[[tab]]" [[role="tab"]] id="billing" [[aria-controls="billing-panel" aria-selected="false"]]>Billing</button>
  </div>
  <div class="[[tabs-panel]]" [[role="tabpanel"]] id="profile-panel" aria-labelledby="profile">Your name and your picture.</div>
  <div class="[[tabs-panel]]" [[role="tabpanel"]] id="billing-panel" aria-labelledby="billing" [[hidden]]>Your cards and your invoices.</div>
</div>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(colors, (color) =>
        tabs(color, label(color), ` [[tabs-${color}]]`, [
          { name: label(color), text: "The mark has this color." },
          { name: "Billing", text: "Your cards and your invoices." },
        ]),
      ),
    },
    {
      title: "Sizes",
      wide: true,
      code: each(sizes, (size) =>
        tabs(size, sizeNames[size], ` [[tabs-${size}]]`, [
          { name: sizeNames[size], text: "Your name and your picture." },
          { name: "Billing", text: "Your cards and your invoices." },
        ]),
      ),
    },
    {
      title: "Soft and outline",
      wide: true,
      code: `${tabs("soft", "Soft", " [[tabs-soft]]")}
${tabs("outline", "Outline", " [[tabs-outline]]")}`,
    },
    {
      title: "With icons",
      wide: true,
      code: tabs("media", "Media", " tabs-soft", [
        { name: "Photos", text: "Forty photos.", icon: "image" },
        { name: "Music", text: "Twelve songs.", icon: "music" },
        { name: "Notes", text: "Three notes.", icon: "note" },
      ]),
    },
  ],
  classes: [
    ["Look", "tabs-soft tabs-outline"],
    ["Made by the script", "tabs-indicator"],
    ["Color", classesOf("tabs", colors)],
    ["Size", classesOf("tabs", sizes)],
  ],
  rows: [
    {
      title: "From your own code",
      code: `import { select } from "@abgin/ui/tabs";

select(document.getElementById("billing"));
tabs.addEventListener("abgin:select", ({ detail }) => console.log(detail.tab, detail.panel));`,
    },
    {
      title: "Keys",
      points: [
        "The arrow keys go from tab to tab and show each panel.",
        'Does a panel take time to load? Then data-activation="manual" waits for Enter or Space.',
        "Home and End go to the first and the last tab.",
      ],
    },
    {
      title: "Customize",
      settings: [
        ["--ab-tabs-color", "The mark of the chosen tab"],
        ["--ab-tabs-height", "The least height of a tab"],
        ["--ab-tabs-padding", "The space at each end of a tab"],
        ["--ab-tabs-font-size", "The size of the text"],
        ["--ab-tabs-gap", "The space between the tabs and the panel"],
        ["--ab-tabs-bg", "The fill behind the tabs"],
        ["--ab-tabs-radius", "The corners of that fill"],
        ["--ab-tabs-indicator", "In tabs-soft, the shape behind the chosen tab"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the list of tabs, and connect each tab with its panel by aria-controls.",
        "For links to other pages, take a navbar or a menu.",
        'aria-disabled="true" keeps a tab in the list, disabled takes it out for the keyboard.',
      ],
    },
    {
      title: "Right-to-left",
      text: "The first tab stands on the right, and the arrow keys follow.",
    },
  ],
};
