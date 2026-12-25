import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const item = (text: string, extra = "") =>
  `<li role="none"><button class="menu-item" role="menuitem"${extra}>${text}</button></li>`;

const small = (id: string, text: string, names = "", place = "") => `<div class="dropdown${names}">
  <button class="btn" popovertarget="${id}" aria-haspopup="menu">${text}</button>
  <div class="dropdown-menu" popover id="${id}" role="menu" aria-label="${text}"${place}>
    <ul class="menu" role="none">
      ${item("New")}
      ${item("Open")}
    </ul>
  </div>
</div>`;

export const guide: ComponentGuide = {
  lead: "A button that opens a small menu next to it.",
  tile: {
    also: "menu popup",
    size: "small",
    html: `<div class="docs-tile-lines">
  <button class="btn">File</button>
  <div class="dropdown-menu docs-tile-open">
    <ul class="menu">
      <li><button class="menu-item">New</button></li>
      <li><button class="menu-item">Open</button></li>
    </ul>
  </div>
</div>`,
  },
  sheets: ["icon", "kbd", "stack"],
  samples: [
    {
      title: "Basic",
      screen: { title: "An open menu under its button", height: 14, room: true, opens: "#file" },
      code: `<div class="[[dropdown]]">
  <button class="btn" [[popovertarget="file"]] aria-haspopup="menu">File</button>
  <div class="[[dropdown-menu]]" [[popover id="file"]] role="menu" aria-label="File">
    <ul class="menu" role="none">
      ${item("New")}
      ${item("Open")}
      ${item("Print")}
    </ul>
  </div>
</div>`,
    },
    {
      title: "Sizes",
      code: each(sizes, (size) => small(`menu-${size}`, sizeNames[size], ` [[dropdown-${size}]]`)),
    },
    {
      title: "From each side",
      formerly: ["placement"],
      note: "Say the side first, then where it lines up: start, center or end. Without room it opens on the other side.",
      code: [
        small("below", "Below", "", ` [[data-placement="block-end start"]]`),
        small("above", "Above", "", ` [[data-placement="block-start start"]]`),
        small("before", "Before", "", ` [[data-placement="inline-start start"]]`),
        small("after", "After", "", ` [[data-placement="inline-end start"]]`),
      ].join("\n"),
    },
    {
      title: "With icons and shortcuts",
      screen: { title: "A menu with icons", height: 15, room: true, opens: "#edit" },
      code: `<div class="dropdown">
  <button class="btn" popovertarget="edit" aria-haspopup="menu">Edit</button>
  <div class="dropdown-menu" popover id="edit" role="menu" aria-label="Edit">
    <ul class="menu" role="none">
      ${item(`[[{{copy.icon}}]]Copy <kbd class="kbd" [[style="margin-inline-start: auto"]]>⌘C</kbd>`)}
      ${item(`{{file.icon}}Paste <kbd class="kbd" style="margin-inline-start: auto">⌘V</kbd>`)}
      <li role="separator"></li>
      ${item("{{trash.icon}}Delete")}
    </ul>
  </div>
</div>`,
    },
    {
      title: "A menu in a menu",
      note: "The arrow keys go in and out.",
      screen: {
        title: "A menu that opens another one",
        height: 14,
        room: true,
        opens: "#share, #more",
      },
      code: `<div class="dropdown">
  <button class="btn" popovertarget="share" aria-haspopup="menu">Share</button>
  <div class="dropdown-menu" popover id="share" role="menu" aria-label="Share">
    <ul class="menu" role="none">
      ${item("Copy the link")}
      [[<li role="none">
        <button class="menu-item" role="menuitem" popovertarget="more" aria-haspopup="menu">Send to</button>
        <div class="dropdown-menu" popover id="more" role="menu" aria-label="Send to">
          <ul class="menu" role="none">
            ${item("Mina")}
            ${item("Navid")}
          </ul>
        </div>
      </li>]]
    </ul>
  </div>
</div>`,
    },
    {
      title: "With a form",
      note: "What is inside is not a list of commands, so it has no menu roles.",
      screen: { title: "A small form under its button", height: 16, room: true, opens: "#guests" },
      code: `<div class="dropdown">
  <button class="btn" popovertarget="guests">Guests</button>
  <div class="dropdown-menu" popover id="guests" [[style="padding: var(--ab-gap-group)"]]>
    <form class="stack">
      <div class="field">
        <label class="field-label" for="adults">Adults</label>
        <input class="input" id="adults" type="number" min="1" value="2" />
      </div>
      <button class="btn btn-primary" type="button" popovertarget="guests">Done</button>
    </form>
  </div>
</div>`,
    },
  ],
  classes: [
    ["Parts", "dropdown-menu"],
    ["Size", classesOf("dropdown", sizes)],
  ],
  rows: [
    {
      title: "The script",
      text: "A menu of links needs none. With it, a menu of commands gets its arrow keys, and closes when people choose.",
      code: `import { dropdown } from "@abgin/ui/dropdown";

dropdown.mount(document);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-dropdown-bg", "The fill"],
        ["--ab-dropdown-fg", "The text"],
        ["--ab-dropdown-border", "The line around it"],
        ["--ab-dropdown-shadow", "The shadow"],
        ["--ab-dropdown-radius", "The corners"],
        ["--ab-dropdown-min-size", "The narrowest it gets"],
        ["--ab-dropdown-max-size", "The widest it gets"],
        ["--ab-dropdown-offset", "The space between the button and the menu"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Enter, Space and the down arrow open it at the first item, the up arrow at the last.",
        "Escape closes one menu and goes back to its button.",
        'Take role="menu" only for commands. A list of links or a form does without it.',
      ],
    },
    {
      title: "Right-to-left",
      text: "The menu lines up on the right, and a second menu opens to the left. The arrow keys turn around too.",
    },
  ],
};
