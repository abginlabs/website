import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const drawer = (
  id: string,
  names: string,
  title: string,
  text: string,
) => `<button class="btn" command="show-modal" commandfor="${id}">${title}</button>
<dialog class="drawer${names}" id="${id}" aria-label="${title}" closedby="any">
  <form class="stack" method="dialog">
    <div>${text}</div>
    <button class="btn">Close</button>
  </form>
</dialog>`;

const choice = (text: string, checked = "") =>
  `    <label class="field-inline">
      <input class="checkbox" type="checkbox"${checked} />
      <span class="field-label">${text}</span>
    </label>`;

export const guide: ComponentGuide = {
  lead: "A panel that slides in from an edge of the screen.",
  tile: {
    also: "side panel offcanvas",
    size: "tiny",
    html: `<div class="drawer docs-tile-open">Two tickets to Shiraz.</div>`,
  },
  sheets: ["stack"],
  samples: [
    {
      title: "Basic",
      screen: {
        title: "A drawer at the start",
        width: 46,
        height: 20,
        room: true,
        opens: "#basket",
      },
      code: `<button class="btn" [[command="show-modal" commandfor="basket"]]>Your basket</button>

<dialog class="[[drawer]]" id="basket" aria-label="Your basket" closedby="any">
  <form class="stack" method="dialog">
    <div>Two tickets to Shiraz.</div>
    <button class="btn">Close</button>
  </form>
</dialog>`,
    },
    {
      title: "Sizes",
      note: "It never covers the whole screen, so people can press beside it.",
      code: each(sizes, (size) =>
        drawer(
          `size-${size}`,
          ` [[drawer-${size}]]`,
          sizeNames[size],
          "Press outside, or press Escape.",
        ),
      ),
    },
    {
      title: "From each side",
      code: [
        drawer("from-start", "", "From the start", "This is where it comes from by itself."),
        drawer("from-end", " [[drawer-end]]", "From the end", "A good place for details."),
        drawer("from-top", " [[drawer-block-start]]", "From the top", "As wide as the screen."),
        drawer(
          "from-bottom",
          " [[drawer-block-end]]",
          "From the bottom",
          "As wide as the screen, and close to the thumb.",
        ),
      ].join("\n"),
    },
    {
      title: "With a menu",
      screen: { title: "A menu in a drawer, on a phone", height: 22, room: true, opens: "#main" },
      code: `<button class="btn" command="show-modal" commandfor="main">Menu</button>

<dialog class="drawer" id="main" aria-label="Menu" closedby="any">
  <nav class="stack" aria-label="Main">
    <ul class="[[menu]]">
      <li><a class="menu-item" href="/" aria-current="page">Home</a></li>
      <li><a class="menu-item" href="/rooms">Rooms</a></li>
      <li><a class="menu-item" href="/garden">Garden</a></li>
    </ul>
    <button class="btn" [[command="close" commandfor="main"]]>Close</button>
  </nav>
</dialog>`,
    },
    {
      title: "With filters",
      note: "As a popover it leaves the page free, so people see the results change.",
      screen: {
        title: "Filters in a drawer at the end",
        width: 46,
        height: 22,
        tall: true,
        room: true,
        opens: "#filters",
      },
      code: `<button class="btn" [[popovertarget="filters"]]>Filters</button>

<div class="drawer drawer-end" [[popover]] id="filters" role="group" aria-label="Filters">
  <form class="stack">
${choice("With breakfast", " checked")}
${choice("With a balcony")}
${choice("Dogs are welcome")}
    <button class="btn" type="button" [[popovertarget="filters"]]>Done</button>
  </form>
</div>`,
    },
  ],
  classes: [
    ["Side", "drawer-end drawer-block-start drawer-block-end"],
    ["Size", classesOf("drawer", sizes)],
  ],
  rows: [
    {
      title: "Older browsers",
      text: "The browser opens and closes a drawer by itself. This script does it where a browser can’t yet.",
      code: `import { drawer } from "@abgin/ui/drawer";

drawer.mount(document);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-drawer-size", "How wide it is"],
        ["--ab-drawer-padding", "The space inside"],
        ["--ab-drawer-bg", "The fill"],
        ["--ab-drawer-border", "The line along its edge"],
        ["--ab-drawer-shadow", "The shadow"],
        ["--ab-drawer-radius", "The two corners on the page"],
        ["--ab-drawer-scrim", "The shade over the page"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Give it a name, and a button that closes it.",
        "As a dialog it keeps the Tab key inside. As a popover the page stays usable.",
        "It can’t be opened with a swipe, so there is always a button.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The start is on the right, so a drawer comes from the right. drawer-end comes from the left.",
    },
  ],
};
