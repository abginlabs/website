import type { ComponentGuide, Screen } from "../lib/docs/sample";

/** The screen of a small laptop. */
const laptop: Screen = { title: "An app with a sidebar", width: 56, height: 27, plain: true };

const item = (icon: string, label: string, current = "") =>
  `    <li><a class="sidebar-item" href="/${label.toLowerCase()}"${current}>{{${icon}.icon}}<span class="sidebar-label">${label}</span></a></li>`;

const menu = `  <ul class="sidebar-menu">
${item("home", "Today", ' aria-current="page"')}
${item("calendar", "Calendar")}
${item("folder", "Projects")}
  </ul>`;

const sidebar = (extra = "", inside = menu) =>
  `<nav class="sidebar sidebar-floating [[shell-sidebar]]${extra}" id="menu" aria-label="Main" [[popover]]>
${inside}
  </nav>`;

const opener = `<button class="btn btn-ghost btn-square [[shell-toggle]]" [[popovertarget="menu"]] aria-label="Menu">{{menu}}</button>`;

export const guide: ComponentGuide = {
  lead: "The page of an app: a sidebar, the content, and a column at the end. On a phone the sidebar slides in.",
  tile: {
    also: "app layout sidebar drawer",
    size: "tiny",
    html: `<div class="docs-tile-shell">
  <nav class="sidebar sidebar-floating">
    <ul class="sidebar-menu">
      <li><a class="sidebar-item" href="/today" aria-current="page">{{home.icon}}<span class="sidebar-label">Today</span></a></li>
      <li><a class="sidebar-item" href="/calendar">{{calendar.icon}}<span class="sidebar-label">Calendar</span></a></li>
      <li><a class="sidebar-item" href="/projects">{{folder.icon}}<span class="sidebar-label">Projects</span></a></li>
    </ul>
  </nav>
  <div class="card"></div>
</div>`,
  },
  sheets: ["shell", "sidebar", "list"],
  samples: [
    {
      title: "Basic",
      note: "The panels stay in view while the content scrolls.",
      screen: laptop,
      code: `<div class="[[shell shell-inset]]">
  ${sidebar()}
  <div class="[[shell-main]]">
    <main>
      <h1>Today</h1>
      <p>Three tasks are waiting.</p>
    </main>
  </div>
</div>`,
    },
    {
      title: "With a header",
      note: "The menu button shows only where the sidebar has no room.",
      screen: laptop,
      code: `<div class="shell shell-inset">
  ${sidebar()}
  <div class="shell-main">
    <header class="[[shell-header]]">
      ${opener}
      <h1>Today</h1>
    </header>
    <main>
      <p>Three tasks are waiting.</p>
    </main>
  </div>
</div>`,
    },
    {
      title: "Sidebar as a small rail",
      note: "The button in the sidebar opens it again. The content takes the room that is left.",
      screen: laptop,
      code: `<div class="shell shell-inset">
  ${sidebar(
    " [[sidebar-collapsed]]",
    `  <div class="sidebar-header">
      <button class="btn btn-ghost btn-square btn-sm [[sidebar-toggle]]" aria-label="Collapse sidebar">{{arrow-left.icon icon-flip}}</button>
    </div>
${menu}`,
  )}
  <div class="shell-main">
    <main>
      <h1>Today</h1>
      <p>Three tasks are waiting.</p>
    </main>
  </div>
</div>`,
    },
    {
      title: "With a second column",
      note: "It shows on screens of 72rem and wider.",
      screen: {
        title: "An app with a sidebar and a second column",
        width: 76,
        height: 32,
        plain: true,
      },
      code: `<div class="shell shell-inset">
  ${sidebar()}
  <div class="shell-main">
    <main>
      <h1>Today</h1>
      <p>Three tasks are waiting.</p>
    </main>
  </div>
  <aside class="[[shell-aside]]" aria-label="People">
    <h2>People</h2>
    <p>Mina, Navid and Leila are here.</p>
  </aside>
</div>`,
    },
    {
      title: "On a phone",
      note: "The same code. The sidebar slides in from the menu button.",
      screen: { title: "The same app on a phone", height: 26, plain: true, opens: "#menu" },
      code: `<div class="shell shell-inset">
  ${sidebar()}
  <div class="shell-main">
    <header class="shell-header">
      ${opener}
      <h1>Today</h1>
    </header>
    <main>
      <p>Three tasks are waiting.</p>
    </main>
  </div>
</div>`,
    },
  ],
  classes: [
    ["Parts", "shell-sidebar shell-main shell-header shell-aside shell-toggle"],
    ["Space around the panels", "shell-inset"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        [
          "--ab-shell-height",
          "The height, the whole screen at first. A fixed one puts the shell in a part of a page",
        ],
        ["--ab-shell-gap", "The space around the panels"],
        ["--ab-shell-aside-width", "The width of the column at the end"],
        ["--ab-shell-scrim", "The shade behind the sidebar on a phone"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Keep one main element in the shell, and name the sidebar and the column at the end.",
        "The menu button needs a name, such as “Menu”. The browser says if the sidebar is open.",
        "Escape or a press outside closes the sidebar on a phone, and the focus goes back to the button.",
        "Screen readers and the Tab key follow the order of the code: sidebar, content, column.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The sidebar stands on the right and slides in from there. The other column stands on the left.",
    },
  ],
};
