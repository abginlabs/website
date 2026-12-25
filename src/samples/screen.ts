import type { ComponentGuide, Screen } from "../lib/docs/sample";

const phone = (title: string): Screen => ({ title, height: 26 });

const back = (to: string, name: string) => `    <div class="appbar-leading">
      <a class="btn btn-soft btn-circle [[screen-back]]" href="#${to}" aria-label="${name}">{{arrow-left.icon icon-flip}}</a>
    </div>`;

/** An app gives its screens their size. */
const size = `<style>
  .screen {
    min-block-size: 100dvb;
    padding-inline: var(--ab-gap-group);
  }
</style>

`;

export const guide: ComponentGuide = {
  lead: "The screens of an app on one page, and the way it moves between them, as on a phone.",
  tile: {
    also: "page push back navigation",
    plain: true,
    size: "small",
    html: `<header class="appbar">
  <div class="appbar-leading">
    <a class="btn btn-soft btn-circle" href="/">{{arrow-left.icon}}</a>
  </div>
  <h3 class="appbar-title">Lunch</h3>
</header>`,
  },
  sheets: ["screen", "appbar", "list"],
  samples: [
    {
      title: "Basic",
      note: "Move forward and back. A plain link opens a screen by its id, and a swipe from the edge goes back.",
      screen: phone("A mail app with two screens"),
      code: `${size}<section class="[[screen]]" id="inbox" aria-labelledby="inbox-title">
  <header class="appbar">
    <h1 class="appbar-title" id="inbox-title">Inbox</h1>
  </header>
  <ul class="list">
    <li><a class="list-item" [[href="#lunch"]]>Lunch on Friday</a></li>
  </ul>
</section>

<section class="[[screen]]" [[id="lunch"]] aria-labelledby="lunch-title">
  <header class="appbar">
${back("inbox", "Inbox")}
    <h1 class="appbar-title" id="lunch-title">Lunch on Friday</h1>
  </header>
  <p>Are we still on for noon?</p>
</section>`,
    },
    {
      title: "A card that grows into its screen",
      note: "Going back shrinks it into the same card.",
      screen: phone("A travel app with a card that grows"),
      code: `${size}<section class="screen" id="trips" aria-labelledby="trips-title">
  <header class="appbar">
    <h1 class="appbar-title" id="trips-title">Trips</h1>
  </header>
  <a class="card [[screen-zoom]]" href="#lake" style="text-decoration: none">
    <img class="card-media" src="/lake.jpg" alt="" />
    <div class="card-body"><h2 class="card-title">A week by the lake</h2></div>
  </a>
</section>

<section class="screen" id="lake" aria-labelledby="lake-title">
  <header class="appbar">
${back("trips", "Trips")}
    <h1 class="appbar-title" id="lake-title">A week by the lake</h1>
  </header>
  <img src="/lake.jpg" alt="A lake under the stars" style="inline-size: 100%" />
</section>`,
    },
    {
      title: "On a darker ground",
      note: "For settings and other grouped lists.",
      screen: { ...phone("The settings of an app"), height: 16 },
      code: `${size}<section class="screen [[screen-grouped]]" id="settings" aria-labelledby="settings-title">
  <header class="appbar">
    <h1 class="appbar-title" id="settings-title">Settings</h1>
  </header>
  <ul class="list">
    <li><a class="list-item" href="/sound">Sound</a></li>
    <li><a class="list-item" href="/display">Display</a></li>
  </ul>
</section>`,
    },
  ],
  classes: [
    ["Parts", "screen-back screen-zoom"],
    ["Ground", "screen-grouped"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-screen-background", "The fill of a screen"],
        ["--ab-screen-shadow", "The shadow at the edge of the screen that slides in"],
        ["--ab-screen-parallax", "How far the screen under it moves along"],
        ["--ab-screen-dim", "How bright that screen stays"],
      ],
    },
    {
      title: "From your own code",
      text: "A screen gets the event abgin:screen before it moves in. event.detail.opener is the link that opened it, so one screen can show whatever people pressed.",
      code: `import { openScreen } from "@abgin/ui/screen";

openScreen(document.getElementById("lunch"));
history.back();`,
    },
    {
      title: "Accessibility",
      points: [
        "The address names the screen, so links, bookmarks and the back button work.",
        "The focus moves to the new screen, and going back brings it to the link people came from.",
        "Name each screen by its title with aria-labelledby.",
        "The swipe is a shortcut. Give every screen a link back too.",
      ],
    },
    {
      title: "Right-to-left",
      text: "New screens come in from the left, and the swipe back starts at the right edge.",
    },
  ],
};
