import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const small = (names: string, title: string, text: string) => `<article class="card ${names}">
  <div class="card-body">
    <h3 class="card-title">${title}</h3>
    <p>${text}</p>
  </div>
</article>`;

export const guide: ComponentGuide = {
  lead: "Keeps what belongs together in one box: a picture, a title, a text and what to do next.",
  tile: {
    also: "panel box",
    size: "small",
  },
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<article class="[[card]]">
  <div class="[[card-body]]">
    <h3 class="[[card-title]]">Saffron rice</h3>
    <p>Ready in forty minutes.</p>
  </div>
</article>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(colors, (color) =>
        small(`[[card-${color}]]`, label(color), "A card that asks for attention."),
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(sizes, (size) =>
        small(`[[card-${size}]]`, sizeNames[size], "The space inside grows too."),
      ),
    },
    {
      title: "With a picture",
      note: "The first or the last thing in the card. It follows the corners.",
      columns: true,
      code: `<article class="card">
  <img class="[[card-media]]" src="/field.jpg" alt="Lupines under a wide sky" />
  <div class="card-body">
    <h3 class="card-title">Lake Tekapo</h3>
    <p>The lupines bloom until January.</p>
  </div>
</article>`,
    },
    {
      title: "With actions",
      columns: true,
      code: `<article class="card">
  <div class="card-body">
    <h3 class="card-title">Your trip on Friday</h3>
    <p>The train leaves at 8:40.</p>
    <div class="[[card-actions]]">
      <button class="btn btn-primary">Check in</button>
      <button class="btn">Change</button>
    </div>
  </div>
</article>`,
    },
    {
      title: "Soft and outline",
      columns: true,
      code: [
        small("[[card-soft]]", "Soft", "A quiet fill."),
        small("[[card-outline]]", "Outline", "Only a line."),
        small("card-soft card-info", "Soft, in a color", "The fill has the color."),
        small("card-outline card-info", "Outline, in a color", "The line has the color."),
      ].join("\n"),
    },
    {
      title: "Floating over a photo",
      note: "In Glass this card is made of glass. A card in the page stays solid, so its text is easy to read.",
      wide: true,
      code: `<div class="background">
  <img class="background-media" src="/field.jpg" alt="" data-backdrop-source />
  <div class="background-content" style="padding: var(--ab-gap-section)">
    <article class="card" [[data-surface="overlay"]] style="inline-size: 17rem">
      <div class="card-body">
        <h3 class="card-title">Lake Tekapo</h3>
        <p>18 degrees and a light wind.</p>
      </div>
    </article>
  </div>
</div>`,
    },
  ],
  classes: [
    ["Parts", "card-media card-body card-title card-actions"],
    ["Color", classesOf("card", colors)],
    ["Look", "card-soft card-outline"],
    ["Size", classesOf("card", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-card-bg", "The fill"],
        ["--ab-card-border", "The line around it"],
        ["--ab-card-color", "A color of your own, for the line and a soft fill"],
        ["--ab-card-shadow", "A shadow. There is none at first"],
        ["--ab-card-radius", "The corners"],
        ["--ab-card-padding", "The space inside"],
        ["--ab-card-gap", "The space between the parts"],
        ["--ab-card-title-size", "The size of the title"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Use an article for something that stands alone, a list item in a list of cards, and a div for the rest.",
        "Take the heading level the page needs. The class only gives it its look.",
        "Put the link in the title or the actions, not around the whole card.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The text and the actions start on the right. There is nothing to set.",
    },
  ],
};
