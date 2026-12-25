import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "The keyboard, screen readers and people's own settings work from the start. A few things are yours to add.",
  sheets: ["icon"],
  samples: [
    {
      title: "Keyboard",
      note: "Press Tab to get here, then the arrow keys. The ring shows where you are.",
      code: `<div class="toolbar" [[role="toolbar"]] aria-label="Text">
  <button class="btn btn-ghost btn-square" aria-pressed="true" aria-label="Bold"><b>B</b></button>
  <button class="btn btn-ghost btn-square" aria-pressed="false" aria-label="Italic"><i>I</i></button>
  <button class="btn btn-ghost btn-square" aria-pressed="false" aria-label="Underline"><u>U</u></button>
</div>`,
    },
    {
      title: "A name for every icon",
      note: "A picture says nothing to a screen reader.",
      code: `<button class="btn btn-circle" [[aria-label="Delete"]]>{{trash.icon}}</button>
<button class="btn btn-circle" [[aria-label="Share"]]>{{share.icon}}</button>`,
    },
    {
      title: "Say what is wrong",
      note: "A red line is not enough. Say how to put it right.",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="mail">Email</label>
  <input
    class="input"
    id="mail"
    type="email"
    value="sara@"
    [[aria-invalid="true"]]
    [[aria-describedby="mail-error"]]
  />
  <p class="field-error" id="mail-error">Add the part after the @.</p>
</div>`,
    },
    {
      title: "Say what happened",
      note: "Something that changes far from the finger is read aloud too.",
      codeOnly: true,
      code: `<p [[role="status"]]>Saved</p>`,
      next: [
        `import { createScope } from "@abgin/core/lifecycle";
import { [[createAnnouncer]] } from "@abgin/ui/announce";

createAnnouncer(createScope()).announce("Saved");`,
      ],
    },
    {
      title: "Less motion",
      note: "People who ask their device for it get it by themselves. This is for a switch in your own settings.",
      codeOnly: true,
      code: `<html [[data-motion="reduced"]]>`,
    },
    {
      title: "Less transparency",
      note: "The same for Glass and Jelly, which turn solid.",
      codeOnly: true,
      code: `<html [[data-transparency="reduced"]]>`,
    },
  ],
  rows: [
    {
      title: "What Abgin looks after",
      points: [
        "Words stand out from what is behind them, at 4.5 to 1 or more.",
        "What is on, chosen or wrong has a mark, a line or a place, never only a color.",
        "Everything a finger presses has room: 24 pixels with a mouse, 44 on a touch screen.",
        "Pages can be made four times bigger without scrolling to the side.",
        "High contrast settings are followed.",
      ],
    },
    {
      title: "What is left to you",
      points: [
        "Headings in their order, and one title for each page.",
        "A label for each field, and words for each picture.",
        "Your own colors. The theme file checks them for you.",
      ],
    },
    {
      title: "How it is tested",
      text: "The aim is WCAG 2.2, level AA. Every component is checked by itself in Chrome, Edge, Firefox and WebKit, with the keyboard and in both directions. Tests by hand with screen readers are still to come.",
    },
  ],
};
