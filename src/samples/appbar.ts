import type { ComponentGuide, Screen } from "../lib/docs/sample";

const phone = (title: string): Screen => ({ title, height: 8 });

const back = `<a class="btn btn-soft btn-circle" href="/library" aria-label="Back to Library">{{arrow-left.icon icon-flip}}</a>`;

const songs = ["Shirin", "Morning in Shiraz", "Rain", "The long road", "Saffron", "Home"];
const song = (name: string) => `    <li><a class="list-item" href="/song">${name}</a></li>`;

const large = (list: string) => `<header class="appbar">
  <h1 class="appbar-title">Songs</h1>
</header>
<main>
  <h2 class="[[appbar-large-title]]" [[aria-hidden="true"]]>Songs</h2>
  <ul class="list">
${list}
  </ul>
</main>`;

export const guide: ComponentGuide = {
  lead: "The top of an app screen: a way back, the name of the screen, and one or two actions.",
  tile: {
    also: "top bar header title",
    plain: true,
    size: "tiny",
    html: `<header class="appbar">
  <h3 class="appbar-title">Playlists</h3>
  <div class="appbar-trailing"><button class="btn btn-soft btn-pill">Edit</button></div>
</header>`,
  },
  sheets: ["appbar", "icon", "list"],
  samples: [
    {
      title: "Basic",
      screen: phone("An app bar with a title"),
      code: `<header class="[[appbar]]">
  <div class="[[appbar-leading]]">
    ${back}
  </div>
  <h1 class="[[appbar-title]]">Playlists</h1>
  <div class="[[appbar-trailing]]">
    <button class="btn btn-soft btn-pill">Edit</button>
  </div>
</header>`,
    },
    {
      title: "Buttons in groups",
      note: "Buttons that belong together share one shape. Keep it to one group on each side.",
      screen: phone("An app bar with a group of buttons"),
      code: `<header class="appbar">
  <div class="appbar-leading">
    ${back}
  </div>
  <h1 class="appbar-title">Playlists</h1>
  <div class="appbar-trailing">
    <div class="[[appbar-group]]">
      <button class="btn btn-ghost btn-circle" aria-label="Search">{{search.icon}}</button>
      <button class="btn btn-ghost btn-circle" aria-label="Share">{{share.icon}}</button>
    </div>
  </div>
</header>`,
    },
    {
      title: "A large title",
      note: "Scroll it. The large title goes away, and the small one takes its place.",
      screen: { title: "A list of songs under a large title", height: 20, plain: true },
      code: large(`${song("Shirin")}\n    <!-- More songs -->`),
      live: large([...songs, ...songs].map(song).join("\n")).replace(
        "<main>",
        '<main style="padding-inline: var(--ab-gap-group)">',
      ),
    },
    {
      title: "When the page scrolls",
      note: "What goes under the bar fades out, so the buttons stay easy to read.",
      screen: { title: "Photos that scroll under the bar", height: 20, plain: true },
      code: `<header class="appbar">
  <h1 class="appbar-title">Photos</h1>
  <div class="appbar-trailing">
    <button class="btn btn-soft btn-pill">Select</button>
  </div>
</header>
<main>
${["window", "field", "waves", "lake"].map((name) => `  <img src="/${name}.jpg" alt="" style="inline-size: 100%" />`).join("\n")}
</main>`,
    },
  ],
  classes: [
    ["Parts", "appbar-leading appbar-title appbar-trailing appbar-group appbar-large-title"],
    ["Set by the script", "appbar-scrolled"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-appbar-height", "The least height"],
        ["--ab-appbar-inset", "The space between the buttons and the edges of the screen"],
        ["--ab-appbar-edge", "The color that fades in under the bar"],
        ["--ab-appbar-bg", "The fill of a group"],
        ["--ab-appbar-shadow", "A shadow under a group. There is none at first"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Every button with only an icon needs a name, such as “Back to Library”.",
        "The title is a heading. Hide the large one with aria-hidden, so the name is read once.",
        "With less transparency or more contrast, the bar gets a solid strip and a line.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The way back stands on the right. Put icon-flip on its arrow, so it turns around.",
    },
  ],
};
