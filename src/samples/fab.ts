import type { ComponentGuide, Screen } from "../lib/docs/sample";

const screen: Screen = { title: "A small screen with a floating button", height: 11 };
/** The same screen with the actions open, as tall as they need. */
const opened = (height: number): Screen => ({ ...screen, opens: "#create", height });

const opener = (extra: string) =>
  `<button class="btn btn-primary btn-circle btn-xl fab${extra}" popovertarget="create" aria-label="Create">
  <span class="fab-icon">{{plus.icon}}</span>
</button>`;

const round = (icon: string, label: string) =>
  `  <button class="btn btn-circle btn-lg fab-action" popovertarget="create">
    {{${icon}}}<span class="fab-label">${label}</span>
  </button>`;

const dial = (actions: string) =>
  `<div class="fab-dial" id="create" popover role="group" aria-label="Create">
${actions}
</div>`;

const circle = [round("camera", "Photo"), round("text", "Note"), round("file", "File")].join("\n");
const words = `  <button class="btn btn-ghost fab-action" popovertarget="create">{{camera}}Photo</button>
  <button class="btn btn-ghost fab-action" popovertarget="create">{{text}}Note</button>
  <button class="btn btn-ghost fab-action" popovertarget="create">{{file}}File</button>`;

export const guide: ComponentGuide = {
  lead: "The main action of a screen, always in reach. Best on phones.",
  tile: {
    also: "floating action button",
    html: `<button class="btn btn-primary btn-circle btn-xl">{{plus}}</button>`,
  },
  sheets: ["fab", "fab-openings"],
  samples: [
    {
      title: "Basic",
      screen,
      code: `<button class="btn btn-primary btn-circle btn-xl [[fab]]" aria-label="New note">{{plus}}</button>`,
    },
    {
      title: "With a label",
      screen,
      code: `<button class="btn btn-primary btn-pill btn-lg [[fab]]">{{edit}}[[New note]]</button>`,
    },
    {
      title: "Several actions",
      formerly: ["a-speed-dial"],
      note: "The browser opens and closes it. There is no script.",
      screen: opened(18),
      code: `<button class="btn btn-primary btn-circle btn-xl fab" [[popovertarget="create"]] aria-label="Create">
  <span class="[[fab-icon]]">{{plus.icon}}</span>
</button>
<div class="[[fab-dial]]" id="create" [[popover]] role="group" aria-label="Create">
  <button class="btn [[fab-action]]" popovertarget="create">{{camera}}Photo</button>
  <button class="btn [[fab-action]]" popovertarget="create">{{text}}Note</button>
  <button class="btn [[fab-action]]" popovertarget="create">{{file}}File</button>
</div>`,
    },
    {
      title: "On a quarter circle",
      note: "Point at an action, or move to it with the keyboard, to see its name.",
      screen: opened(15),
      code: opener(" [[fab-quarter]]") + "\n" + dial(circle),
    },
    {
      title: "On a half circle",
      screen: opened(15),
      code: opener(" [[fab-half]]") + "\n" + dial(circle),
    },
    {
      title: "In a row",
      screen: opened(11),
      code: opener(" [[fab-row]]") + "\n" + dial(circle),
    },
    {
      title: "Grow into a panel",
      screen: opened(15),
      code: opener(" [[fab-morph]]") + "\n" + dial(words),
    },
    {
      title: "On the other side",
      screen,
      code: `<button class="btn btn-primary btn-circle btn-xl fab [[fab-start]]" aria-label="New note">{{plus}}</button>`,
    },
  ],
  classes: [
    ["Side", "fab-start"],
    ["Actions", "fab-icon fab-dial fab-action fab-label fab-close fab-main"],
    ["Opening", "fab-quarter fab-half fab-row fab-morph"],
  ],
  rows: [
    {
      title: "Customize",
      text: "Its color, size and shape are those of the button.",
      settings: [
        ["--ab-fab-margin", "The space to the side of the screen"],
        ["--ab-fab-bottom", "The space to the bottom. A fixed tab bar lifts the button by itself"],
        ["--ab-fab-shadow", "The shadow under the button"],
        ["--ab-fab-action-shadow", "The shadow under each action"],
        ["--ab-fab-dial-size", "The size of the button that opens the actions, 56px at first"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "A button with only an icon needs a name, such as “New note”.",
        "Put it after the main content, where it comes in the reading order.",
        "Leave room at the end of the page, about 88 pixels, so it never covers the last row.",
        "Escape closes the actions, and the focus goes back to the button.",
        "Two to five actions fit. For more, open a sheet.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The button moves to the bottom left corner, and the actions open to the right.",
    },
  ],
};
