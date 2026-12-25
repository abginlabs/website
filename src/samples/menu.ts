import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A list of places to go, or of things to do.",
  tile: {
    also: "navigation list",
    size: "small",
  },
  sheets: ["icon"],
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<nav aria-label="Account">
  <ul class="[[menu]]">
    <li><a class="[[menu-item]]" href="/profile" [[aria-current="page"]]>Profile</a></li>
    <li><a class="menu-item" href="/orders">Orders</a></li>
    <li><a class="menu-item" href="/settings">Settings</a></li>
  </ul>
</nav>`,
    },
    {
      title: "Colors",
      note: "The color of the page people are on.",
      columns: true,
      code: each(
        colors,
        (color) => `<ul class="menu [[menu-${color}]]">
  <li><a class="menu-item" href="/${color}" aria-current="page">${label(color)}</a></li>
</ul>`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) => `<ul class="menu [[menu-${size}]]">
  <li><a class="menu-item" href="/one">${sizeNames[size]}</a></li>
  <li><a class="menu-item" href="/two">Orders</a></li>
</ul>`,
      ),
    },
    {
      title: "With icons",
      columns: true,
      code: `<nav aria-label="Mail">
  <ul class="menu">
    <li><a class="menu-item" href="/inbox" aria-current="page">{{mail.icon}}Inbox</a></li>
    <li><a class="menu-item" href="/calendar">{{calendar.icon}}Calendar</a></li>
    <li><a class="menu-item" href="/trash">{{trash.icon}}Trash</a></li>
  </ul>
</nav>`,
    },
    {
      title: "Groups that open",
      formerly: ["expandable-navigation"],
      note: "The browser opens and closes them. No script is needed.",
      columns: true,
      code: `<nav aria-label="Documentation">
  <ul class="menu">
    <li><a class="menu-item" href="/start">Get started</a></li>
    <li>
      <[[details]] open>
        <[[summary]] class="menu-item">Components</summary>
        <ul class="menu">
          <li><a class="menu-item" href="/button" aria-current="page">Button</a></li>
          <li><a class="menu-item" href="/card">Card</a></li>
        </ul>
      </details>
    </li>
  </ul>
</nav>`,
    },
    {
      title: "Commands of an app",
      note: "It is one stop for the Tab key, and the arrow keys move in it.",
      columns: true,
      code: `<ul class="menu" [[role="menu"]] aria-label="View">
  <li role="none"><button class="menu-item" [[role="menuitem"]]>Zoom in</button></li>
  <li role="none"><button class="menu-item" [[role="menuitem"]]>Zoom out</button></li>
  <li [[role="separator"]]></li>
  <li role="none"><button class="menu-item" [[role="menuitemcheckbox"]] aria-checked="true">Grid</button></li>
  <li role="none"><button class="menu-item" role="menuitem" aria-disabled="true">Split</button></li>
</ul>`,
    },
  ],
  classes: [
    ["Parts", "menu-item"],
    ["Color", classesOf("menu", colors)],
    ["Size", classesOf("menu", sizes)],
  ],
  rows: [
    {
      title: "Keys for commands",
      text: "In a dropdown it has them already. For a menu that stands somewhere else, start them yourself.",
      code: `import { createScope } from "@abgin/core/lifecycle";
import { menuNavigation } from "@abgin/ui/menu";

menuNavigation(document.querySelector("[role=menu]"), createScope(), { onLeave() {} });`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-menu-color", "The color of the page people are on"],
        ["--ab-menu-height", "The height of an item"],
        ["--ab-menu-padding", "The space at each end of an item"],
        ["--ab-menu-font-size", "The size of the text"],
        ["--ab-menu-inset", "The space between the edge and the items"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        'Put links in a nav with a name, and mark this page with aria-current="page".',
        'Take role="menu" only for commands, never for links.',
        'aria-disabled="true" keeps an item in the list, so people know it exists.',
      ],
    },
    {
      title: "Right-to-left",
      text: "Groups stand in from the right, and the arrow of a closed group points left.",
    },
  ],
};
