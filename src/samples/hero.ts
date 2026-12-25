import { classesOf, each, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

/** The title of a page is its h1. This page has one already, so the live title is a smaller heading. */
const hero = (code: string) => ({
  wide: true,
  code,
  live: code.replaceAll("<h1", "<h3").replaceAll("</h1>", "</h3>"),
});

const text = (title: string, lead: string, actions = "") => `  <div class="hero-content">
    <h1 class="hero-title">${title}</h1>
    <p class="hero-lead">${lead}</p>${actions && `\n${actions}`}
  </div>`;

const button = `    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="/start">Start free</a>
    </div>`;

export const guide: ComponentGuide = {
  lead: "The big opening of a page: what this is, and the one thing to do next.",
  tile: {
    also: "landing header banner",
    plain: true,
    size: "tiny",
    html: `<section class="hero hero-center hero-xs">
  <div class="hero-content">
    <h1 class="hero-title">Notes your team can find</h1>
    <div class="hero-actions"><span class="btn btn-primary btn-lg">Start free</span></div>
  </div>
</section>`,
  },
  sheets: ["hero"],
  samples: [
    {
      title: "Basic",
      ...hero(`<section class="[[hero]]">
  <div class="[[hero-content]]">
    <h1 class="[[hero-title]]">Notes your team can find</h1>
    <p class="[[hero-lead]]">Plans, meetings and decisions in one calm place.</p>
    <div class="[[hero-actions]]">
      <a class="btn btn-primary btn-lg" href="/start">Start free</a>
      <a class="btn btn-lg" href="/tour">See how it works</a>
    </div>
  </div>
</section>`),
    },
    {
      title: "Sizes",
      note: "The smallest and the largest of the five.",
      ...hero(
        each(
          ["xs", "xl"],
          (size) => `<section class="hero [[hero-${size}]]">
${text("Notes your team can find", "In one calm place.")}
</section>`,
        ),
      ),
    },
    {
      title: "Text beside a picture",
      note: "On a phone the picture goes under the text.",
      ...hero(`<section class="hero hero-sm">
${text("A week by the lake", "Seven days, one small house, no plans.", button)}
  <img class="[[hero-media]]" src="/lake.jpg" alt="A lake under the stars" />
</section>`),
    },
    {
      title: "Centered",
      ...hero(`<section class="hero [[hero-center]]">
${text("Notes your team can find", "Plans, meetings and decisions in one calm place.", button)}
</section>`),
    },
    {
      title: "Over a photo",
      note: "The photo moves a little slower than the page while people scroll.",
      ...hero(`<section class="hero [[hero-cover]]">
${text("Come and see the sea", "Rooms with a view of the waves, all year.", button)}
  <img class="hero-media" src="/waves.jpg" alt="" />
</section>`),
    },
  ],
  classes: [
    ["Parts", "hero-content hero-title hero-lead hero-actions hero-media"],
    ["Look", "hero-center hero-cover"],
    ["Size", classesOf("hero", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-hero-title-size", "The size of the title. It grows with the screen"],
        ["--ab-hero-title-tracking", "The space between its letters"],
        ["--ab-hero-lead-size", "The size of the text under it"],
        ["--ab-hero-measure", "The widest that text gets"],
        ["--ab-hero-padding", "The room above and below"],
        ["--ab-hero-gap", "The space between the text and the picture"],
        ["--ab-hero-content-gap", "The space between the title and the text"],
        [
          "--ab-hero-content-basis",
          "How wide the text wants to be. It decides when the picture goes under it",
        ],
        ["--ab-hero-media-basis", "How wide the picture wants to be"],
        ["--ab-hero-center-measure", "The widest a centered text gets"],
        ["--ab-hero-radius", "The corners of the picture"],
        ["--ab-hero-cover-height", "The least height over a photo"],
        ["--ab-hero-cover-padding", "The room at the sides over a photo"],
        ["--ab-hero-cover-ink", "The color of the text over a photo"],
        ["--ab-hero-scrim", "The shade between the photo and the text"],
        ["--ab-hero-drift", "How far the photo stays behind while people scroll"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Use the only h1 of the page for the title, and name the section by it with aria-labelledby.",
        "Write the text before the picture. Screen readers and the Tab key follow that order.",
        "A very bright photo may need a darker shade. Check the text on your own photo.",
        "A video as the picture needs a way to pause it.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The text stands on the right and the picture on the left. There is nothing to set.",
    },
  ],
};
