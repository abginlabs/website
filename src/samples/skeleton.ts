import type { ComponentGuide } from "../lib/docs/sample";

const place = (names: string) => `<article class="card${names}
  <img class="card-media" src="/field.jpg" alt="Lupines under a wide sky" />
  <div class="card-body">
    <h3 class="card-title">Lake Tekapo</h3>
    <p>The lupines bloom until January.</p>
  </div>
</article>`;

const row = (name: string) => `  <li class="list-item">
    <span class="[[skeleton skeleton-circle]]"></span>
    <span class="list-content"><span class="list-title"><span class="[[skeleton]]">${name}</span></span></span>
  </li>`;

export const guide: ComponentGuide = {
  lead: "Holds the place of what is still loading, so nothing jumps when it arrives.",
  tile: {
    also: "placeholder loading shimmer",
    size: "small",
    html: `<div class="docs-tile-lines">
  <span class="skeleton" style="block-size: 4.5rem"></span>
  <span class="skeleton" style="block-size: 0.875rem"></span>
  <span class="skeleton" style="block-size: 0.875rem; inline-size: 60%"></span>
</div>`,
  },
  sheets: ["skeleton", "list"],
  samples: [
    {
      title: "Basic",
      note: "An empty box is as wide as its place. Around some text, it is as long as the text.",
      columns: true,
      code: `<div class="[[skeleton]]" style="block-size: 8rem" aria-hidden="true"></div>
<p aria-hidden="true"><span class="[[skeleton]]">Write about as much text here as you expect.</span></p>`,
    },
    {
      title: "A card",
      columns: true,
      code: `<article class="card" aria-hidden="true">
  <div class="card-media [[skeleton]]" style="block-size: 10rem"></div>
  <div class="card-body">
    <h3 class="card-title"><span class="[[skeleton]]">Name of a place</span></h3>
    <p><span class="[[skeleton]]">One short sentence about it.</span></p>
  </div>
</article>`,
    },
    {
      title: "A list",
      columns: true,
      code: `<ul class="list" [[aria-hidden="true"]]>
${row("A full name")}
${row("A longer full name")}
${row("Another name")}
</ul>`,
    },
    {
      title: "Over the real content",
      note: "Put it around what is there already. It hides everything and keeps the size.",
      columns: true,
      code: `[[<div class="skeleton" aria-hidden="true">]]
${place('">')
  .split("\n")
  .map((line) => "  " + line)
  .join("\n")}
[[</div>]]`,
      live: `<div class="skeleton" aria-hidden="true">${place('">')}</div>
${place('">')}`,
    },
  ],
  classes: [["Shape", "skeleton-circle"]],
  rows: [
    {
      title: "When it has loaded",
      text: "Put the content in its place, and say that the part of the page is ready.",
      code: `people.innerHTML = await loadPeople();
people.ariaBusy = "false";`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-skeleton-fill", "The gray"],
        ["--ab-skeleton-radius", "The corners"],
        ["--ab-skeleton-dim", "How far it fades as it pulses"],
        ["--ab-skeleton-size", "The size of the circle"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        'Hide it with aria-hidden="true", so nobody hears the text that only holds a place.',
        'Set aria-busy="true" on the part of the page that loads.',
        "With reduced motion it stands still.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The bars start on the right, like the text that replaces them.",
    },
  ],
};
