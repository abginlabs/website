import type { ComponentGuide } from "../lib/docs/sample";

const item = (text: string, extra = "") =>
  `    <li role="none"><button class="menu-item" role="menuitem"${extra}>${text}</button></li>`;

const file = (id: string, title: string, menu: string) => `  <li>
    <a class="list-item" id="${id}" href="/files/${id}" [[data-context-menu="${menu}"]]>
      <span class="list-content"><span class="list-title">${title}</span></span>
    </a>
  </li>`;

export const guide: ComponentGuide = {
  lead: "What people can do with one thing, right where it is. A right click opens it, or a long press.",
  tile: {
    also: "right click",
    size: "small",
    html: `<div class="context-menu docs-tile-open">
  <ul class="menu">
    <li><button class="menu-item">Rename</button></li>
    <li><button class="menu-item">Copy</button></li>
    <li><button class="menu-item">Delete</button></li>
  </ul>
</div>`,
  },
  sheets: ["context-menu", "list", "icon"],
  samples: [
    {
      title: "Basic",
      screen: { title: "An open menu under a file", height: 17, room: true, opens: "#plan" },
      code: `<ul class="list" aria-label="Files">
${file("plan", "Trip plan", "file-menu")}
</ul>

<div class="[[context-menu]]" [[popover id="file-menu"]] role="menu" aria-label="File">
  <ul class="menu" role="none">
${item("Rename")}
${item("Copy")}
    <li role="separator"></li>
${item("Delete")}
  </ul>
</div>`,
    },
    {
      title: "Right-click a file",
      note: "Many files can share one menu. It opens where the pointer is.",
      columns: true,
      code: `<ul class="list" aria-label="Trip">
${file("tickets", "Tickets", "trip-menu")}
${file("hotel", "Hotel", "trip-menu")}
${file("map", "Map", "trip-menu")}
</ul>

<div class="context-menu" popover id="trip-menu" role="menu" aria-label="File">
  <ul class="menu" role="none">
${item("{{edit.icon}}Rename")}
${item("{{copy.icon}}Copy")}
${item("{{share.icon}}Share")}
    <li role="separator"></li>
${item("{{trash.icon}}Delete")}
  </ul>
</div>`,
    },
    {
      title: "Long press on a phone",
      note: "Hold the photo. It sinks a little, and then the menu opens.",
      screen: { title: "A menu under a photo", height: 25, room: true, opens: "#photo" },
      code: `<a id="photo" href="/photos/tulips" [[data-context-menu="photo-menu"]]>
  <img src="/tulips.jpg" alt="Red tulips" width="160" height="160" />
</a>

<div class="context-menu" popover id="photo-menu" role="menu" aria-label="Photo">
  <ul class="menu" role="none">
${item("{{like.icon}}Like")}
${item("{{share.icon}}Share")}
${item("{{trash.icon}}Delete")}
  </ul>
</div>`,
    },
  ],
  classes: [],
  rows: [
    {
      title: "The script",
      text: "Start it once for the whole page.",
      code: `import { contextMenu } from "@abgin/ui/context-menu";

contextMenu.mount(document);`,
    },
    {
      title: "Which file was it?",
      text: "Remember the one people pressed or moved to last.",
      code: `let file;
const remember = ({ target }) => {
  file = target.closest("[data-context-menu]") ?? file;
};

files.addEventListener("pointerdown", remember);
files.addEventListener("focusin", remember);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-context-menu-bg", "The fill"],
        ["--ab-context-menu-fg", "The text"],
        ["--ab-context-menu-border", "The line around it"],
        ["--ab-context-menu-shadow", "The shadow"],
        ["--ab-context-menu-radius", "The corners"],
        ["--ab-context-menu-min-size", "The narrowest it gets"],
        ["--ab-context-menu-max-size", "The widest it gets"],
        ["--ab-context-menu-hold", "How long a finger holds"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Nobody can see that the menu is there. Put what people need somewhere else too.",
        "Shift and F10, or the menu key, open it from the keyboard.",
        "The arrow keys move in it, and Escape goes back to the file.",
      ],
    },
    {
      title: "Right-to-left",
      text: "It opens to the left of the pointer.",
    },
  ],
};
