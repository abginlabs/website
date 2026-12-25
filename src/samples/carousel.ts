import type { ComponentGuide } from "../lib/docs/sample";

const photos = [
  ["field", "Lupines under a wide sky"],
  ["waves", "A green wave"],
  ["window", "A window of colored glass"],
  ["lake", "A lake at night"],
] as const;

const slides = (count: number, id = "") =>
  photos
    .slice(0, count)
    .map(
      ([file, alt], index) =>
        `    <li class="carousel-item"${id && ` id="${id}-${index + 1}"`} aria-label="${index + 1} of ${count}"><img src="/${file}.jpg" alt="${alt}" /></li>`,
    )
    .join("\n");

const arrows = `  <button class="btn btn-soft btn-circle [[carousel-previous]]" aria-label="Previous photo"></button>
  <button class="btn btn-soft btn-circle [[carousel-next]]" aria-label="Next photo"></button>`;

const row = (count: number, { names = "", style = "", id = "", more = "" } = {}) =>
  `<section class="carousel${names}"${style} aria-roledescription="carousel" aria-label="Photos">
  <ul class="carousel-track" tabindex="0">
${slides(count, id)}
  </ul>${more && `\n${more}`}
</section>`;

const indented = (code: string) => code.replace(/^/gm, "  ");

export const guide: ComponentGuide = {
  lead: "A row of photos or cards that people browse sideways.",
  tile: {
    also: "slider gallery slideshow",
    size: "small",
  },
  sheets: ["carousel", "page-control", "stack"],
  samples: [
    {
      title: "Basic",
      note: "One at a time. A finger swipes, a trackpad scrolls, and the arrow keys work too.",
      columns: true,
      code: `<section class="[[carousel]]" aria-roledescription="carousel" aria-label="Photos">
  <ul class="[[carousel-track]]" tabindex="0">
    <li class="[[carousel-item]]" aria-label="1 of 3"><img src="/field.jpg" alt="Lupines under a wide sky" /></li>
    <li class="[[carousel-item]]" aria-label="2 of 3"><img src="/waves.jpg" alt="A green wave" /></li>
    <li class="[[carousel-item]]" aria-label="3 of 3"><img src="/window.jpg" alt="A window of colored glass" /></li>
  </ul>
</section>`,
    },
    {
      title: "With arrows",
      note: "They show while the pointer is over the row. A touch screen gets none, because a finger swipes.",
      columns: true,
      code: row(3, { more: arrows }),
    },
    {
      title: "With dots",
      columns: true,
      code: `<div class="stack stack-sm">
${indented(row(4, { id: "photo" }))}
  <nav class="[[page-control]]" aria-label="Photos">
${[1, 2, 3, 4].map((number) => `    <a class="page-control-dot" href="#photo-${number}" aria-label="Photo ${number} of 4"${number === 1 ? ' aria-current="true"' : ""}></a>`).join("\n")}
  </nav>
</div>`,
    },
    {
      title: "A shelf with the next one peeking in",
      note: "A part of the next photo tells people there is more.",
      wide: true,
      code: row(4, { style: ' [[style="--ab-carousel-size: 40%"]]', more: arrows }),
    },
    {
      title: "In the middle",
      note: "Each photo stops in the middle, with a little of its neighbors at the sides.",
      columns: true,
      code: row(4, { names: " [[carousel-center]]" }),
    },
  ],
  classes: [
    ["Parts", "carousel-track carousel-item carousel-previous carousel-next"],
    ["Where it stops", "carousel-center"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-carousel-size", "The width of one item, as a share of the row or a length"],
        ["--ab-carousel-gap", "The space between items"],
        [
          "--ab-carousel-inset",
          "The space before the first and after the last, for a row that runs to the edges",
        ],
        ["--ab-carousel-radius", "The corners of an item"],
        ["--ab-carousel-button-size", "The size of the arrows"],
        ["--ab-carousel-button-inset", "How far the arrows stand from the sides"],
        ["--ab-carousel-shadow", "The shadow under the arrows"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the row, and tell the place of each item, such as “2 of 5”.",
        'tabindex="0" lets the keyboard reach a row of photos. A row with links in it doesn’t need it.',
        "Nothing moves by itself, so there is nothing to pause.",
        "Few things belong here. What people must see goes in a list or a grid.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The row starts on the right and runs to the left, and the arrows trade places.",
    },
  ],
};
