import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const tip = (
  id: string,
  text: string,
  names = "",
  place = "",
) => `<button class="btn" aria-describedby="${id}">${text}</button>
<span class="tooltip${names}" role="tooltip" popover="manual" id="${id}"${place}>On Friday</span>`;

/** Here they stay open, to see them side by side. */
const shown = (code: string) => code.replaceAll('class="tooltip', 'class="tooltip tooltip-open');

const inColors = each(colors, (color) =>
  tip(`tip-${color}`, label(color), ` [[tooltip-${color}]]`),
);
const inSizes = each(sizes, (size) => tip(`tip-${size}`, sizeNames[size], ` [[tooltip-${size}]]`));
const onSides = [
  tip("before", "Before", "", ` [[data-placement="inline-start center"]]`),
  tip("above", "Above", "", ` [[data-placement="block-start center"]]`),
  tip("below", "Below", "", ` [[data-placement="block-end center"]]`),
  tip("after", "After", "", ` [[data-placement="inline-end center"]]`),
].join("\n");

export const guide: ComponentGuide = {
  lead: "A few words that show when people point at a button, or reach it with the keyboard.",
  tile: {
    also: "hint hover",
    html: `<span class="tooltip docs-tile-open">Saves the document</span>`,
  },
  sheets: ["kbd"],
  samples: [
    {
      title: "Basic",
      note: "Point at the button. On a phone, hold it.",
      code: `<button class="btn btn-square" aria-label="Save" [[aria-describedby="save-tip"]]>{{check}}</button>
<span class="[[tooltip]]" role="tooltip" [[popover="manual" id="save-tip"]]>Saves the document</span>`,
    },
    {
      title: "Colors",
      note: "They stay open here, so you can compare them.",
      screen: {
        title: "Eight tooltips in their colors",
        height: 17,
        room: "middle",
        width: 46,
        tall: true,
      },
      code: inColors,
      live: shown(inColors),
    },
    {
      title: "Sizes",
      screen: {
        title: "Five tooltips in their sizes",
        height: 17,
        room: "middle",
        width: 46,
        tall: true,
      },
      code: inSizes,
      live: shown(inSizes),
    },
    {
      title: "From each side",
      note: "Without room it opens on the other side.",
      screen: {
        title: "A tooltip on each side",
        height: 11,
        room: "middle",
        width: 46,
        tall: true,
      },
      code: onSides,
      live: shown(onSides),
    },
    {
      title: "With a shortcut",
      code: `<button class="btn btn-square" aria-label="Search" aria-describedby="search-tip">{{search}}</button>
<span class="tooltip" role="tooltip" popover="manual" id="search-tip">Search [[<kbd class="kbd">⌘K</kbd>]]</span>`,
    },
  ],
  classes: [
    ["Color", classesOf("tooltip", colors)],
    ["State", "tooltip-open"],
    ["Size", classesOf("tooltip", sizes)],
  ],
  rows: [
    {
      title: "Wait a little",
      text: "It shows at once. Give it a time in milliseconds, for one tooltip or for a whole page.",
      code: `<span class="tooltip" role="tooltip" popover="manual" id="save-tip" data-delay="300">…</span>`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-tooltip-color", "The fill"],
        ["--ab-tooltip-content", "The text on that fill"],
        ["--ab-tooltip-bg", "The fill as drawn"],
        ["--ab-tooltip-fg", "The text as drawn"],
        ["--ab-tooltip-border", "The line around it"],
        ["--ab-tooltip-shadow", "The shadow"],
        ["--ab-tooltip-radius", "The corners"],
        ["--ab-tooltip-font-size", "The size of the text"],
        ["--ab-tooltip-padding-block", "The space above and below the text"],
        ["--ab-tooltip-padding-inline", "The space on both sides"],
        ["--ab-tooltip-max-size", "The widest it gets"],
        ["--ab-tooltip-arrow-size", "How far the arrow stands out"],
        ["--ab-tooltip-offset", "The space between the button and the tooltip"],
        ["--ab-tooltip-delay", "The time before it shows"],
        ["--ab-tooltip-close-delay", "The time before it goes"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Never put something people need only in a tooltip.",
        "aria-describedby adds it to the name of the button. A button with only an icon needs aria-label too.",
        "Escape closes it, and people can move the pointer onto it.",
        "Only text goes in. For a link or a button take a popover.",
      ],
    },
    {
      title: "Right-to-left",
      text: "Start and end change sides. There is nothing to set.",
    },
  ],
};
