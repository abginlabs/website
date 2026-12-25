import type { ComponentGuide } from "../lib/docs/sample";

const link = (href: string, name: string, note = "") =>
  `            <li><a class="navbar-mega-link" href="/${href}">${name}${note && ` <span class="[[navbar-mega-note]]">${note}</span>`}</a></li>`;

const group = (id: string, title: string, links: string[]) =>
  `        <section class="navbar-mega-group" aria-labelledby="${id}">
          <h3 class="navbar-mega-title" id="${id}">${title}</h3>
          <ul class="navbar-mega-list">
${links.join("\n")}
          </ul>
        </section>`;

const bar = (id: string, name: string, panel: string) => `<nav class="navbar" aria-label="${name}">
  <a class="navbar-brand" href="/">Cove</a>
  <ul class="navbar-items">
    <li>
      <button class="navbar-link navbar-mega" popovertarget="${id}">Shop</button>
      <div class="navbar-mega-panel" popover id="${id}">
${panel}
      </div>
    </li>
    <li><a class="navbar-link" href="/about">About us</a></li>
  </ul>
</nav>`;

export const guide: ComponentGuide = {
  lead: "Many pages in one wide panel, under the bar of a big site.",
  tile: {
    also: "mega menu dropdown panel",
    size: "tiny",
    html: `<div class="docs-tile-mega">
  <section class="navbar-mega-group">
    <h4 class="navbar-mega-title">Build</h4>
    <ul class="navbar-mega-list">
      <li><a class="navbar-mega-link" href="/components">Components</a></li>
      <li><a class="navbar-mega-link" href="/styles">Styles</a></li>
    </ul>
  </section>
  <section class="navbar-mega-group">
    <h4 class="navbar-mega-title">Learn</h4>
    <ul class="navbar-mega-list">
      <li><a class="navbar-mega-link" href="/docs">Guides</a></li>
      <li><a class="navbar-mega-link" href="/templates">Templates</a></li>
    </ul>
  </section>
</div>`,
  },
  sheets: ["navbar-mega"],
  samples: [
    {
      title: "Basic",
      note: "Press “Products”. The links stand in groups, side by side where there is room.",
      wide: true,
      code: `<nav class="navbar" aria-label="Main">
  <a class="navbar-brand" href="/">Abgin</a>
  <ul class="navbar-items">
    <li>
      <button class="navbar-link [[navbar-mega]]" [[popovertarget="products"]]>Products</button>
      <div class="[[navbar-mega-panel]]" [[popover id="products"]]>
        <section class="[[navbar-mega-group]]" aria-labelledby="build">
          <h3 class="[[navbar-mega-title]]" id="build">Build</h3>
          <ul class="[[navbar-mega-list]]">
            <li><a class="[[navbar-mega-link]]" href="/components">Components</a></li>
            <li><a class="navbar-mega-link" href="/styles">Styles</a></li>
          </ul>
        </section>
${group("learn", "Learn", [link("docs", "Documentation"), link("templates", "Templates")])}
      </div>
    </li>
    <li><a class="navbar-link" href="/pricing">Pricing</a></li>
  </ul>
</nav>`,
    },
    {
      title: "With a note",
      note: "One short line that says what a page is.",
      wide: true,
      code: bar(
        "shop",
        "Shop",
        [
          group("home", "For the home", [
            link("lamps", "Lamps", "Soft light for the evening"),
            link("chairs", "Chairs", "Made of walnut"),
          ]),
          group("garden", "For the garden", [
            link("pots", "Pots", "Clay, fired by hand"),
            link("seeds", "Seeds", "Herbs and flowers"),
          ]),
        ].join("\n"),
      ),
    },
    {
      title: "With a picture",
      wide: true,
      code: bar(
        "season",
        "Season",
        `${group("new", "New", [link("spring", "Spring"), link("carpets", "Carpets")])}
        <section class="navbar-mega-group" aria-label="This week">
          <a class="navbar-mega-link" href="/tulips">
            [[<img src="/field.jpg" alt="" width="240" />]]
            Flowers of the week
          </a>
        </section>`,
      ),
    },
  ],
  classes: [
    [
      "Parts",
      "navbar-mega-panel navbar-mega-group navbar-mega-title navbar-mega-list navbar-mega-link navbar-mega-note",
    ],
  ],
  rows: [
    {
      title: "On a phone",
      text: "The panel is one column. In a bar with a menu button it opens over the opened list.",
    },
    {
      title: "Customize",
      text: "It takes the settings of the navbar, such as --ab-navbar-current for the page people are on.",
    },
    {
      title: "Accessibility",
      points: [
        "Name each group with its title, so people hear the group before its links.",
        "Tab goes from the button into the panel. Escape closes it, and the focus goes back to the button.",
        "The browser opens and closes it, so it works without a script.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first group stands on the right. There is nothing to set.",
    },
  ],
};
