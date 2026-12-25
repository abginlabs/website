import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Shows how far people are in a task with a few parts.",
  tile: {
    also: "wizard progress stepper",
    size: "tiny",
  },
  sheets: ["steps"],
  samples: [
    {
      title: "Basic",
      note: "Mark only the step people are at. The ones before it get a check by themselves.",
      wide: true,
      code: `<ol class="[[steps]]" aria-label="Checkout">
  <li>Cart</li>
  <li>Address</li>
  <li [[aria-current="step"]]>Payment</li>
  <li>Review</li>
</ol>`,
    },
    {
      title: "Colors",
      wide: true,
      code: each(
        colors,
        (color) => `<ol class="steps [[steps-${color}]]" aria-label="${label(color)}">
  <li>Cart</li>
  <li aria-current="step">${label(color)}</li>
  <li>Review</li>
</ol>`,
      ),
    },
    {
      title: "Sizes",
      wide: true,
      code: each(
        sizes,
        (size) => `<ol class="steps [[steps-${size}]]" aria-label="${sizeNames[size]}">
  <li>Cart</li>
  <li aria-current="step">${sizeNames[size]}</li>
  <li>Review</li>
</ol>`,
      ),
    },
    {
      title: "Vertical",
      note: "For long names, or more than five steps on a phone.",
      wide: true,
      code: `<ol class="steps [[steps-vertical]]" aria-label="Your account">
  <li>Choose a name</li>
  <li aria-current="step">Tell us where you live</li>
  <li>Invite the people you work with</li>
</ol>`,
    },
    {
      title: "With a note under each name",
      wide: true,
      code: `<ol class="steps" aria-label="Your order">
  <li>Packed [[<small>Monday</small>]]</li>
  <li aria-current="step">On its way [[<small>Today</small>]]</li>
  <li>Delivered [[<small>Thursday</small>]]</li>
</ol>`,
    },
    {
      title: "Go back to a step",
      note: "Put a link in a step, and the circle can be pressed too.",
      wide: true,
      code: `<ol class="steps" aria-label="Booking">
  <li><a [[href="/booking/dates"]]>Dates</a></li>
  <li><a [[href="/booking/room"]]>Room</a></li>
  <li aria-current="step">Payment</li>
</ol>`,
    },
  ],
  classes: [
    ["Direction", "steps-vertical"],
    ["Color", classesOf("steps", colors)],
    ["Size", classesOf("steps", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-steps-color", "The color of this step and the ones that are done"],
        ["--ab-steps-content", "The number on that color"],
        ["--ab-steps-track", "The line to the steps that come"],
        ["--ab-steps-marker", "The size of a circle"],
        ["--ab-steps-line", "How thick the lines are"],
        ["--ab-steps-gap", "The space between a circle and its line"],
        ["--ab-steps-font-size", "The size of the names"],
        ["--ab-steps-check", "The mark of a step that is done"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the list, such as “Checkout”.",
        "The checks are only drawn. Add a hidden word such as “done” if people need to hear it.",
        "When the step changes without a new page, say it: “Step 3 of 4, Payment”.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first step stands on the right. There is nothing to set.",
    },
  ],
};
