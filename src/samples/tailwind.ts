import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  name: "Tailwind",
  lead: "Abgin as a plugin for Tailwind CSS 4. Its components stand beside your utilities.",
  samples: [
    {
      title: "Add it",
      note: "Only the components you use end up in your file.",
      codeOnly: true,
      code: `npm install -D tailwindcss @tailwindcss/vite [[@abgin/tailwind]]`,
      next: [
        `@import "tailwindcss";
@plugin "[[@abgin/tailwind]]";`,
      ],
    },
    {
      title: "With utilities",
      note: "A utility always wins over the component.",
      code: `<button class="btn btn-primary [[px-12]]">Order</button>
<button class="btn [[rounded-none]]">Cancel</button>`,
      live: `<button class="btn btn-primary" style="padding-inline: 3rem">Order</button>
<button class="btn" style="border-radius: 0">Cancel</button>`,
    },
    {
      title: "On some screens only",
      note: "Every class takes the variants of Tailwind.",
      codeOnly: true,
      code: `<button class="btn btn-sm [[md:btn-lg]] [[hover:btn-outline]]">Order</button>`,
    },
    {
      title: "Colors",
      note: "The colors of the theme are colors of Tailwind.",
      codeOnly: true,
      code: `<p class="[[bg-primary]] [[text-primary-content]]">New</p>
<p class="[[bg-base-200]] [[text-base-content/70]]">Quiet</p>`,
    },
    {
      title: "Styles and themes",
      codeOnly: true,
      code: `@plugin "@abgin/tailwind" {
  [[languages: glass, clay]];
  [[themes: zarin, nilufar]];
}`,
      next: [`<html data-style="clay" data-theme="zarin">`],
      more: ["See them all", "/docs/styling/styles/"],
    },
    {
      title: "Dark mode",
      note: "Tailwind’s dark: looks at the device. This makes it follow the page.",
      codeOnly: true,
      code: `[[@custom-variant dark]] (&:where([data-theme="dark"], [data-theme="dark"] *));`,
    },
    {
      title: "Names made by a script",
      formerly: ["classes-that-are-not-in-your-sources"],
      note: "Tailwind finds only what is written out. Tell it about the rest.",
      codeOnly: true,
      code: `[[@source inline]]("btn-{primary,secondary,error}");
@source inline("toast-region toast toast-success toast-error toast-body");`,
    },
  ],
  settings: [
    ["components", "Only these, such as button, modal, tabs. Without it, all."],
    ["languages", "The styles to add: glass, neumorphism, clay, jelly, skeuo."],
    ["themes", "The themes to add, by name."],
    ["prefix", "A word before every class, such as ab- for ab-btn."],
  ],
  rows: [
    {
      title: "Good to know",
      points: [
        "Tested with Tailwind CSS 4.3.5. Keep Tailwind and its Vite plugin on the same version.",
        "Tailwind’s own reset sets the font of the page, and wins over Abgin’s.",
        "Long texts and backgrounds are files of their own: @abgin/css/prose.css and @abgin/css/background.css.",
        "With scripts or the glass engine, use Abgin’s prefix alone, not the one of Tailwind.",
      ],
    },
  ],
};
