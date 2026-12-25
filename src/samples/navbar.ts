import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const links = `  <ul class="navbar-items">
    <li><a class="navbar-link" href="/lamps" aria-current="page">Lamps</a></li>
    <li><a class="navbar-link" href="/chairs">Chairs</a></li>
  </ul>`;

const cart = `  <div class="navbar-end">
    <button class="btn btn-primary">Cart</button>
  </div>`;

const bar = (
  names: string,
  name: string,
  brand = "Cove",
) => `<nav class="navbar ${names}" aria-label="${name}">
  <a class="navbar-brand" href="/">${brand}</a>
${links}
${cart}
</nav>`;

const photos = (...names: string[]) =>
  names.map((name) => `  <img src="/${name}.jpg" alt="" style="inline-size: 100%" />`).join("\n");

export const guide: ComponentGuide = {
  lead: "The bar at the top of a site: its name, the main links, and one action.",
  tile: {
    also: "header top navigation",
    size: "tiny",
  },
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<nav class="[[navbar]]" aria-label="Main">
  <a class="[[navbar-brand]]" href="/">Cove</a>
  <ul class="[[navbar-items]]">
    <li><a class="[[navbar-link]]" href="/lamps" [[aria-current="page"]]>Lamps</a></li>
    <li><a class="[[navbar-link]]" href="/chairs">Chairs</a></li>
  </ul>
  <div class="[[navbar-end]]">
    <button class="btn btn-primary">Cart</button>
  </div>
</nav>`,
    },
    {
      title: "Sizes",
      wide: true,
      code: each(sizes, (size) => bar(`[[navbar-${size}]]`, sizeNames[size], sizeNames[size])),
    },
    {
      title: "Floating",
      note: "Away from the edges, with round corners. The usual shape of a glass bar.",
      wide: true,
      code: bar("[[navbar-floating]]", "Floating"),
    },
    {
      title: "Stays on top",
      note: "Scroll it. The bar stays while the page goes under it.",
      screen: { title: "A page that scrolls under its bar", width: 56, height: 24, plain: true },
      code: `${bar("navbar-floating [[navbar-sticky]]", "Main")}
<main>
${photos("field", "waves", "lake")}
</main>`,
    },
    {
      title: "With a menu on a phone",
      note: "Below 40rem the links go into a panel, and the button shows.",
      screen: { title: "The bar on a phone", height: 16, opens: "#main-links" },
      code: `<nav class="navbar" aria-label="Main">
  <a class="navbar-brand" href="/">Cove</a>
  <button class="btn btn-ghost [[navbar-toggle]]" [[popovertarget="main-links"]]>Menu</button>
  <ul class="navbar-items" [[id="main-links" popover]]>
    <li><a class="navbar-link" href="/lamps" aria-current="page">Lamps</a></li>
    <li><a class="navbar-link" href="/chairs">Chairs</a></li>
    <li><a class="navbar-link" href="/about">About us</a></li>
  </ul>
</nav>`,
    },
  ],
  classes: [
    ["Parts", "navbar-toggle"],
    ["Place", "navbar-floating navbar-sticky"],
    ["Size", classesOf("navbar", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-navbar-height", "The least height"],
        ["--ab-navbar-gap", "The space between the groups"],
        ["--ab-navbar-bg", "The fill"],
        ["--ab-navbar-border", "The line under it"],
        ["--ab-navbar-shadow", "The shadow"],
        ["--ab-navbar-radius", "The corners"],
        ["--ab-navbar-current", "The color of the page people are on"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        'Name the nav, such as “Main”, and mark this page with aria-current="page".',
        "Put a link that jumps to the content before the bar, for people who use the keyboard.",
        "Escape closes the list on a phone, and the focus goes back to its button.",
      ],
    },
    { title: "Right-to-left", text: "The name stands on the right and the action on the left." },
  ],
};
