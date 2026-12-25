import type { ComponentGuide } from "../lib/docs/sample";

const row = (icon: string, title: string) => `      <li>
        <a class="list-item" href="/share">
          {{${icon}.icon}}
          <span class="list-content"><span class="list-title">${title}</span></span>
        </a>
      </li>`;

export const guide: ComponentGuide = {
  lead: "A card that slides up from the bottom of a phone. On a wide screen it stands in the middle.",
  tile: {
    also: "bottom sheet share",
    size: "tiny",
    html: `<div class="sheet docs-tile-open">
  <span class="sheet-grabber"></span>
  <div class="sheet-header"><h3 class="sheet-title">Share</h3></div>
  <div class="sheet-body">
    <ul class="list">
      <li><span class="list-item">{{mail.icon}}<span class="list-title">Send by mail</span></span></li>
      <li><span class="list-item">{{copy.icon}}<span class="list-title">Copy the link</span></span></li>
    </ul>
  </div>
</div>`,
  },
  sheets: ["sheet", "list", "icon", "stack"],
  samples: [
    {
      title: "Basic",
      note: "It is as tall as what is in it.",
      screen: { title: "A sheet on a phone", height: 24, room: true, opens: "#share" },
      code: `<button class="btn" [[command="show-modal" commandfor="share"]]>Share</button>

<dialog class="[[sheet]]" id="share" aria-labelledby="share-title" closedby="any">
  <div class="[[sheet-header]]">
    <div>
      <button class="btn btn-soft btn-circle" command="close" commandfor="share" aria-label="Close">{{close}}</button>
    </div>
    <h2 class="[[sheet-title]]" id="share-title">Share</h2>
  </div>
  <div class="[[sheet-body]]">
    <ul class="list">
${row("mail", "Send it by mail")}
${row("copy", "Copy the link")}
    </ul>
  </div>
</dialog>`,
    },
    {
      title: "Half and full height",
      note: "Pull the small bar up or down with a finger, or press it.",
      screen: { title: "A sheet at half height", height: 30, room: true, opens: "#places" },
      code: `<button class="btn" command="show-modal" commandfor="places">Places</button>

<dialog class="sheet [[sheet-medium]]" id="places" aria-labelledby="places-title" closedby="any">
  <span class="[[sheet-grabber]]" aria-hidden="true"></span>
  <div class="sheet-header">
    <div>
      <button class="btn btn-soft btn-circle" command="close" commandfor="places" aria-label="Close">{{close}}</button>
    </div>
    <h2 class="sheet-title" id="places-title">Places</h2>
  </div>
  <div class="sheet-body">
    <ul class="list">
${row("home", "Home")}
${row("camera", "The old bridge")}
${row("leaf", "The garden")}
${row("music", "The concert hall")}
${row("book", "The library")}
    </ul>
  </div>
</dialog>`,
    },
    {
      title: "With header buttons",
      note: "Cancel at the start, the main action at the end.",
      screen: {
        title: "A sheet with two buttons in its header",
        height: 24,
        room: true,
        opens: "#profile",
      },
      code: `<button class="btn" command="show-modal" commandfor="profile">Edit your profile</button>

<dialog class="sheet" id="profile" aria-labelledby="profile-title">
  <div class="sheet-header">
    <div>
      [[<button class="btn btn-soft btn-pill" command="close" commandfor="profile">Cancel</button>]]
    </div>
    <h2 class="sheet-title" id="profile-title">Profile</h2>
    <div>
      [[<button class="btn btn-primary btn-pill" type="submit" form="profile-form">Done</button>]]
    </div>
  </div>
  <form class="sheet-body" id="profile-form" method="dialog">
    <div class="field">
      <label class="field-label" for="name">Name</label>
      <input class="input" id="name" value="Mina Rahimi" />
    </div>
  </form>
</dialog>`,
    },
    {
      title: "A list of actions",
      formerly: ["action-sheets"],
      note: "When one more choice is needed. What throws something away stands first, Cancel last.",
      screen: { title: "A sheet with three choices", height: 26, room: true, opens: "#draft" },
      code: `<button class="btn" command="show-modal" commandfor="draft">Close the message</button>

<dialog class="sheet [[sheet-actions]]" id="draft" aria-labelledby="draft-title" closedby="any">
  <form class="sheet-body" method="dialog">
    <h2 class="sheet-title" id="draft-title">Save this draft?</h2>
    <p>You can go on with it later.</p>
    <button class="btn btn-soft btn-error" value="delete">Delete the draft</button>
    <button class="btn btn-soft btn-primary" value="save">Save the draft</button>
    <button class="btn btn-soft" value="cancel" [[autofocus]]>Cancel</button>
  </form>
</dialog>`,
    },
  ],
  classes: [
    ["Parts", "sheet-grabber sheet-header sheet-title sheet-body"],
    ["Height", "sheet-medium sheet-expanded"],
    ["Kind", "sheet-actions"],
  ],
  rows: [
    {
      title: "Pull it with a finger",
      text: "This script adds the pull. Without it the sheet opens, closes and scrolls all the same.",
      code: `import { sheet } from "@abgin/ui/sheet";

sheet.mount(document);`,
    },
    {
      title: "Which button was it?",
      text: "The value of the button people press is the answer.",
      code: `const draft = document.getElementById("draft");

draft.addEventListener("submit", ({ submitter }) => {
  if (submitter.value === "save") saveDraft();
});`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-sheet-bg", "The fill"],
        ["--ab-sheet-radius", "The corners"],
        ["--ab-sheet-inset", "The space to the edges of the screen"],
        ["--ab-sheet-medium", "The half height"],
        ["--ab-sheet-size", "The widest it gets"],
        ["--ab-sheet-padding", "The space inside"],
        ["--ab-sheet-wide", "How wide a list of actions is on a wide screen"],
        ["--ab-sheet-scrim", "The shade over the page"],
        ["--ab-sheet-top", "What stays free above a full sheet"],
        ["--ab-sheet-shadow", "The shadow"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give it a name with aria-labelledby, and a button that closes it. Not everybody can pull.",
        "The small bar becomes a button, so the keyboard can change the height too.",
        "Escape closes it, and the focus goes back to the button that opened it.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The close button stands on the right and the main action on the left.",
    },
  ],
};
