import type { ComponentGuide } from "../lib/docs/sample";

const comic = `@layer abgin.design {
  [data-style="[[comic]]"] {
    --ab-surface-container-fill: var(--ab-color-base-100);
    --ab-surface-container-edge: var(--ab-color-base-content);
    --ab-surface-container-shadow: 0.375rem 0.375rem 0 var(--ab-color-base-content);
    --ab-surface-control-shadow: inset 0 0 0 0.125rem var(--ab-color-base-content);
    --ab-surface-control-shadow-pressed: inset 0 0 0 0.25rem var(--ab-color-base-content);
    --ab-surface-well-fill: var(--ab-color-base-100);
    --ab-surface-well-edge: var(--ab-color-base-content);
  }
}`;

export const guide: ComponentGuide = {
  name: "Write a style",
  lead: "A style says what things are made of. It fills in a few values, and every component follows, also the ones that come later.",
  settingsTitle: "What you can fill in",
  samples: [
    {
      title: "The smallest style",
      formerly: ["3-fill-in-the-surface-slots", "what-a-style-is-made-of"],
      note: "A name, and what a card, a button and a field are made of.",
      columns: true,
      plain: true,
      code: comic,
      next: [
        `<div class="card" [[data-style="comic"]]>
  <div class="card-body">
    <h3 class="card-title">Order 1042</h3>
    <input class="input" value="Shiraz" aria-label="City" />
    <div class="card-actions">
      <button class="btn btn-primary">Track</button>
      <button class="btn">Cancel</button>
    </div>
  </div>
</div>`,
      ],
      live: `<style>${comic}</style>
<div class="card" data-style="comic">
  <div class="card-body">
    <h3 class="card-title">Order 1042</h3>
    <input class="input" value="Shiraz" aria-label="City" />
    <div class="card-actions">
      <button class="btn btn-primary">Track</button>
      <button class="btn">Cancel</button>
    </div>
  </div>
</div>`,
    },
    {
      title: "Colors from the theme",
      formerly: ["2-make-your-material-from-the-theme", "your-own-colors-as-a-theme"],
      note: "Never bring a color of your own. Mix those of the theme, and your style works with all of them, light and dark.",
      codeOnly: true,
      code: `[data-style="comic"],
[data-style="comic"] [data-theme] {
  --co-paper: light-dark(
    [[color-mix(in oklab, var(--ab-color-base-100), oklch(100% 0 0) 78%)]],
    [[color-mix(in oklab, var(--ab-color-base-100), var(--ab-color-base-content) 8%)]]
  );
}`,
    },
    {
      title: "Draw everything people press",
      formerly: ["4-fill-in-the-role-slots"],
      note: "A role stands for all its components. Abgin’s build writes the list, so this needs a style inside the framework.",
      codeOnly: true,
      code: `[data-style="comic"] [[:--control]] {
  --ab-control-fill: var(--co-paper);
  --ab-control-face: var(--co-dots);
  --ab-control-depth: var(--co-shadow);
}`,
    },
    {
      title: "Its own way to move",
      formerly: ["6-give-it-its-own-motion"],
      note: "How far a button sinks, how soft it is, and the spring behind it. A command draws the curve.",
      codeOnly: true,
      code: `[data-style="comic"] {
  --ab-press-depth: 1;
  --ab-press-squish: 0;
  --ab-drag-stretch: 0.4;
}`,
      next: [`node tools/spring-curve.ts [[300ms 1 snappy]]`],
    },
    {
      title: "One component that is different",
      formerly: ["5-a-component-that-looks-different-a-patch"],
      note: "A small file of its own. Keep them few.",
      codeOnly: true,
      code: `/* patches/fab.css */
@layer abgin.design {
  [data-style="comic"] [[.fab]] {
    --ab-control-lift: 1.6;
  }
}`,
    },
    {
      title: "Add it to Abgin",
      formerly: ["the-files"],
      note: "One folder in packages/styles/src with your stylesheet and this file. The build and the tests find it.",
      codeOnly: true,
      code: `{
  "version": 1,
  "name": "[[comic]]",
  "label": "Comic",
  "css": "comic.css",
  "patches": { "fab": "patches/fab.css" }
}`,
      more: ["Contribute", "/docs/contribute/"],
    },
  ],
  settings: [
    ["--ab-surface-overlay-…", "Menus, dialogs, drawers and sheets: fill, edge, shadow, backdrop."],
    ["--ab-surface-bar-…", "Bars and sidebars: fill, edge, shadow, backdrop."],
    ["--ab-surface-container-…", "Cards and figures: fill, edge, shadow, backdrop."],
    ["--ab-surface-region-…", "Lists, tables and accordions: fill, edge, shadow."],
    ["--ab-surface-well-…", "Text fields and what is pressed into the page: fill, edge, shadow."],
    ["--ab-surface-control-…", "Buttons: fill, shadow, shadow-pressed."],
    ["--ab-control-…", "Everything people press: fill, face, depth, lift."],
    ["--ab-item-…", "Rows to choose from, in menus, sidebars and lists."],
    ["--ab-style-type-…", "The weight and the spacing of titles and text."],
  ],
  rows: [
    {
      title: "Rules every style keeps",
      points: [
        "Words can be read on every surface, with every theme, light and dark.",
        "What is on, wrong or busy shows in two ways, never only by color or depth.",
        "Less motion stands still, and less transparency is solid.",
        "The focus ring stays.",
        "To leave a shadow out, write initial, not none. Otherwise the focus ring goes with it.",
      ],
    },
    {
      title: "A style inside another",
      text: "A card in Standard on a page in Clay looks as it does alone. For a style in the framework the build sees to it. In a style of your own, set the values back to initial where another data-style begins.",
      code: `:where([data-style]:not([data-style="comic"])) {
  --ab-surface-container-shadow: [[initial]];
}`,
    },
    {
      title: "See it and check it",
      text: "The gallery shows every component in your style. The tests look for words that can’t be read and states that can’t be seen.",
      code: `pnpm run dev
node_modules/.bin/playwright test styles states --project=chromium`,
    },
  ],
};
