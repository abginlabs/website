import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const item = (icon: string, name: string, current = "", more = "") =>
  `    <li><a class="sidebar-item" href="/${name.toLowerCase()}"${current}>{{${icon}.icon}}<span class="sidebar-label">${name}</span>${more}</a></li>`;
const here = ' aria-current="page"';

const three = `  <ul class="sidebar-menu">
${item("home", "Today", here)}
${item("calendar", "Calendar")}
${item("folder", "Projects")}
  </ul>`;

const count = (number: number) =>
  ` <span class="badge badge-sm [[sidebar-badge]]">${number}</span>`;

export const guide: ComponentGuide = {
  lead: "The main links of an app, at its side.",
  tile: {
    also: "side navigation",
    size: "small",
  },
  sheets: ["sidebar", "avatar"],
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<nav class="[[sidebar]]" aria-label="Main">
  <ul class="[[sidebar-menu]]">
    <li><a class="[[sidebar-item]]" href="/today" [[aria-current="page"]]>{{home.icon}}<span class="[[sidebar-label]]">Today</span></a></li>
${item("calendar", "Calendar")}
${item("folder", "Projects")}
  </ul>
</nav>`,
    },
    {
      title: "Colors",
      note: "The color of the page people are on.",
      columns: true,
      code: each(
        colors,
        (color) => `<nav class="sidebar [[sidebar-${color}]]" aria-label="${label(color)}">
  <ul class="sidebar-menu">
${item("home", label(color), here)}
  </ul>
</nav>`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) => `<nav class="sidebar [[sidebar-${size}]]" aria-label="${sizeNames[size]}">
  <ul class="sidebar-menu">
${item("home", sizeNames[size], here)}
${item("calendar", "Calendar")}
  </ul>
</nav>`,
      ),
    },
    {
      title: "With groups",
      note: "A title names a part of the list. A group opens and closes by itself.",
      columns: true,
      code: `<nav class="sidebar" aria-label="Library">
  <h3 class="[[sidebar-title]]">Library</h3>
  <ul class="sidebar-menu">
${item("music", "Songs", here)}
    <li>
      <details class="[[sidebar-group]]" open>
        <summary class="sidebar-item">{{folder.icon}}<span class="sidebar-label">Playlists</span></summary>
        <ul class="sidebar-menu">
          <li><a class="sidebar-item" href="/morning"><span class="sidebar-label">Morning</span></a></li>
          <li><a class="sidebar-item" href="/rain"><span class="sidebar-label">Rain</span></a></li>
        </ul>
      </details>
    </li>
  </ul>
</nav>`,
    },
    {
      title: "With counts",
      columns: true,
      code: `<nav class="sidebar" aria-label="Mail">
  <ul class="sidebar-menu">
${item("mail", "Inbox", here, count(12))}
${item("file", "Drafts", "", count(3))}
${item("trash", "Trash")}
  </ul>
</nav>`,
    },
    {
      title: "With a header and a footer",
      note: "One main button at most, for what people start most often.",
      columns: true,
      code: `<nav class="sidebar" aria-label="Studio">
  <div class="[[sidebar-header]]">
    <a class="[[sidebar-brand]]" href="/">{{leaf}}<span class="sidebar-label">Cove <small>Studio</small></span></a>
  </div>
  <a class="btn btn-primary [[sidebar-action]]" href="/new">{{plus.icon}}<span class="sidebar-label">New project</span></a>
${three}
  <div class="[[sidebar-footer]]">
    <a class="sidebar-item" href="/mina"><span class="avatar avatar-xs" aria-hidden="true">MR</span><span class="sidebar-label">Mina Rahimi</span></a>
  </div>
</nav>`,
    },
    {
      title: "As a small rail",
      note: "Press the arrows. In the rail a name shows beside its icon when people point at it.",
      columns: true,
      code: `<nav class="sidebar [[sidebar-collapsed]]" id="rail" aria-label="Rail" [[data-persist="rail"]]>
  <div class="sidebar-header">
    <button class="btn btn-ghost btn-square btn-sm [[sidebar-toggle]]" aria-label="Collapse sidebar">{{arrow-left.icon}}</button>
  </div>
${three}
</nav>`,
      live: `<nav class="sidebar sidebar-collapsed" id="rail" aria-label="Rail">
  <div class="sidebar-header">
    <button class="btn btn-ghost btn-square btn-sm sidebar-toggle" aria-label="Collapse sidebar">{{arrow-left.icon}}</button>
  </div>
${three}
</nav>`,
    },
    {
      title: "Floating",
      note: "Away from the edges, with round corners. The best shape for Glass.",
      columns: true,
      code: `<nav class="sidebar [[sidebar-floating]]" aria-label="Floating">
${three}
</nav>`,
    },
  ],
  classes: [
    ["Parts of a row", "sidebar-item sidebar-label sidebar-badge"],
    ["Around the rows", "sidebar-menu"],
    [
      "Parts",
      "sidebar-header sidebar-brand sidebar-toggle sidebar-action sidebar-title sidebar-group sidebar-footer",
    ],
    ["Place", "sidebar-floating sidebar-sticky sidebar-collapsed"],
    ["Color", classesOf("sidebar", colors)],
    ["Size", classesOf("sidebar", sizes)],
  ],
  rows: [
    {
      title: "On a phone",
      text: "In an application shell it slides in from a menu button.",
    },
    {
      title: "From your own code",
      text: "data-persist keeps the choice for the next visit. The sidebar tells you when it changes.",
      code: `import { setCollapsed } from "@abgin/ui/sidebar";

setCollapsed(sidebar, true);
sidebar.addEventListener("abgin:sidebar", ({ detail }) => console.log(detail.collapsed));`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-sidebar-width", "The width when it is open"],
        ["--ab-sidebar-rail-width", "The width of the rail"],
        ["--ab-sidebar-inset", "The space inside"],
        ["--ab-sidebar-gap", "The space between rows"],
        ["--ab-sidebar-height", "The height of a row"],
        ["--ab-sidebar-font-size", "The size of the text"],
        ["--ab-sidebar-icon-size", "The size of the icons"],
        ["--ab-sidebar-brand-size", "The size of the logo"],
        ["--ab-sidebar-radius", "The corners of the panel"],
        ["--ab-sidebar-item-radius", "The corners of a row"],
        ["--ab-sidebar-bg", "The fill"],
        ["--ab-sidebar-fg", "The text"],
        ["--ab-sidebar-muted", "The quiet text"],
        ["--ab-sidebar-border", "The line at its side"],
        ["--ab-sidebar-shadow", "The shadow"],
        ["--ab-sidebar-color", "The color of the page people are on"],
        ["--ab-sidebar-current-bg", "The fill of that row"],
        ["--ab-sidebar-current-fg", "The text of that row"],
        ["--ab-sidebar-badge-margin", "Set it to auto, and the counts go to the end of the row"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        'Name the nav, such as “Main”, and mark this page with aria-current="page".',
        "In the rail the names are still read, so every row keeps its label.",
        "The button needs a name, such as “Collapse sidebar”.",
      ],
    },
    {
      title: "Right-to-left",
      text: "Put it first in its row, and the whole layout turns around.",
    },
  ],
};
