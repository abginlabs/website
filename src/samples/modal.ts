import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A box above the page. People answer it before they go on.",
  tile: {
    also: "dialog popup",
    size: "tiny",
    html: `<div class="modal-box docs-tile-open">
  <h3 class="modal-title">House rules</h3>
  <p>The garden closes at sunset.</p>
  <div class="modal-actions"><button class="btn btn-primary">Got it</button></div>
</div>`,
  },
  samples: [
    {
      title: "Basic",
      screen: {
        title: "A modal above the page",
        width: 46,
        height: 20,
        room: true,
        opens: "#rules",
      },
      code: `<button class="btn" [[command="show-modal" commandfor="rules"]]>House rules</button>

<dialog class="[[modal]]" id="rules" aria-labelledby="rules-title" closedby="any">
  <form class="[[modal-box]]" method="dialog">
    <h2 class="[[modal-title]]" id="rules-title">House rules</h2>
    <p>Breakfast is from seven to ten. The garden closes at sunset.</p>
    <div class="[[modal-actions]]">
      <button class="btn btn-primary">Got it</button>
    </div>
  </form>
</dialog>`,
    },
    {
      title: "Sizes",
      code: each(
        sizes,
        (
          size,
        ) => `<button class="btn" command="show-modal" commandfor="size-${size}">${sizeNames[size]}</button>
<dialog class="modal [[modal-${size}]]" id="size-${size}" aria-labelledby="title-${size}" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="title-${size}">${sizeNames[size]}</h2>
    <p>The box gets wider, and never wider than the screen.</p>
    <div class="modal-actions"><button class="btn">Close</button></div>
  </form>
</dialog>`,
      ),
    },
    {
      title: "A question before deleting",
      formerly: ["alerts"],
      note: "Start on the safe answer, so Enter never deletes by accident.",
      screen: {
        title: "A question on a phone",
        height: 22,
        room: true,
        opens: "#delete",
      },
      code: `<button class="btn btn-soft btn-error" command="show-modal" commandfor="delete">Delete the photo</button>

<dialog class="modal [[modal-alert]]" id="delete" [[role="alertdialog"]] aria-labelledby="delete-title" aria-describedby="delete-text">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="delete-title">Delete this photo?</h2>
    <p id="delete-text">It goes from all your devices.</p>
    <div class="modal-actions">
      <button class="btn btn-soft" value="cancel" [[autofocus]]>Cancel</button>
      <button class="btn btn-soft btn-error" value="delete">Delete</button>
    </div>
  </form>
</dialog>`,
    },
    {
      title: "A long text",
      note: "Only the text scrolls. The title and the buttons stay where they are.",
      screen: {
        title: "A modal with a long text",
        width: 46,
        height: 24,
        tall: true,
        room: true,
        opens: "#terms",
      },
      code: `<button class="btn" command="show-modal" commandfor="terms">Read the terms</button>

<dialog class="modal" id="terms" aria-labelledby="terms-title">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="terms-title">Before you book</h2>
    <div class="[[modal-body]]">
      <p>Your room is ready from three in the afternoon. If you come earlier, leave your bags with us and see the garden.</p>
      <p>You can change the day until one week before. After that we keep the price of the first night.</p>
      <p>Children under six sleep free. Tell us how many beds you need, and we put them in the room.</p>
      <p>Dogs are welcome in the two rooms next to the garden. They are quiet, and so is the street.</p>
      <p>Bicycles stand in the yard. Ask at the desk for the key, and for a map of the old town.</p>
    </div>
    <div class="modal-actions">
      <button class="btn">Not now</button>
      <button class="btn btn-primary">Agree</button>
    </div>
  </form>
</dialog>`,
    },
    {
      title: "With a form",
      screen: {
        title: "A modal with a form",
        width: 46,
        height: 24,
        tall: true,
        room: true,
        opens: "#album",
      },
      code: `<button class="btn" command="show-modal" commandfor="album">New album</button>

<dialog class="modal modal-sm" id="album" aria-labelledby="album-title">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="album-title">New album</h2>
    <div class="[[field]]">
      <label class="field-label" for="name">Name</label>
      <input class="input" id="name" required />
    </div>
    <div class="modal-actions">
      <button class="btn" value="cancel" [[formnovalidate]]>Cancel</button>
      <button class="btn btn-primary" value="create">Create</button>
    </div>
  </form>
</dialog>`,
    },
    {
      title: "Full screen on a phone",
      note: "On a wider screen it is a box again.",
      screen: { title: "A modal that fills a phone", height: 26, room: true, opens: "#profile" },
      code: `<button class="btn" command="show-modal" commandfor="profile">Your profile</button>

<dialog class="modal [[modal-full-phone]]" id="profile" aria-labelledby="profile-title">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="profile-title">Your profile</h2>
    <div class="modal-body">
      <div class="field">
        <label class="field-label" for="full-name">Name</label>
        <input class="input" id="full-name" value="Mina Rahimi" />
      </div>
      <div class="field">
        <label class="field-label" for="city">City</label>
        <input class="input" id="city" value="Shiraz" />
      </div>
    </div>
    <div class="modal-actions">
      <button class="btn">Cancel</button>
      <button class="btn btn-primary">Save</button>
    </div>
  </form>
</dialog>`,
    },
  ],
  classes: [
    ["Parts", "modal-box modal-title modal-body modal-actions"],
    ["Kind", "modal-alert"],
    ["Whole screen", "modal-full modal-full-phone"],
    ["Size", classesOf("modal", sizes)],
  ],
  rows: [
    {
      title: "Which button was it?",
      text: "The value of the button people press is the answer. Escape leaves it empty.",
      code: `const dialog = document.getElementById("delete");

dialog.addEventListener("submit", ({ submitter }) => {
  if (submitter.value === "delete") deletePhoto();
});`,
    },
    {
      title: "Older browsers",
      text: "The browser opens and closes a modal by itself. This script does it where a browser can’t yet, and keeps the page still when its scroll bar goes.",
      code: `import { modal } from "@abgin/ui/modal";

modal.mount(document);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-modal-size", "The width of the box"],
        ["--ab-modal-padding", "The space inside"],
        ["--ab-modal-radius", "The corners"],
        ["--ab-modal-bg", "The fill"],
        ["--ab-modal-border", "The line around it"],
        ["--ab-modal-shadow", "The shadow"],
        ["--ab-modal-scrim", "The shade over the page"],
        ["--ab-modal-rise", "How far the box rises as it opens"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name it with aria-labelledby.",
        "The Tab key stays inside, and Escape closes it. The focus goes back to the button that opened it.",
        "Give every modal a button that closes it.",
        'closedby="any" also closes it with a press outside. Leave that out for a question.',
      ],
    },
    {
      title: "Right-to-left",
      text: "The buttons stand on the left, in the same order. There is nothing to set.",
    },
  ],
};
