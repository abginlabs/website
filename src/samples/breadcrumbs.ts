import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const trail = (
  names: string,
  last = "Buttons",
) => `<nav class="breadcrumbs ${names}" aria-label="${last}">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/docs">Docs</a></li>
    <li><a href="/docs/button" aria-current="page">${last}</a></li>
  </ol>
</nav>`;

export const guide: ComponentGuide = {
  lead: "The way from the first page to this one.",
  tile: {
    also: "path trail",
    size: "small",
  },
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<nav class="[[breadcrumbs]]" aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/docs">Docs</a></li>
    <li><a href="/docs/button" [[aria-current="page"]]>Button</a></li>
  </ol>
</nav>`,
    },
    {
      title: "Sizes",
      wide: true,
      code: each(sizes, (size) => trail(`[[breadcrumbs-${size}]]`, sizeNames[size])),
    },
    {
      title: "With icons",
      note: "Give the words a span of their own. An icon alone needs a name.",
      wide: true,
      code: `<nav class="breadcrumbs" aria-label="Files">
  <ol>
    <li><a href="/" aria-label="Home">{{home.icon}}</a></li>
    <li><a href="/photos">{{folder.icon}}<span>Photos</span></a></li>
    <li><a href="/photos/shiraz" aria-current="page">{{image.icon}}<span>Shiraz</span></a></li>
  </ol>
</nav>`,
    },
    {
      title: "Dots, slashes and other separators",
      note: "For an icon of your own, put it at the start of every item but the first.",
      wide: true,
      code: `${trail("[[breadcrumbs-slash]]", "Slashes")}
${trail("[[breadcrumbs-dot]]", "Dots")}
<nav class="breadcrumbs" aria-label="Your own">
  <ol>
    <li><a href="/">Home</a></li>
    <li>
      <span class="[[breadcrumbs-separator]]" aria-hidden="true">{{arrow-right.icon mirror-rtl}}</span>
      <a href="/docs" aria-current="page">Your own</a>
    </li>
  </ol>
</nav>`,
    },
  ],
  classes: [
    ["Between the pages", "breadcrumbs-slash breadcrumbs-dot breadcrumbs-separator"],
    ["At the end of the line", "breadcrumbs-end"],
    ["Size", classesOf("breadcrumbs", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-breadcrumbs-font-size", "The size of the text"],
        ["--ab-breadcrumbs-gap", "The space around each separator"],
        ["--ab-breadcrumbs-separator", "The separator, any SVG as a url()"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the nav, and keep the list in it, so people hear how many steps there are.",
        'The last one is this page: mark it with aria-current="page".',
        "The separators are only drawn. Nobody hears them.",
      ],
    },
    { title: "Right-to-left", text: "The way starts on the right, and the arrows turn around." },
  ],
};
