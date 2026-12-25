import { version } from "@abgin/css/package.json";
import type { ComponentGuide } from "../lib/docs/sample";

const cdn = `https://cdn.jsdelivr.net/npm/@abgin/abgin@${version}/dist`;

export const guide: ComponentGuide = {
  lead: "Start a new app with one command, or add one line to a page you have.",
  samples: [
    {
      title: "A new app",
      formerly: ["start-a-new-app", "quick-start"],
      note: "It asks for a template and a style, and runs a minute later. You need Node.js 22.12 or newer.",
      codeOnly: true,
      code: `npm create [[@abgin@latest]] my-app
cd my-app
npm install
npm run dev`,
      more: ["See the templates", "/docs/start/"],
    },
    {
      title: "A page you have",
      formerly: ["public-npm-and-cdn-distribution", "standalone-for-plain-html"],
      note: "One line in the head, and the classes work.",
      code: `<head>
  [[<link rel="stylesheet" href="${cdn}/css/standard.css" />]]
</head>
<body>
  <button class="btn btn-primary">Hello</button>
</body>`,
      live: `<button class="btn btn-primary">Hello</button>`,
    },
    {
      title: "Vite, webpack or another bundler",
      formerly: ["choose-a-package", "1-css", "selective-css-with-a-bundler"],
      note: "Install it, then import it in your stylesheet.",
      codeOnly: true,
      code: `npm install [[@abgin/css]]`,
      next: [`@import "[[@abgin/css]]";`],
    },
    {
      title: "Tailwind",
      formerly: ["tailwind-css-4"],
      note: "Only the styles you use end up in your file.",
      codeOnly: true,
      code: `npm install [[@abgin/tailwind]]`,
      next: [
        `@import "tailwindcss";
@plugin "[[@abgin/tailwind]]";`,
      ],
      more: ["More about Tailwind", "/docs/integrations/tailwind/"],
    },
    {
      title: "The script",
      formerly: ["2-components", "3-behaviors"],
      note: "Most components need none. Tabs, menus and a few more do, and their pages say so.",
      codeOnly: true,
      code: `<script type="module">
  import { [[start]] } from "${cdn}/abgin.js";
  start();
</script>`,
      next: [
        `npm install [[@abgin/ui]] @abgin/core`,
        `import { createScope } from "@abgin/core/lifecycle";
import { [[autoInit]] } from "@abgin/ui/auto";

autoInit(createScope());`,
      ],
    },
    {
      title: "Browser support",
      formerly: ["browser-support-and-accessibility", "keep-light-dark-in-the-build"],
      note: "Chrome and Edge 123, Firefox 120, Safari 17.5, and everything newer. Tell Vite, or it rewrites the dark colors for older ones.",
      codeOnly: true,
      code: `// vite.config.js
export default {
  build: {
    [[cssTarget]]: ["chrome123", "edge123", "firefox120", "safari17.5", "ios17.5"],
  },
};`,
    },
  ],
  rows: [
    {
      title: "Something looks wrong",
      points: [
        "No styles at all: Abgin’s stylesheet isn’t loaded, or a component needs a file of its own. Its page lists it.",
        "Tabs or a menu don’t answer the keyboard: the script isn’t running yet.",
        "The dark mode shows light colors: the build rewrote them. Set the browsers as above.",
        "Glass looks solid: the device asks for less transparency, or the browser can’t blur.",
      ],
    },
    {
      title: "Without a CDN",
      text: "Copy the folder dist of the package @abgin/abgin into your project, and link to the file in it.",
      code: `<link rel="stylesheet" href="[[/abgin/css/standard.css]]" />`,
    },
    {
      title: "Only the components you use",
      text: "The layers, the settings and the base come first.",
      code: `@import "@abgin/css/layers.css";
@import "@abgin/css/tokens.css";
@import "@abgin/css/base.css";
@import "@abgin/css/components/[[button]].css";
@import "@abgin/css/components/[[modal]].css";`,
    },
  ],
};
