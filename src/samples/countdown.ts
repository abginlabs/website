import { classesOf, each, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const unit = (name: string) =>
  `  <span class="countdown-unit" data-unit="${name}"><span class="countdown-value"></span><span class="countdown-label">${name}</span></span>`;
const units = (...names: string[]) => names.map(unit).join("\n");

export const guide: ComponentGuide = {
  lead: "The time left until a moment. The digits roll as they change.",
  tile: {
    also: "timer clock",
    size: "small",
    html: `<div class="countdown">
  <span class="countdown-unit"><span class="countdown-value">12</span><span class="countdown-label">days</span></span>
  <span class="countdown-unit"><span class="countdown-value">08</span><span class="countdown-label">hours</span></span>
</div>`,
  },
  sheets: ["countdown"],
  samples: [
    {
      title: "Basic",
      note: "To a date. Without a zone it is the time on people’s own clock.",
      code: `<div class="[[countdown]]" role="timer" aria-label="Norouz begins in" [[data-countdown-to="2027-03-21"]]>
  <span class="[[countdown-unit]]" [[data-unit="days"]]>
    <span class="[[countdown-value]]"></span>
    <span class="[[countdown-label]]">days</span>
  </span>
${units("hours", "minutes", "seconds")}
</div>`,
    },
    {
      title: "Sizes",
      wide: true,
      code: each(
        sizes,
        (
          size,
        ) => `<div class="countdown [[countdown-${size}]]" role="timer" aria-label="Norouz begins in" data-countdown-to="2027-03-21">
${units("days", "hours")}
</div>`,
      ),
    },
    {
      title: "Fewer units",
      note: "Leave out what you don’t need. Without days, the hours count past 24.",
      code: `<div class="countdown" role="timer" aria-label="The sale ends in" data-countdown-to="2027-01-31T20:00:00Z">
${units("hours", "minutes")}
</div>`,
    },
    {
      title: "Count up",
      code: `<div class="countdown" role="timer" aria-label="This year is" [[data-countdown-from="2026-01-01"]]>
${units("days", "hours", "minutes", "seconds")}
</div>`,
    },
  ],
  classes: [
    ["Parts", "countdown-unit countdown-value countdown-label"],
    ["Made by the script", "countdown-digit countdown-text"],
    ["Size", classesOf("countdown", sizes)],
  ],
  rows: [
    {
      title: "When it ends",
      text: 'It stops at zero and sends an event. With data-countdown-after="up" it goes on and counts the time since.',
      code: `clock.addEventListener("abgin:countdown-end", () => {
  clock.replaceWith("The sale has ended.");
});`,
    },
    {
      title: "Customize",
      settings: [["--ab-countdown-size", "How big the numbers are"]],
    },
    {
      title: "Accessibility",
      points: [
        'role="timer" and a name say what it counts to.',
        "Screen readers read it when people ask, not every second.",
        "Say in words what happens at the end, such as “The sale has ended”.",
      ],
    },
    {
      title: "Right-to-left",
      text: "Days stand on the right. A number still reads from left to right, and a Persian page gets Persian digits.",
    },
  ],
};
