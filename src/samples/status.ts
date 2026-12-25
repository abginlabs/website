import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const dot = (names: string, text: string, around = "status-label") => `<span class="${around}">
  <span class="status ${names}" aria-hidden="true"></span>
  <span>${text}</span>
</span>`;

export const guide: ComponentGuide = {
  name: "Status dot",
  lead: "A small dot that says whether someone is there, or how something is going.",
  tile: {
    also: "dot online presence",
  },
  sheets: ["status", "status-motion"],
  samples: [
    {
      title: "Basic",
      code: `<span class="[[status-label]]">
  <span class="[[status status-online]]" aria-hidden="true"></span>
  <span>Online</span>
</span>`,
    },
    {
      title: "Online, busy, away and offline",
      note: "Each has a shape of its own, so it reads without color too.",
      code: [
        dot("[[status-online]]", "Online"),
        dot("[[status-busy]]", "Busy"),
        dot("[[status-away]]", "Away"),
        dot("[[status-offline]]", "Offline"),
      ].join("\n"),
    },
    {
      title: "Colors",
      note: "For anything else that can be good or bad, such as a server.",
      code: each(colors, (color) => dot(`[[status-${color}]]`, label(color))),
    },
    {
      title: "Sizes",
      note: "It follows the size of the text around it.",
      code: each(sizes, (size) => dot(`[[status-${size}]]`, sizeNames[size])),
    },
    {
      title: "Ping, pulse, bounce and blink",
      note: "For what is going on right now.",
      code: [
        dot("status-error [[status-ping]]", "On stage"),
        dot("status-success [[status-pulse]]", "In a call"),
        dot("status-info [[status-bounce]]", "Writing"),
        dot("status-warning [[status-blink]]", "Waiting"),
      ].join("\n"),
    },
    {
      title: "Live",
      note: "Three bars that rise and fall like a sound.",
      code: dot("status-error [[status-live]]", "On air"),
    },
    {
      title: "As a pill",
      note: "It can be a link or a button too.",
      code: [
        dot("status-success status-pulse", "All systems work", "status-label [[status-pill]]"),
        `<a class="status-label [[status-pill]]" href="/status">
  <span class="status status-warning" aria-hidden="true"></span>
  <span>Two trains are late</span>
</a>`,
      ].join("\n"),
    },
    {
      title: "With a second line",
      code: `<span class="status-label">
  <span class="status status-away" aria-hidden="true"></span>
  <span class="[[status-title]]">Mina Rahimi</span>
  <span class="[[status-note]]">Back at three</span>
</span>`,
    },
  ],
  classes: [
    ["Status", "status-online status-busy status-away status-offline"],
    ["Color", classesOf("status", colors)],
    ["Motion", "status-ping status-pulse status-bounce status-blink status-live"],
    ["Parts", "status-label status-title status-note"],
    ["Look", "status-pill"],
    ["Size", classesOf("status", sizes)],
  ],
  rows: [
    {
      title: "On an avatar",
      text: "Put the dot in an indicator, which sets it on the edge of the picture.",
      code: `<span class="indicator indicator-circle indicator-bottom">
  <span class="avatar" role="img" aria-label="Arash Karimi, busy">AK</span>
  <span class="indicator-item status status-busy" aria-hidden="true"></span>
</span>`,
    },
    {
      title: "When it changes",
      text: "The color flows to the new one. With this script a ring goes out of the dot once, so people see the change.",
      code: `import { status } from "@abgin/ui/status";

status.mount(document);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-status-color", "The color of the dot"],
        [
          "--ab-status-hole",
          "What shows through the parts that are cut out. Give it the color behind the dot",
        ],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Say the status in words next to the dot, and hide the dot.",
        'A dot alone needs role="img" and a name, such as “Away”.',
        "When the status changes, change the words too.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The dot stands to the right of its words, and the crescent of “Away” turns around.",
    },
  ],
};
