import type { ComponentGuide } from "../lib/docs/sample";

const styles = [
  ["large-title", "Large title"],
  ["title-1", "Title 1"],
  ["title-2", "Title 2"],
  ["title-3", "Title 3"],
  ["headline", "Headline"],
  ["body", "Body"],
  ["callout", "Callout"],
  ["subheadline", "Subheadline"],
  ["footnote", "Footnote"],
  ["caption-1", "Caption 1"],
  ["caption-2", "Caption 2"],
] as const;

export const guide: ComponentGuide = {
  name: "Typography",
  lead: "A class for every size of text, so a title or a footnote looks the same on every screen.",
  sheets: ["type"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<header>
  <h2 class="[[type-large-title]]">Trips</h2>
  <p class="[[type-subheadline type-muted]]">Three coming up this spring</p>
</header>
<div>
  <p class="[[type-label]]">Next</p>
  <h3 class="[[type-title-3]]">Lakeside cabin</h3>
  <p class="[[type-footnote type-muted]]">Friday to Sunday</p>
</div>`,
    },
    {
      title: "All sizes",
      formerly: ["the-classes"],
      note: "Give a piece of text one of them. They grow when people make the text of their browser bigger.",
      wide: true,
      code: styles.map(([name, label]) => `<p class="[[type-${name}]]">${label}</p>`).join("\n"),
    },
    {
      title: "Lead, muted and label",
      wide: true,
      code: `<p class="[[type-lead]]">The first lines of an article, a little bigger.</p>
<p class="type-body [[type-muted]]">Text that matters less.</p>
<p class="[[type-label]]">Name of a group</p>`,
    },
    {
      title: "Headings without classes",
      formerly: ["headings-when-you-ask-for-them"],
      note: "On an article, every heading in it gets its size, and stands closer to what it opens.",
      more: ["Article text", "/docs/styling/prose/"],
      wide: true,
      code: `<article class="[[type-headings]]">
  <h2>The night ferry</h2>
  <p>It leaves the harbor at ten each evening.</p>
  <h3>Before you board</h3>
  <p>The cabins go first, so book a month ahead.</p>
</article>`,
    },
    {
      title: "Persian and Arabic",
      formerly: ["other-languages"],
      note: "Say the language, and no space comes between the joined letters.",
      wide: true,
      code: `<div [[lang="fa" dir="rtl"]]>
  <h3 class="type-title-2">کشتی شبانه</h3>
  <p class="type-body">هر شب ساعت ده از بندر راه می‌افتد.</p>
</div>`,
    },
  ],
  classes: [
    ["Titles", "type-title-1 type-title-2 type-headline"],
    ["Text", "type-body type-callout type-caption-1 type-caption-2"],
    ["More", "type-lead type-headings"],
  ],
  rows: [
    {
      title: "Fonts",
      text: "Each style brings letters that suit it, and a theme can bring its own. For one place, set the font there.",
      code: `.poster {
  [[--ab-theme-font-title]]: "Fraunces", serif;
  [[--ab-theme-font-text]]: "Inter", sans-serif;
}`,
    },
    {
      title: "Customize",
      settings: [
        [
          "--ab-type-title-1-size",
          "How big Title 1 is. Every class has its own, such as --ab-type-body-size.",
        ],
        ["--ab-type-title-1-leading", "The height of a line, as a part of the size."],
        ["--ab-type-title-1-weight", "How bold it is."],
        ["--ab-type-title-1-tracking", "The space between the letters, as a part of the size."],
        ["--ab-font-sans", "The letters of the page."],
        ["--ab-font-mono", "The letters of code and keys."],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "A class changes the look only. Choose h1, h2 or h3 by the place in the page, in order and without gaps.",
        "Nothing in Abgin is smaller than Caption 2, which is 11 pixels.",
        "Muted text still reads on every surface.",
      ],
    },
  ],
};
