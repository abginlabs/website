import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const inbox = (names: string, count: string, name: string) => `<span class="indicator${names}">
  <button class="btn btn-square" aria-label="${name}">{{mail}}</button>
  <span class="indicator-item" aria-hidden="true">${count}</span>
</span>`;

const person = (status: string, picture: string) =>
  `<span class="indicator [[indicator-circle indicator-bottom]]">
  ${picture}
  <span class="indicator-item [[status status-${status}]]" aria-hidden="true"></span>
</span>`;

export const guide: ComponentGuide = {
  lead: "A count or a dot on the corner of something, to say that something new is waiting.",
  tile: {
    also: "count notification badge dot",
  },
  sheets: ["indicator", "avatar", "status"],
  samples: [
    {
      title: "Basic",
      code: `<span class="[[indicator]]">
  <button class="btn btn-square" aria-label="Inbox, 3 unread">{{mail}}</button>
  <span class="[[indicator-item]]" aria-hidden="true">3</span>
</span>`,
    },
    {
      title: "Colors",
      code: each(colors, (color) =>
        inbox(` [[indicator-${color}]]`, "3", `${label(color)}, 3 unread`),
      ),
    },
    {
      title: "Sizes",
      code: each(sizes, (size) =>
        inbox(` [[indicator-${size}]]`, "3", `${sizeNames[size]}, 3 unread`),
      ),
    },
    {
      title: "A dot",
      note: "Leave it empty, and it is a dot.",
      code: `<span class="indicator">
  <button class="btn btn-square" aria-label="Notifications, some are new">{{bell}}</button>
  [[<span class="indicator-item" aria-hidden="true"></span>]]
</span>`,
    },
    {
      title: "A long count",
      note: "It grows to the inside. Shorten what is over 99.",
      code: inbox("", "[[99+]]", "Inbox, 128 unread"),
    },
    {
      title: "On an avatar",
      note: "On something round it moves in from the corner. The dot has a shape for each status.",
      code: [
        person(
          "online",
          `<img class="avatar avatar-lg" src="/tulips.jpg" alt="Leila Ahmadi, online" />`,
        ),
        person(
          "busy",
          `<span class="avatar avatar-lg" role="img" aria-label="Arash Karimi, busy">AK</span>`,
        ),
      ].join("\n"),
    },
    {
      title: "In every corner",
      code: [
        inbox("", "1", "Top, at the end"),
        inbox(" [[indicator-start]]", "2", "Top, at the start"),
        inbox(" [[indicator-bottom]]", "3", "Bottom, at the end"),
        inbox(" [[indicator-bottom indicator-start]]", "4", "Bottom, at the start"),
      ].join("\n"),
    },
  ],
  classes: [
    ["Parts", "indicator-item"],
    ["Color", classesOf("indicator", colors)],
    ["Place", "indicator-circle indicator-bottom indicator-start"],
    ["Size", classesOf("indicator", sizes)],
  ],
  rows: [
    {
      title: "Room around it",
      text: "The count stands half outside. Leave space around the button, and don’t put it in a box that cuts off what sticks out.",
    },
    {
      title: "Customize",
      settings: [
        ["--ab-indicator-color", "The fill"],
        ["--ab-indicator-content", "The number"],
        ["--ab-indicator-size", "How tall a count is"],
        ["--ab-indicator-dot", "How big a dot is"],
        ["--ab-indicator-inset", "How far in from the corner it stands"],
        ["--ab-indicator-ring", "The ring around it. Give it the color behind it"],
        ["--ab-indicator-ring-width", "How thick the ring is"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Put the news into the name of the button, such as “Inbox, 3 unread”, and change it with the count.",
        'Hide the count itself with aria-hidden="true", or it is read twice.',
      ],
    },
    {
      title: "Right-to-left",
      text: "The end is on the left, so the count stands at the top left.",
    },
  ],
};
