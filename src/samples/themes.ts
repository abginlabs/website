import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  name: "Customize",
  lead: "Start with one color. Abgin works out the rest, light and dark, so that every word can be read.",
  sheets: ["badge"],
  samples: [
    {
      title: "Your own theme",
      formerly: ["ready-made-themes"],
      note: "Move the sliders and copy the file.",
      wide: true,
      plain: true,
      live: `<div class="docs-made" data-made>
  <button class="btn btn-primary">Order</button>
  <button class="btn btn-soft btn-primary">Save</button>
  <button class="btn">Cancel</button>
  <input class="input" value="Shiraz" aria-label="City" />
  <label class="docs-made-pair"><input class="toggle toggle-primary" type="checkbox" checked /> Gift</label>
  <label class="docs-made-pair"><input class="checkbox checkbox-primary" type="checkbox" checked /> Express</label>
  <a class="link link-primary" href="/">Read more</a>
  <span class="badge badge-primary">New</span>
  <progress class="progress progress-primary" value="60" max="100" aria-label="On its way"></progress>
</div>`,
      knobs: [
        { label: "Color", property: "hue", min: 0, max: 360, step: 1, value: 210 },
        { label: "Strength", property: "strength", min: 0, max: 0.3, step: 0.01, value: 0.12 },
        {
          label: "Lightness",
          property: "lightness",
          min: 30,
          max: 85,
          step: 1,
          value: 52,
          unit: "%",
        },
        {
          label: "Corners",
          property: "corners",
          min: 0,
          max: 2,
          step: 0.125,
          value: 0.5,
          unit: "rem",
        },
      ],
      code: `{
  "name": "ocean",
  "light": { "primary": "[[oklch(52% 0.12 210)]]" },
  "radius": { "control": "[[0.5rem]]" }
}`,
    },
    {
      title: "Use it",
      formerly: ["four-ways-to-turn-it-on", "light-dark-or-both"],
      note: "Save it as ocean.theme.json. One command makes the stylesheet, which you load last.",
      codeOnly: true,
      code: `npx -p @abgin/create [[abgin-theme]] ocean.theme.json -o ocean.css`,
      next: [
        `<link rel="stylesheet" href="/ocean.css" />
<html data-theme="[[ocean]]">`,
      ],
    },
    {
      title: "Start from a theme you like",
      note: "Write only what is different.",
      codeOnly: true,
      code: `{
  "name": "my-zarin",
  [["extends": "zarin"]],
  "radius": { "box": "1.5rem" }
}`,
      more: ["See all themes", "/docs/styling/styles/"],
    },
    {
      title: "One component",
      note: "Every component has settings of its own. Its page lists them.",
      code: `<button class="btn btn-primary" [[style="--ab-btn-radius: 0"]]>Square</button>
<button class="btn btn-primary" [[style="--ab-btn-radius: 2rem"]]>Round</button>`,
    },
    {
      title: "Your own CSS",
      note: "It always wins, without !important.",
      code: `<style>
  [[.wide]] { letter-spacing: 0.2em; }
</style>
<button class="btn btn-primary [[wide]]">Order</button>`,
      live: `<button class="btn btn-primary" style="letter-spacing: 0.2em">Order</button>`,
    },
  ],
  settings: [
    ["name", "What data-theme says. The only thing a theme must have, with a color or extends."],
    ["extends", "A theme to start from."],
    [
      "light, dark",
      "The colors of each mode, or false for a theme without it. One can be worked out from the other.",
    ],
    ["primary, secondary, accent, neutral", "The colors of buttons, links and chosen things."],
    ["info, success, warning, error", "The colors of messages."],
    ["base-100, base-200, base-300", "The page, and two steps deeper."],
    [
      "radius.small, radius.control, radius.box",
      "Corners of badges, of buttons and fields, and of cards.",
    ],
    ["size.control, size.space", "How big controls are, and how far apart."],
    ["border.width, border.strong", "Lines around fields and groups."],
    ["depth", "How strong shadows are, from 0 to 2."],
    ["font.text, font.title, font.code", "system, rounded, serif, mono, or a font of your own."],
    ["motion.speed", "How fast things move, from 0.8 to 2."],
    ["glass.opacity, glass.blur", "How thick the glass is."],
    ["field", "The kind of all text fields, such as underline."],
    ["styles", "Other values for one style only."],
  ],
  rows: [
    {
      title: "What Abgin does with your colors",
      points: [
        "Words on a color get dark or white letters, whichever can be read.",
        "In the dark, a dark color gets lighter.",
        "A colored link on the page gets darker until it can be read.",
        "The focus ring takes the color of your theme.",
      ],
    },
    {
      title: "In Tailwind",
      code: `@import "tailwindcss";
@plugin "@abgin/tailwind";
@import "[[./ocean.css]]";`,
    },
    {
      title: "In the browser",
      text: "For a theme that people make themselves.",
      code: `import { [[applyTheme]] } from "@abgin/css/theme-file";
import tokens from "@abgin/css/tokens.json" with { type: "json" };

applyTheme({ name: "mine", light: { primary: "oklch(52% 0.12 210)" } }, tokens);
document.documentElement.dataset.theme = "mine";`,
    },
    {
      title: "Next to another library",
      text: "A prefix gives every class of Abgin a name of its own, such as ab-btn.",
      code: `@plugin "@abgin/tailwind" {
  [[prefix: "ab-"]];
}`,
    },
  ],
};
