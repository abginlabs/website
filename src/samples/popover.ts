import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const small = (
  id: string,
  text: string,
  names = "",
  place = "",
) => `<button class="btn" popovertarget="${id}">${text}</button>
<div class="popover${names}" popover id="${id}"${place}>
  <p>The garden opens at nine.</p>
</div>`;

export const guide: ComponentGuide = {
  lead: "A small panel next to a button, with something more to read or to do.",
  tile: {
    also: "bubble popup hint",
    size: "small",
    html: `<div class="popover docs-tile-open">Open until sunset.</div>`,
  },
  sheets: ["stack"],
  samples: [
    {
      title: "Basic",
      screen: {
        title: "An open popover under its button",
        height: 11,
        room: true,
        opens: "#hours",
      },
      code: `<button class="btn" [[popovertarget="hours"]]>Opening hours</button>

<div class="[[popover]]" [[popover id="hours"]]>
  <p>The garden is open every day from nine until sunset.</p>
</div>`,
    },
    {
      title: "Sizes",
      code: each(sizes, (size) => small(`text-${size}`, sizeNames[size], ` [[popover-${size}]]`)),
    },
    {
      title: "From each side",
      note: "Say the side first, then where it lines up: start, center or end. Without room it opens on the other side.",
      code: [
        small("below", "Below", "", ` [[data-placement="block-end center"]]`),
        small("above", "Above", "", ` [[data-placement="block-start center"]]`),
        small("before", "Before", "", ` [[data-placement="inline-start center"]]`),
        small("after", "After", "", ` [[data-placement="inline-end center"]]`),
      ].join("\n"),
    },
    {
      title: "With a form",
      screen: { title: "A small form in a popover", height: 16, room: true, opens: "#rename" },
      code: `<button class="btn" popovertarget="rename">Rename</button>

<div class="popover" popover id="rename" [[role="dialog" aria-label="Rename"]]>
  <form class="stack">
    <div class="field">
      <label class="field-label" for="title">Name of the album</label>
      <input class="input" id="title" value="Spring in Shiraz" />
    </div>
    <button class="btn btn-primary" type="button" popovertarget="rename">Save</button>
  </form>
</div>`,
    },
  ],
  classes: [["Size", classesOf("popover", sizes)]],
  rows: [
    {
      title: "Popover, dropdown or tooltip?",
      points: [
        "A popover for a few words or a small form.",
        "A dropdown for a list of commands or links.",
        "A tooltip for the name of a button. It opens by itself and holds only text.",
      ],
    },
    {
      title: "Older browsers",
      text: "The browser opens and places it by itself. This script does it where a browser can’t yet.",
      code: `import { popover } from "@abgin/ui/popover";

popover.mount(document);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-popover-bg", "The fill"],
        ["--ab-popover-fg", "The text"],
        ["--ab-popover-border", "The line around it"],
        ["--ab-popover-shadow", "The shadow"],
        ["--ab-popover-radius", "The corners"],
        ["--ab-popover-padding", "The space inside"],
        ["--ab-popover-max-size", "The widest it gets"],
        ["--ab-popover-offset", "The space between the button and the panel"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "With a form or a button inside, give it a role and a name.",
        "The Tab key goes from the button into the panel. Escape closes it.",
        "The focus stays on the button. With autofocus inside, it moves there.",
      ],
    },
    {
      title: "Right-to-left",
      text: "Start and end change sides. There is nothing to set.",
    },
  ],
};
