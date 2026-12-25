import type { ComponentGuide } from "../lib/docs/sample";

const gaps = [
  ["tight", "Tight", 6, "An icon and its label, a label and its field"],
  ["related", "Related", 8, "Buttons in a row, a title and the text under it"],
  ["group", "Group", 16, "The parts of a card or a form"],
  ["section", "Section", 32, "Two sections of a page"],
  ["page", "Page", 64, "The big blocks of a landing page"],
] as const;

export const guide: ComponentGuide = {
  name: "Spacing",
  lead: "Five gaps with a name. Leave more space between groups than inside them, and people see what belongs together.",
  sheets: ["stack", "list"],
  samples: [
    {
      title: "Basic",
      formerly: ["leave-more-space-between-groups-than-inside-them"],
      note: "Two groups, without a line or a box. A stack sets the space for you.",
      more: ["All of the stack", "/docs/components/stack/"],
      wide: true,
      code: `<form class="[[stack stack-lg]]">
  <div class="[[stack]]">
    <div class="field">
      <label class="field-label" for="email">Email</label>
      <input class="input" id="email" type="email" />
    </div>
    <div class="field">
      <label class="field-label" for="phone">Phone</label>
      <input class="input" id="phone" type="tel" />
    </div>
  </div>
  <div class="[[stack]]">
    <div class="field">
      <label class="field-label" for="card">Card number</label>
      <input class="input" id="card" inputmode="numeric" />
    </div>
  </div>
</form>`,
    },
    {
      title: "The five gaps",
      note: "Too close? Take the next name, instead of a few pixels more.",
      wide: true,
      plain: true,
      code: `.price-list {
  display: grid;
  gap: [[var(--ab-gap-group)]];
}`,
      live: `<div class="docs-gaps">${gaps
        .map(
          ([name, label]) =>
            `<span>${label}</span><div style="gap: var(--ab-gap-${name})"><i></i><i></i><i></i></div>`,
        )
        .join("")}</div>`,
    },
    {
      title: "Compact and roomy",
      note: "On the page or on a part of it. The gaps, the buttons and the fields follow together.",
      columns: true,
      code: ["compact", "regular", "roomy"]
        .map(
          (density) => `<div class="stack" [[data-density="${density}"]]>
  <input class="input" placeholder="Your name" aria-label="Your name" />
  <button class="btn">Send</button>
</div>`,
        )
        .join("\n"),
    },
    {
      title: "When space isn't enough",
      formerly: ["then-a-tint-then-a-line"],
      note: "Rows that belong together go in a list. What stands on its own goes in a card.",
      columns: true,
      code: `<ul class="[[list]]">
  <li class="list-item">
    <span class="list-content"><span class="list-title">Wi-Fi</span></span>
  </li>
  <li class="list-item">
    <span class="list-content"><span class="list-title">Breakfast</span></span>
  </li>
</ul>
<div class="[[card]]">
  <div class="card-body">
    <h3 class="card-title">Lakeside cabin</h3>
    <p>Two nights for two.</p>
  </div>
</div>`,
    },
    {
      title: "One main button",
      formerly: ["give-each-area-one-main-action"],
      note: "People look first at what is different. One filled button is easy to find, and two compete.",
      code: `<button class="btn [[btn-primary]]">Start free</button>
<button class="btn [[btn-ghost]]">Compare plans</button>`,
    },
  ],
  settings: [
    ...gaps.map(([name, , size, use]) => [`--ab-gap-${name}`, `${size} px. ${use}.`] as const),
    ["--ab-gap-scale", "Makes all five bigger or smaller, such as 1.25."],
    ["--ab-space", "The unit they are made of, 4 px."],
    ["data-density", "compact, regular or roomy, on any element."],
  ],
  rows: [
    {
      title: "Check your page",
      points: [
        "Half close your eyes. You still see where one group ends and the next begins.",
        "One button in each part stands out.",
        "Nothing looks chosen when it isn't.",
      ],
    },
    {
      title: "Boxes in boxes",
      text: "A list in a card is fine. A card in a card in a card is not: inside the second box, go back to space, or use a divider.",
    },
  ],
};
