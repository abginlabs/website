import { classesOf, each, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Puts things in a column, a row or on top of each other, with even space between them.",
  tile: {
    also: "space gap column row layout",
    size: "small",
  },
  sheets: ["stack"],
  samples: [
    {
      title: "Basic",
      note: "A column. Each thing is as wide as the stack.",
      columns: true,
      code: `<div class="[[stack]]">
  <button class="btn">Photo</button>
  <button class="btn">Note</button>
  <button class="btn">File</button>
</div>`,
    },
    {
      title: "A row",
      note: "It wraps when there is no room.",
      code: `<div class="stack [[stack-horizontal]]">
  <button class="btn">Photo</button>
  <button class="btn">Note</button>
  <button class="btn">File</button>
</div>`,
    },
    {
      title: "Sizes",
      note: "The space between things, by the five gaps of Abgin.",
      wide: true,
      code: each(
        sizes,
        (size) => `<div class="stack stack-horizontal [[stack-${size}]]">
  <span class="badge">${sizeNames[size]}</span>
  <span class="badge">Note</span>
  <span class="badge">File</span>
</div>`,
      ),
    },
    {
      title: "Push something to the end",
      wide: true,
      code: `<div class="stack stack-horizontal">
  <button class="btn">Cancel</button>
  <span class="[[stack-spacer]]"></span>
  <button class="btn btn-primary">Save</button>
</div>`,
    },
    {
      title: "Line things up",
      wide: true,
      code: each(
        ["start", "center", "end"],
        (side) => `<div class="stack [[stack-${side}]]">
  <button class="btn">Photo</button>
  <button class="btn">A longer note</button>
</div>`,
      ),
    },
    {
      title: "Layers",
      note: "The last one is on top.",
      columns: true,
      code: `<div class="stack [[stack-layered]] stack-end">
  <img src="/waves.jpg" alt="A green wave" style="inline-size: 100%" />
  <span class="badge badge-lg">Today</span>
</div>`,
    },
  ],
  classes: [
    ["Direction", "stack-horizontal stack-layered"],
    ["Parts", "stack-spacer"],
    ["Line up", "stack-start stack-center stack-end"],
    ["Space", classesOf("stack", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [["--ab-stack-gap", "The space between things"]],
    },
    {
      title: "Accessibility",
      points: [
        "Screen readers and the Tab key follow the order of the code, so write it in the order people read.",
        "Text over a picture needs enough contrast.",
      ],
    },
    {
      title: "Right-to-left",
      text: "A row starts on the right, and what is pushed to the end stands on the left.",
    },
  ],
};
