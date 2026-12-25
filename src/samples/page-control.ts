import { classesOf, colors, each, label } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const photos = [
  ["field", "Lupines under a wide sky"],
  ["waves", "A green wave"],
  ["window", "A window of colored glass"],
] as const;

const pages = (id: string, count: number) =>
  Array.from({ length: count }, (_, index) => {
    const [file, alt] = photos[index % photos.length] ?? photos[0];
    return `    <li class="carousel-item" id="${id}-${index + 1}" aria-label="${index + 1} of ${count}"><img src="/${file}.jpg" alt="${alt}" /></li>`;
  }).join("\n");

const dots = (id: string, name: string, count: number) =>
  Array.from(
    { length: count },
    (_, index) =>
      `  <a class="page-control-dot" href="#${id}-${index + 1}" aria-label="${name} ${index + 1} of ${count}"${index ? "" : ' aria-current="true"'}></a>`,
  ).join("\n");

const row = (id: string, name: string, list: string) =>
  `<section class="carousel" aria-roledescription="carousel" aria-label="${name}">
  <ul class="carousel-track" tabindex="0">
${list}
  </ul>
</section>`;

const colored = each(
  colors,
  (color) => `<nav class="page-control [[page-control-${color}]]" aria-label="${label(color)}">
${dots(color, "Page", 3)}
</nav>`,
);

export const guide: ComponentGuide = {
  lead: "The dots under pages that people swipe. The bright one is the page they see.",
  tile: {
    also: "dots carousel pages",
    html: `<nav class="page-control">
  <a class="page-control-dot" href="/" aria-current="true"></a>
  <a class="page-control-dot" href="/"></a>
  <a class="page-control-dot" href="/"></a>
  <a class="page-control-dot" href="/"></a>
</nav>`,
  },
  sheets: ["page-control", "carousel"],
  samples: [
    {
      title: "Basic",
      note: "Under a carousel. Each dot is a link to the id of its page.",
      columns: true,
      code: `<div>
${row("photo", "Photos", pages("photo", 3))
  .replace(/^/gm, "  ")
  .replace(/ id="photo-(\d)"/g, ' [[id="photo-$1"]]')}
  <nav class="[[page-control]]" aria-label="Photos">
    <a class="[[page-control-dot]]" [[href="#photo-1"]] aria-label="Photo 1 of 3" [[aria-current="true"]]></a>
    <a class="[[page-control-dot]]" [[href="#photo-2"]] aria-label="Photo 2 of 3"></a>
    <a class="[[page-control-dot]]" [[href="#photo-3"]] aria-label="Photo 3 of 3"></a>
  </nav>
</div>`,
    },
    {
      title: "Colors",
      note: "Without one, the dots have the color of the text.",
      columns: true,
      code: colored,
      // There are no pages here for the dots to lead to.
      live: colored.replace(/href="#[^"]*"/g, 'href="#"'),
    },
    {
      title: "Many pages",
      note: "Nine dots show at most. The row slides along, with the bright one in the middle.",
      columns: true,
      code: `<div>
${row("view", "Views", `${pages("view", 1)}\n    <!-- 11 more -->`).replace(/^/gm, "  ")}
  <nav class="page-control" aria-label="Views">
  ${dots("view", "View", 1)}
    <!-- 11 more -->
  </nav>
</div>`,
      live: `<div>
${row("view", "Views", pages("view", 12))}
<nav class="page-control" aria-label="Views">
${dots("view", "View", 12)}
</nav>
</div>`,
    },
  ],
  classes: [["Color", classesOf("page-control", colors)]],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-page-control-color", "A color of your own"],
        ["--ab-page-control-dot", "The size of a dot"],
        ["--ab-page-control-gap", "The space between dots"],
        ["--ab-page-control-target", "How tall the part is that a finger can press"],
        ["--ab-page-control-max", "How many dots show at most"],
        ["--ab-page-control-dim", "How bright the other dots are"],
        ["--ab-page-control-edge", "How small the dots at the ends of a long row get"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the nav, and each dot by where it leads, such as “Photo 2 of 3”.",
        "The dots are one stop of the Tab key. The arrow keys move along them.",
        "A mouse can’t swipe. Give people buttons too, or show the pages side by side.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first dot stands on the right, as the first page does.",
    },
  ],
};
