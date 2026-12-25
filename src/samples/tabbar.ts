import { classesOf, colors, each, label } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const tab = (icon: string, name: string, current = "", more = "") =>
  `    <a class="tabbar-item" href="/${name.toLowerCase()}"${current}>{{${icon}.icon}}<span class="tabbar-label">${name}</span>${more}</a>`;
const here = ' aria-current="page"';

const three = () => `${tab("home", "Home", here)}
${tab("music", "Library")}
${tab("heart", "Liked")}`;

const dock = (
  name: string,
  { names = "", extra = "", before = "", tabs = three(), after = "" } = {},
) =>
  `<div class="tabbar-dock${names}"${extra}>
${before}  <nav class="tabbar" aria-label="${name}">
${tabs}
  </nav>${after}
</div>`;

const search = `
  <a class="[[tabbar-search]]" href="/search" aria-label="Search">{{search}}</a>`;

const reading = dock("Main", {
  names: " tabbar-fixed",
  extra: ' [[data-minimize="scroll"]]',
  after: search,
});

const photos = ["field", "waves", "window", "lake", "field", "waves"]
  .map((name) => `<img src="/${name}.jpg" alt="" style="inline-size: 100%" />`)
  .join("\n");

export const guide: ComponentGuide = {
  lead: "The three to five parts of a phone app, at the bottom, where the thumb is.",
  tile: {
    also: "bottom navigation dock",
    size: "small",
    html: `<div class="tabbar-dock"><nav class="tabbar">
  <a class="tabbar-item" href="/home" aria-current="page">{{home.icon}}<span class="tabbar-label">Home</span></a>
  <a class="tabbar-item" href="/library">{{music.icon}}<span class="tabbar-label">Library</span></a>
  <a class="tabbar-item" href="/liked">{{heart.icon}}<span class="tabbar-label">Liked</span></a>
</nav></div>`,
  },
  sheets: ["tabbar", "indicator", "icon"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<div class="[[tabbar-dock]]">
  <nav class="[[tabbar]]" aria-label="Main">
    <a class="[[tabbar-item]]" href="/home" [[aria-current="page"]]>{{home.icon}}<span class="[[tabbar-label]]">Home</span></a>
${tab("music", "Library")}
${tab("heart", "Liked")}
  </nav>
</div>`,
    },
    {
      title: "Colors",
      note: "The color of the tab people are on.",
      columns: true,
      code: each(colors, (color) =>
        dock(label(color), {
          names: ` [[tabbar-${color}]]`,
          tabs: `${tab("home", "Home", here)}\n${tab("music", "Library")}`,
        }),
      ),
    },
    {
      title: "At the bottom of the screen",
      note: "It floats over the page. Leave room under your content, so the last line can scroll above the bar.",
      screen: { title: "A tab bar at the bottom of a phone", height: 14 },
      code: dock("Main", { names: " [[tabbar-fixed]]" }),
    },
    {
      title: "With a badge",
      note: "An empty one is only a dot.",
      wide: true,
      code: dock("With a badge", {
        tabs: `${tab("home", "Home", here)}
${tab("mail", "Inbox", "", '<span class="[[indicator-item tabbar-badge]]">3</span>')}
${tab("bell", "News", "", '<span class="[[indicator-item tabbar-badge]]"></span>')}`,
      }),
    },
    {
      title: "With search",
      note: "In a round button of its own, when it looks through the whole app.",
      wide: true,
      code: dock("With search", { after: search }),
    },
    {
      title: "Smaller while people read",
      note: "Scroll down, and it steps aside. Scroll up, and it comes back.",
      screen: { title: "A tab bar that gets smaller", height: 24, plain: true },
      code: reading,
      live: `${photos}\n${reading}`,
    },
    {
      title: "With a player above",
      note: "For something people come back to often, but that is no part of the app.",
      wide: true,
      code: dock("With a player", {
        before: `  <div class="[[tabbar-accessory]]">
    <span>Rain</span>
    <button class="btn btn-ghost btn-circle btn-sm" style="margin-inline-start: auto" aria-label="Pause">{{pause}}</button>
  </div>
`,
      }),
    },
  ],
  classes: [
    ["Parts", "tabbar-item tabbar-label tabbar-badge tabbar-search tabbar-accessory"],
    ["Place", "tabbar-fixed"],
    ["Set by the script", "tabbar-minimized"],
    ["Color", classesOf("tabbar", colors)],
  ],
  rows: [
    {
      title: "On a computer",
      text: "A sidebar serves better there. Show the tab bar only on small screens.",
    },
    {
      title: "From your own code",
      code: `import { setMinimized } from "@abgin/ui/tabbar";

setMinimized(dock, true);
dock.addEventListener("abgin:tabbar", ({ detail }) => console.log(detail.minimized));`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-tabbar-height", "The height of the bar"],
        ["--ab-tabbar-mini-height", "Its height while people read"],
        ["--ab-tabbar-icon-size", "The size of the icons"],
        ["--ab-tabbar-label-size", "The size of the names"],
        ["--ab-tabbar-color", "The color of the tab people are on"],
        ["--ab-tabbar-current", "The icon and the name of that tab"],
        ["--ab-tabbar-lens", "The shape behind that tab"],
        ["--ab-tabbar-lens-scale", "In Glass, how much that shape grows while it moves"],
        ["--ab-tabbar-fg", "The icons and names of the others"],
        ["--ab-tabbar-bg", "The fill"],
        ["--ab-tabbar-shadow", "The shadow"],
        ["--ab-tabbar-inset", "The space between the edge and the tabs"],
        ["--ab-tabbar-gap", "The space to the search button or the player"],
        ["--ab-tabbar-margin", "The space to the sides of the screen"],
        ["--ab-tabbar-bottom", "The space to the bottom of the screen"],
        ["--ab-tabbar-max-width", "How wide it can get"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        'Name the nav, and mark the tab people are on with aria-current="page".',
        "Keep the names to one short word. A long one is cut off.",
        "Search is only an icon, so give it a name.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first tab stands on the right and search on the left.",
    },
  ],
};
