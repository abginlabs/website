import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Fills the place of a list that has nothing to show yet, and says what to do next.",
  tile: {
    also: "no results blank zero",
    size: "small",
    html: `<div class="empty-state">
  {{mail.empty-state-icon}}
  <h3 class="empty-state-title">No messages</h3>
</div>`,
  },
  sheets: ["empty-state"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<div class="[[empty-state]]">
  {{mail.empty-state-icon}}
  <h3 class="[[empty-state-title]]">No messages</h3>
  <p>What people write to you shows up here.</p>
</div>`,
    },
    {
      title: "No results",
      wide: true,
      code: `<div class="empty-state">
  {{search.empty-state-icon}}
  <h3 class="empty-state-title">No results for “tulpi”</h3>
  <p>Check the spelling, or search for something else.</p>
  <div class="[[empty-state-actions]]">
    <button class="btn btn-soft btn-primary">Clear the search</button>
  </div>
</div>`,
    },
    {
      title: "First visit, with a button",
      note: "Give it a button only when one step comes next.",
      wide: true,
      code: `<div class="empty-state">
  {{image.empty-state-icon}}
  <h3 class="empty-state-title">Your first album</h3>
  <p>Put the photos of a trip together, and share them with one link.</p>
  <div class="empty-state-actions">
    <button class="btn btn-primary">{{plus}}New album</button>
  </div>
</div>`,
    },
  ],
  classes: [["Parts", "empty-state-icon empty-state-title empty-state-actions"]],
  rows: [
    {
      title: "In the middle of the screen",
      text: "It is as tall as its text. Let it fill the place of the list, and it stands in the middle.",
      code: `<div class="empty-state" style="--ab-empty-state-min: 100%">…</div>`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-empty-state-icon", "The size of the picture"],
        ["--ab-empty-state-gap", "The space between the parts"],
        ["--ab-empty-state-max", "The widest a line of text gets"],
        ["--ab-empty-state-min", "The least height"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Make the title a heading of the right level for your page.",
        'When it appears after a search, put it in a role="status" that is there from the start, so a screen reader reads it.',
      ],
    },
    {
      title: "Right-to-left",
      text: "Everything is in the middle. Each line of text takes its direction from its own first letter.",
    },
  ],
};
