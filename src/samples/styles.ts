import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  name: "Styles and themes",
  lead: "A style is what your page is made of. A theme is its colors. Any style goes with any theme.",
  samples: [
    {
      title: "Six styles",
      formerly: [
        "use-a-style",
        "one-style-for-the-whole-app",
        "what-you-can-count-on",
        "switch-the-language",
        "load-only-what-you-use",
      ],
      note: "Standard comes along. Each of the others is one more stylesheet.",
      picks: "styles",
      code: `<html [[data-style="clay"]]>`,
      next: [
        `npm install [[@abgin/styles]]`,
        `@import "@abgin/css";
@import "[[@abgin/styles/clay.css]]";`,
      ],
    },
    {
      title: "Twenty themes",
      note: "Abgineh is built in. Load any other one after the styles.",
      picks: "themes",
      code: `<html [[data-theme="zarin"]]>`,
      next: [`@import "[[@abgin/css/themes/zarin.css]]";`],
      more: ["Make your own", "/docs/styling/themes/"],
    },
    {
      title: "Light and dark",
      note: "A theme follows the device, unless you say which one.",
      codeOnly: true,
      code: `<html data-theme="[[zarin]]">        <!-- as the device asks -->
<html data-theme="[[zarin-light]]">  <!-- always light -->
<html data-theme="[[zarin-dark]]">   <!-- always dark -->

<html data-theme="[[auto]]">         <!-- the same for Abgineh, or light, or dark -->`,
      more: ["A switch for people to press", "/docs/components/look-switch/"],
    },
    {
      title: "One part of a page",
      note: "Both work on any element, and on everything in it.",
      columns: true,
      code: `<div class="card">
  <div class="card-body">
    <h3 class="card-title">As the page</h3>
    <button class="btn btn-primary">Save</button>
  </div>
</div>
<div class="card" [[data-style="clay"]]>
  <div class="card-body">
    <h3 class="card-title">Clay</h3>
    <button class="btn btn-primary">Save</button>
  </div>
</div>`,
    },
    {
      title: "By script",
      formerly: ["a-moving-light"],
      codeOnly: true,
      code: `import { [[configure]] } from "@abgin/core/config";

configure({ style: "clay", theme: "zarin-dark" });`,
    },
  ],
  settings: [
    ["data-style", "standard, glass, neumorphism, clay, jelly or skeuo."],
    [
      "data-theme",
      "The name of a theme, alone or with -light or -dark. For Abgineh: auto, light or dark.",
    ],
    ["data-shape", "square, soft, regular or round corners."],
    ["data-density", "compact, regular or roomy controls and gaps."],
    ["data-transparency", "reduced makes Glass and Jelly solid."],
  ],
  rows: [
    {
      title: "What never changes",
      points: [
        "The HTML and the names of the classes.",
        "The keyboard, the focus ring and what screen readers say.",
        "Words that can be read, in light and dark.",
      ],
    },
    {
      title: "The font of Clay and Jelly",
      text: "They look best in Nunito, which comes with the styles and is served from your own app.",
      code: `@import "[[@abgin/styles/fonts/nunito.css]]";`,
    },
    {
      title: "A light that moves",
      text: "In four of the styles the light can follow the mouse, or a phone that is turned. It is heavy, so keep it for small pages.",
      code: `import { start } from "@abgin/styles/engine";

start(document.documentElement, { [[follow: "pointer"]] });`,
    },
  ],
};
