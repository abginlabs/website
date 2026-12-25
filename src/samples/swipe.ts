import type { ComponentGuide } from "../lib/docs/sample";

const mail = (
  title: string,
  text: string,
  before = "",
  after = "",
) => `  <li class="swipe">${before && `\n${before}`}
    <a class="list-item" href="/mail">
      <span class="list-content">
        <span class="list-title">${title}</span>
        <span class="list-subtitle">${text}</span>
      </span>
    </a>${after && `\n${after}`}
  </li>`;

const actions = (...buttons: [color: string, text: string][]) => `    <div class="swipe-actions">
${buttons.map(([color, text]) => `      <button class="btn btn-${color}">${text}</button>`).join("\n")}
    </div>`;

export const guide: ComponentGuide = {
  lead: "Swipe a row to the side, and its buttons appear. Best on phones.",
  tile: {
    also: "row actions delete",
    size: "small",
    html: `<ul class="list">
  <li class="docs-tile-swipe">
    <span class="list-item"><span class="list-title">Lunch</span></span>
    <span class="btn btn-sm btn-error">Delete</span>
  </li>
</ul>`,
  },
  sheets: ["list", "swipe"],
  samples: [
    {
      title: "Basic",
      note: "At the end. Swipe with a finger, drag with a mouse, or press Tab.",
      columns: true,
      code: `<ul class="list" aria-label="Inbox">
  <li class="[[swipe]]">
    <a class="list-item" href="/mail">
      <span class="list-content">
        <span class="list-title">Lunch on Friday</span>
        <span class="list-subtitle">Are we still on for noon?</span>
      </span>
    </a>
    <div class="[[swipe-actions]]">
      <button class="btn btn-warning">Flag</button>
      <button class="btn btn-error">Delete</button>
    </div>
  </li>
</ul>`,
    },
    {
      title: "At both sides",
      note: "Actions before the row show when people swipe the other way.",
      columns: true,
      code: `<ul class="list" aria-label="Archive">
${mail("The train to Shiraz", "Leaves at 8:40", actions(["primary", "Unread"]), actions(["error", "Delete"]))}
${mail("Your photos are ready", "Twenty prints", actions(["primary", "Unread"]), actions(["error", "Delete"]))}
</ul>`,
    },
  ],
  classes: [["Parts", "swipe-actions"]],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-swipe-action-size", "The least width of a button"],
        ["--ab-swipe-gap", "The space between the buttons"],
        ["--ab-swipe-padding", "The space around them"],
        ["--ab-swipe-radius", "Their corners"],
        ["--ab-swipe-text", "The size of their text"],
      ],
    },
    {
      title: "From your own code",
      text: "One row is open at a time. The script opens and closes it for you.",
      code: `import { closeSwipe, openSwipe } from "@abgin/ui/swipe";

openSwipe(row, "end");
closeSwipe(row);`,
    },
    {
      title: "Accessibility",
      points: [
        "The buttons are part of the page, so Tab and screen readers reach them without a swipe.",
        "Few people think of dragging with a mouse. Offer the same actions in another place too.",
        "Escape closes the row.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The end is on the left, so people swipe to the right.",
    },
  ],
};
