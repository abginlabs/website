import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const folders = (names: string, name: string) => `<ul class="tree${names}" aria-label="${name}">
  <li>
    <details open>
      <summary class="tree-item">Photos</summary>
      <ul>
        <li>
          <details open>
            <summary class="tree-item">Shiraz</summary>
            <ul>
              <li><a class="tree-item" href="/garden">Garden.jpg</a></li>
              <li><a class="tree-item" href="/bazaar">Bazaar.jpg</a></li>
            </ul>
          </details>
        </li>
      </ul>
    </details>
  </li>
</ul>`;

export const guide: ComponentGuide = {
  lead: "Folders and what is in them, one inside the other.",
  tile: {
    also: "files folders nested",
    size: "small",
  },
  sheets: ["tree"],
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<ul class="[[tree]]" aria-label="Project">
  <li>
    <details open>
      <summary class="[[tree-item]]">src</summary>
      <ul>
        <li><a class="[[tree-item]]" href="/main" [[aria-current="page"]]>main.ts</a></li>
        <li><a class="tree-item" href="/theme">theme.ts</a></li>
      </ul>
    </details>
  </li>
  <li>
    <details>
      <summary class="tree-item">tests</summary>
      <ul>
        <li><a class="tree-item" href="/smoke">smoke.ts</a></li>
      </ul>
    </details>
  </li>
  <li><a class="tree-item" href="/readme">README.md</a></li>
</ul>`,
    },
    {
      title: "Colors",
      note: "The color of the row people are on.",
      columns: true,
      code: each(
        colors,
        (color) => `<ul class="tree [[tree-${color}]]" aria-label="${label(color)}">
  <li><a class="tree-item" href="/file" aria-current="page">${label(color)}</a></li>
</ul>`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) => `<ul class="tree [[tree-${size}]]" aria-label="${sizeNames[size]}">
  <li>
    <details open>
      <summary class="tree-item">${sizeNames[size]}</summary>
      <ul>
        <li><a class="tree-item" href="/main">main.ts</a></li>
      </ul>
    </details>
  </li>
</ul>`,
      ),
    },
    {
      title: "With lines",
      note: "They help in a deep tree.",
      columns: true,
      code: folders(" [[tree-lines]]", "Library"),
    },
    {
      title: "Disabled",
      columns: true,
      code: `<ul class="tree" aria-label="Shared">
  <li><a class="tree-item" href="/plans">Plans</a></li>
  <li><a class="tree-item" href="/salaries" [[aria-disabled="true"]]>Salaries</a></li>
</ul>`,
    },
  ],
  classes: [
    ["Parts", "tree-item"],
    ["Look", "tree-lines"],
    ["Color", classesOf("tree", colors)],
    ["Size", classesOf("tree", sizes)],
  ],
  rows: [
    {
      title: "Keys",
      points: [
        "Up and Down go to the next row that shows, Home and End to the first and the last.",
        "Right opens a folder or goes into it. Left closes it or goes up.",
        "Letters go to the next name that starts with them.",
      ],
    },
    {
      title: "Customize",
      settings: [
        ["--ab-tree-color", "The color of the row people are on"],
        ["--ab-tree-height", "The height of a row"],
        ["--ab-tree-padding", "The space at its sides"],
        ["--ab-tree-font-size", "The size of the text"],
        ["--ab-tree-chevron", "The size of the arrow"],
        ["--ab-tree-gap", "The space between the arrow and the name"],
        ["--ab-tree-indent", "How far the rows of a folder stand in"],
        ["--ab-tree-guide", "The color of the lines"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the tree with aria-label.",
        "Without the script it still works: each row is a stop of the Tab key.",
        "On a phone more than three levels get narrow. Show one level per screen there.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The arrows stand on the right and point left, and the Left key opens a folder.",
    },
  ],
};
