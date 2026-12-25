import type { ComponentGuide } from "../lib/docs/sample";

const sizes = ["xs", "sm", "md", "lg", "xl"];

export const guide: ComponentGuide = {
  lead: "Joins buttons and fields that work together into one piece.",
  tile: {
    also: "button group",
    size: "small",
    html: `<div class="join">
  <button class="btn join-item">Day</button>
  <button class="btn join-item">Week</button>
</div>`,
  },
  samples: [
    {
      title: "Basic",
      code: `<div class="[[join]]" role="group" aria-label="Page">
  <button class="btn [[join-item]]">Previous</button>
  <button class="btn [[join-item]]">Today</button>
  <button class="btn [[join-item]]">Next</button>
</div>`,
    },
    {
      title: "Sizes",
      code: sizes
        .map(
          (size) => `<div class="join [[join-${size}]]" role="group" aria-label="Zoom">
  <button class="btn join-item">Out</button>
  <button class="btn join-item">In</button>
</div>`,
        )
        .join("\n"),
    },
    {
      title: "Search field with a button",
      code: `<form class="join" role="search">
  <input class="input [[join-item]]" type="search" placeholder="City or street" aria-label="Search" />
  <button class="btn btn-primary btn-square [[join-item]]" aria-label="Search">{{search}}</button>
</form>`,
    },
    {
      title: "Choose one",
      note: "A segmented control does this without a script.",
      code: `<div class="join" id="view" role="group" aria-label="View">
  <button class="btn join-item" [[aria-pressed="true"]]>Day</button>
  <button class="btn join-item" [[aria-pressed="false"]]>Week</button>
  <button class="btn join-item" [[aria-pressed="false"]]>Month</button>
</div>

<script type="module">
  for (const button of view.children)
    button.onclick = () => {
      for (const one of view.children) one.ariaPressed = one === button;
    };
</script>`,
    },
    {
      title: "Vertical",
      code: `<div class="join [[join-vertical]]" role="group" aria-label="Zoom">
  <button class="btn btn-square join-item" aria-label="Zoom in">{{plus}}</button>
  <button class="btn btn-square join-item" aria-label="Zoom out">{{minus}}</button>
</div>`,
    },
  ],
  classes: [
    ["Inside", "join-item"],
    ["Size", "join-xs join-sm join-md join-lg join-xl"],
    ["Direction", "join-vertical"],
  ],
  rows: [
    {
      title: "Accessibility",
      points: [
        'Give the group role="group" and a name with aria-label. A search uses a form with role="search".',
        "Each button keeps its own place in the Tab order.",
        "The focused one comes to the front, so its ring is never cut.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first item moves to the right, and the round corners move with it. There is nothing to set.",
    },
  ],
};
