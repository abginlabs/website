import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const letter = (name: string, mark: string, pressed = false) =>
  `<button class="btn btn-ghost btn-square" aria-pressed="${pressed}" aria-label="${name}">${mark}</button>`;
const icon = (name: string, drawing: string) =>
  `<button class="btn btn-ghost btn-square" aria-label="${name}">{{${drawing}}}</button>`;

export const guide: ComponentGuide = {
  lead: "Buttons that work on the same thing, in one bar.",
  tile: {
    also: "buttons bar actions",
    size: "small",
  },
  sheets: ["icon"],
  samples: [
    {
      title: "Basic",
      note: "It is one stop for the Tab key, and the arrow keys move in it.",
      code: `<div class="[[toolbar]]" [[role="toolbar"]] aria-label="Text">
  ${letter("Bold", "<b>B</b>", true)}
  ${letter("Italic", "<i>I</i>")}
  ${letter("Underline", "<u>U</u>")}
</div>`,
    },
    {
      title: "Sizes",
      note: "The buttons take the size of the bar.",
      wide: true,
      code: each(
        sizes,
        (
          size,
        ) => `<div class="toolbar [[toolbar-${size}]]" role="toolbar" aria-label="${sizeNames[size]}">
  ${letter("Bold", "<b>B</b>")}
  ${letter("Italic", "<i>I</i>")}
  <button class="btn btn-ghost">${sizeNames[size]}</button>
</div>`,
      ),
    },
    {
      title: "Groups of buttons",
      code: `<div class="toolbar" role="toolbar" aria-label="Editor">
  <div [[role="group"]] aria-label="Style">
    ${letter("Bold", "<b>B</b>", true)}
    ${letter("Italic", "<i>I</i>")}
  </div>
  <div [[role="separator"]] aria-orientation="vertical"></div>
  <div [[role="group"]] aria-label="Add">
    ${icon("Picture", "image")}
    ${icon("Music", "music")}
  </div>
</div>`,
    },
    {
      title: "With a menu",
      code: `<div class="toolbar" role="toolbar" aria-label="Photo">
  ${icon("Like", "heart")}
  ${icon("Share", "share")}
  <div class="[[dropdown]]">
    <button class="btn btn-ghost" [[popovertarget="more"]] aria-haspopup="menu">More</button>
    <div class="[[dropdown-menu]]" [[popover id="more"]] role="menu" aria-label="More">
      <ul class="menu" role="none">
        <li role="none"><button class="menu-item" role="menuitem">{{copy.icon}}Copy</button></li>
        <li role="none"><button class="menu-item" role="menuitem">{{trash.icon}}Delete</button></li>
      </ul>
    </div>
  </div>
</div>`,
    },
  ],
  classes: [["Size", classesOf("toolbar", sizes)]],
  rows: [
    {
      title: "One under the other",
      text: 'aria-orientation="vertical" makes a column, and the up and down keys move in it.',
    },
    {
      title: "Customize",
      settings: [
        ["--ab-toolbar-gap", "The space between the buttons"],
        ["--ab-toolbar-padding", "The space inside"],
        ["--ab-toolbar-bg", "The fill"],
        ["--ab-toolbar-border", "The line around it"],
        ["--ab-toolbar-shadow", "The shadow"],
        ["--ab-toolbar-radius", "The corners"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the bar, and each group in it.",
        "A button that stays on needs aria-pressed.",
        "Take it for three buttons or more. Fewer don’t need a bar.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first button stands on the right, and the arrow keys follow.",
    },
  ],
};
