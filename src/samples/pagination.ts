import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const page = (number: number, current = false) =>
  `    <li><a href="/results?page=${number}" aria-label="Page ${number}"${current ? ' aria-current="page"' : ""}>${number}</a></li>`;

const pages = (
  names: string,
  name: string,
) => `<nav class="pagination ${names}" aria-label="${name}">
  <ul>
${page(1, true)}
${page(2)}
${page(3)}
  </ul>
</nav>`;

export const guide: ComponentGuide = {
  lead: "Goes through long results, page by page.",
  tile: {
    also: "pages numbers next",
    size: "small",
  },
  samples: [
    {
      title: "Basic",
      code: `<nav class="[[pagination]]" aria-label="Results">
  <ul>
    <li><a href="/results?page=1" aria-label="Page 1" [[aria-current="page"]]>1</a></li>
    <li><a href="/results?page=2" aria-label="Page 2">2</a></li>
    <li><a href="/results?page=3" aria-label="Page 3">3</a></li>
  </ul>
</nav>`,
    },
    {
      title: "Colors",
      code: each(colors, (color) => pages(`[[pagination-${color}]]`, label(color))),
    },
    {
      title: "Sizes",
      wide: true,
      code: each(sizes, (size) => pages(`[[pagination-${size}]]`, sizeNames[size])),
    },
    {
      title: "Previous and next",
      note: "On the first page there is nothing before it, so that link leads nowhere.",
      code: `<nav class="pagination" aria-label="Orders">
  <ul>
    <li><a [[role="link" aria-disabled="true"]]>Previous</a></li>
${page(1, true)}
${page(2)}
${page(3)}
    <li><a href="/orders?page=2">Next</a></li>
  </ul>
</nav>`,
    },
    {
      title: "With gaps between the numbers",
      code: `<nav class="pagination" aria-label="Photos">
  <ul>
    <li><a href="/photos?page=4" aria-label="Previous page">{{arrow-left.mirror-rtl}}</a></li>
${page(1)}
    <li>[[<span>…</span>]]</li>
${page(4)}
${page(5, true)}
${page(6)}
    <li>[[<span>…</span>]]</li>
${page(12)}
    <li><a href="/photos?page=6" aria-label="Next page">{{arrow-right.mirror-rtl}}</a></li>
  </ul>
</nav>`,
    },
  ],
  classes: [
    ["Color", classesOf("pagination", colors)],
    ["Size", classesOf("pagination", sizes)],
  ],
  rows: [
    {
      title: "Without a new page",
      text: "Do you change the results in place? Then take buttons instead of links, and move the focus to the title of the results.",
      code: `<button type="button" aria-label="Page 2">2</button>`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-pagination-color", "The color of this page"],
        ["--ab-pagination-content", "The number on that color"],
        ["--ab-pagination-height", "The size of a number’s box"],
        ["--ab-pagination-font-size", "The size of the numbers"],
        ["--ab-pagination-target", "The least size a finger or a mouse can press"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the nav after what it goes through, such as “Results”.",
        "Give a number a whole name, such as “Page 2”.",
        'Mark this page with aria-current="page".',
      ],
    },
    {
      title: "Right-to-left",
      text: "The first page stands on the right. Put mirror-rtl on arrows, so they turn around.",
    },
  ],
};
