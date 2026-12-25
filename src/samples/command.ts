import type { ComponentGuide } from "../lib/docs/sample";

const palette = (
  id: string,
  list: string,
  empty = "Nothing found",
) => `<dialog class="command" id="${id}" aria-label="Go to" closedby="any">
  <input class="command-input" type="search" placeholder="Search" aria-label="Search" />
  <div class="command-list">
${list}
  </div>
  <p class="command-empty">${empty}</p>
</dialog>`;

const opener = (id: string) =>
  `<button class="btn" command="show-modal" commandfor="${id}">Search <kbd class="kbd">⌘K</kbd></button>`;

const link = (icon: string, text: string, more = "") =>
  `        <li><a class="command-item" href="/${icon}">{{${icon}.icon}}${text}${more}</a></li>`;

const screen = { width: 46, tall: true, room: true } as const;

export const guide: ComponentGuide = {
  name: "Command palette",
  lead: "Type a few letters, and go to any page or do anything in an app.",
  tile: {
    also: "palette search spotlight shortcut",
    size: "small",
    html: `<div class="command docs-tile-open">
  <input class="command-input" placeholder="Search" />
  <div class="command-list">
    <ul>
      <li><a class="command-item" href="/orders">Orders</a></li>
      <li><a class="command-item" href="/customers">Customers</a></li>
    </ul>
  </div>
</div>`,
  },
  sheets: ["command", "kbd", "icon"],
  samples: [
    {
      title: "Basic",
      note: "⌘K opens it on a Mac, and Ctrl and K everywhere else.",
      screen: { ...screen, title: "An open command palette", height: 20, opens: "#pages" },
      code: `<button class="btn" [[command="show-modal" commandfor="pages"]]>Search <kbd class="kbd">⌘K</kbd></button>

<dialog class="[[command]]" id="pages" aria-label="Go to" closedby="any">
  <input class="[[command-input]]" type="search" placeholder="Search" aria-label="Search" />
  <div class="[[command-list]]">
    <ul>
      <li><a class="[[command-item]]" href="/orders">Orders</a></li>
      <li><a class="[[command-item]]" href="/customers">Customers</a></li>
      <li><a class="[[command-item]]" href="/invoices">Invoices</a></li>
    </ul>
  </div>
  <p class="[[command-empty]]">Nothing found</p>
</dialog>`,
    },
    {
      title: "In groups",
      note: "Words in a small element say more about a row, in gray.",
      screen: {
        ...screen,
        title: "A command palette with two groups",
        height: 27,
        opens: "#groups",
      },
      code: `${opener("groups")}

${palette(
  "groups",
  `    <section class="[[command-group]]" aria-labelledby="go-to">
      <h2 id="go-to">Pages</h2>
      <ul>
${link("home", "Home")}
${link("mail", "Messages", " [[<small>3 new</small>]]")}
      </ul>
    </section>
    <section class="[[command-group]]" aria-labelledby="people">
      <h2 id="people">Albums</h2>
      <ul>
${link("image", "Spring in Shiraz")}
${link("camera", "The old bridge")}
      </ul>
    </section>`,
)}`,
    },
    {
      title: "With shortcuts",
      note: "data-keywords holds other words people may type.",
      screen: {
        ...screen,
        title: "A command palette with shortcuts",
        height: 21,
        opens: "#actions",
      },
      code: `${opener("actions")}

${palette(
  "actions",
  `    <ul>
      <li><button class="command-item">{{plus.icon}}New album [[<kbd class="kbd command-kbd">N</kbd>]]</button></li>
      <li><button class="command-item">{{share.icon}}Share <kbd class="kbd command-kbd">S</kbd></button></li>
      <li><button class="command-item" [[data-keywords="theme night"]]>{{moon.icon}}Dark mode <kbd class="kbd command-kbd">D</kbd></button></li>
    </ul>`,
)}`,
    },
    {
      title: "Nothing found",
      note: "Say what people can try instead.",
      screen: {
        ...screen,
        title: "A command palette that found nothing",
        height: 14,
        opens: "#nothing",
      },
      code: `${opener("nothing")}

${palette(
  "nothing",
  `    <ul>
      <li><a class="command-item" href="/orders">Orders</a></li>
      <li><a class="command-item" href="/customers">Customers</a></li>
    </ul>`,
  "[[Nothing found. Try the name of a page.]]",
)}`,
    },
  ],
  classes: [
    ["Parts", "command-input command-list command-group command-item command-kbd command-empty"],
  ],
  rows: [
    {
      title: "The script",
      text: "It searches, marks the best row, and opens the palette with the keys.",
      code: `import { command } from "@abgin/ui/command";

command.mount(document.querySelector(".command"));`,
    },
    {
      title: "Other keys",
      text: "Name them on the dialog. With more than one palette on a page, let only one of them listen.",
      code: `<dialog class="command" aria-keyshortcuts="Control+K Meta+K /">…</dialog>
<dialog class="command" data-shortcut="none">…</dialog>`,
    },
    {
      title: "Thousands of rows",
      text: "The script searches what is in the page. Fetch the matches while people type, and put them in the list. It follows.",
    },
    {
      title: "Customize",
      settings: [
        ["--ab-command-size", "The width"],
        ["--ab-command-offset", "How far from the top it stands"],
        ["--ab-command-max-block", "The tallest the list gets"],
        ["--ab-command-padding", "The space around the list"],
        ["--ab-command-font-size", "The size of the rows"],
        ["--ab-command-input-size", "The size of what people type"],
        ["--ab-command-bg", "The fill"],
        ["--ab-command-border", "The line around it"],
        ["--ab-command-shadow", "The shadow"],
        ["--ab-command-radius", "The corners"],
        ["--ab-command-scrim", "The shade over the page"],
        ["--ab-command-active", "The fill of the marked row"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give the dialog and the field a name.",
        "The arrow keys move the mark, and Enter runs it. The focus stays in the field.",
        "Keep the same pages in the menu of your app. Not everybody knows the keys.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The rows start on the right, and the shortcuts stand on the left.",
    },
  ],
};
