import type { ComponentGuide } from "../lib/docs/sample";

const card = (title: string, text: string) => `<h3 class="type-title-2">${title}</h3>
    <p>${text}</p>`;

export const guide: ComponentGuide = {
  name: "Backgrounds",
  lead: "A picture, a gradient or a pattern behind a part of your page, with the text safely in front.",
  sheets: ["background", "type"],
  samples: [
    {
      title: "Basic",
      formerly: ["scene-markup"],
      wide: true,
      plain: true,
      code: `<section class="[[background]] welcome">
  <div class="[[background-content]]">
    ${card("Good morning", "Two trips are waiting for you.")}
  </div>
</section>

<style>
  .welcome {
    padding: var(--ab-gap-section);
    [[--ab-background-image]]: linear-gradient(
      135deg,
      var(--ab-color-primary),
      var(--ab-color-secondary)
    );
    color: var(--ab-color-primary-content);
  }
</style>`,
      live: `<section class="background docs-scenery" style="--ab-background-image: linear-gradient(135deg, var(--ab-color-primary), var(--ab-color-secondary)); color: var(--ab-color-primary-content)">
  <div class="background-content">
    ${card("Good morning", "Two trips are waiting for you.")}
  </div>
</section>`,
    },
    {
      title: "A photo",
      formerly: ["image-placement", "using-the-image-with-optical-glass"],
      note: "It fills the whole part, and what is too much is cut off.",
      wide: true,
      plain: true,
      code: `<section class="[[background]]">
  <img class="[[background-media]]" src="/field.jpg" alt="" />
  <div class="background-content">
    <button class="btn">Plan a trip</button>
  </div>
</section>`,
      live: `<section class="background docs-scenery">
  <img class="background-media" src="/field.jpg" alt="" />
  <div class="background-content">
    <button class="btn">Plan a trip</button>
  </div>
</section>`,
    },
    {
      title: "Text on a photo",
      formerly: ["color-css-artwork-and-overlays"],
      note: "A veil between the photo and the text keeps the words easy to read.",
      wide: true,
      plain: true,
      code: `<section class="background" style="
  [[--ab-background-scrim]]: linear-gradient(90deg, oklch(0% 0 0 / 0.75), transparent);
  color: oklch(100% 0 0);
">
  <img class="background-media" src="/waves.jpg" alt="" />
  <div class="background-content">
    ${card("The long way home", "Along the coast, with no hurry.")}
  </div>
</section>`,
      live: `<section class="background docs-scenery" style="--ab-background-scrim: linear-gradient(90deg, oklch(0% 0 0 / 0.75), oklch(0% 0 0 / 0.2)); color: oklch(100% 0 0)">
  <img class="background-media" src="/waves.jpg" alt="" />
  <div class="background-content">
    ${card("The long way home", "Along the coast, with no hurry.")}
  </div>
</section>`,
    },
    {
      title: "Tint",
      note: "One color over the whole photo, so it takes the color of your theme.",
      wide: true,
      plain: true,
      code: `<section class="background" style="
  [[--ab-background-tint]]: color-mix(in oklab, var(--ab-color-primary) 70%, transparent);
">
  <img class="background-media" src="/field.jpg" alt="" />
</section>`,
      live: `<section class="background docs-scenery" style="--ab-background-tint: color-mix(in oklab, var(--ab-color-primary) 70%, transparent)">
  <img class="background-media" src="/field.jpg" alt="" />
</section>`,
    },
    {
      title: "The whole picture",
      note: "Nothing is cut off. The color of the page fills the rest.",
      wide: true,
      plain: true,
      code: `<section class="background [[background-contain]]">
  <img class="background-media" src="/tulips.jpg" alt="" />
</section>`,
      live: `<section class="background background-contain docs-scenery" style="--ab-background-color: var(--ab-color-base-300)">
  <img class="background-media" src="/tulips.jpg" alt="" />
</section>`,
    },
  ],
  settings: [
    ["--ab-background-image", "A gradient, a pattern or a picture from your CSS."],
    [
      "--ab-background-color",
      "What shows until the picture is there. The color of the page at first.",
    ],
    ["--ab-background-position", "The part that always stays in sight, such as 72% 38%."],
    ["--ab-background-tint", "One color over the picture."],
    ["--ab-background-scrim", "A veil under the text, such as a gradient."],
    ["background-cover", "Fills the part and cuts off the rest. It does this by itself."],
    ["background-contain", "Shows the whole picture."],
    ["background-viewport", "Keeps the picture still while the page scrolls over it."],
  ],
  rows: [
    {
      title: "Another photo for a phone",
      text: "Use picture as in plain HTML. The browser fetches only the one it shows.",
      code: `<picture class="[[background-media]]">
  <source media="(min-width: 60rem)" srcset="/wide.jpg" />
  <img src="/phone.jpg" alt="" />
</picture>`,
    },
    {
      title: "With the Glass engine",
      text: "Say which picture the glass bends, and leave out the tint and the veil. Use a JPEG or PNG file from your own site.",
      code: `<img class="background-media" [[data-backdrop-source]] src="/window.jpg" alt="" />`,
    },
    {
      title: "Accessibility",
      points: [
        "The picture is only decoration, so its alt stays empty. A picture that says something belongs in the content.",
        "Check the text on the brightest and on the darkest part of the photo.",
        "In print, and when people choose their own colors, the picture goes and the text stays.",
      ],
    },
  ],
};
