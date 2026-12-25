import { classesOf, colors, each, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const mina = (names: string) =>
  `<span class="avatar ${names}" role="img" aria-label="Mina Rahimi">MR</span>`;

export const guide: ComponentGuide = {
  lead: "Shows who someone is, with a picture or with initials.",
  tile: {
    also: "profile picture user",
    html: `<div class="avatar-group">
  <img class="avatar" src="/tulips.jpg" alt="" />
  <img class="avatar" src="/lupines.jpg" alt="" />
  <span class="avatar">+5</span>
</div>`,
  },
  sheets: ["avatar", "indicator"],
  samples: [
    {
      title: "Basic",
      code: `<img class="[[avatar]]" src="/tulips.jpg" alt="Leila Ahmadi" />`,
    },
    { title: "Colors", code: each(colors, (color) => mina(`[[avatar-${color}]]`)) },
    { title: "Sizes", code: each(sizes, (size) => mina(`[[avatar-${size}]]`)) },
    {
      title: "Initials",
      note: "For people without a picture. One or two letters.",
      code: `<span class="avatar" [[role="img" aria-label="Mina Rahimi"]]>MR</span>`,
    },
    {
      title: "A group",
      code: `<div class="[[avatar-group]]" role="group" aria-label="Reviewers">
  <img class="avatar" src="/tulips.jpg" alt="Leila Ahmadi" />
  <span class="avatar avatar-primary" role="img" aria-label="Mina Rahimi">MR</span>
  <img class="avatar" src="/lupines.jpg" alt="Navid Karimi" />
  <span class="avatar" role="img" aria-label="Two more reviewers">+2</span>
</div>`,
    },
    {
      title: "Square",
      note: "For a team, a shop or an app.",
      code: `<img class="avatar avatar-lg [[avatar-square]]" src="/magnolia.jpg" alt="Magnolia Flowers" />
<span class="avatar avatar-lg avatar-accent [[avatar-square]]" role="img" aria-label="Cove">C</span>`,
    },
    {
      title: "With an online dot",
      code: `<span class="[[indicator indicator-circle indicator-bottom indicator-success]]">
  <span class="avatar" role="img" aria-label="Mina Rahimi, online">MR</span>
  <span class="[[indicator-item]]" aria-hidden="true"></span>
</span>`,
    },
  ],
  classes: [
    ["Color", classesOf("avatar", colors)],
    ["Size", classesOf("avatar", sizes)],
    ["Shape", "avatar-square"],
    ["Around several", "avatar-group"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-avatar-size", "The width and the height"],
        ["--ab-avatar-radius", "The corners"],
        ["--ab-avatar-color", "The color behind the initials"],
        ["--ab-avatar-content", "The color of the initials"],
        ["--ab-avatar-gap", "In a group, the gap where one stands over the next"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Initials need the whole name in aria-label, or people hear “M R”.",
        "Is the name written beside it? Then hide the avatar, with an empty alt or aria-hidden.",
        "Something to press goes around it: a link or a button, with the name.",
      ],
    },
    {
      title: "Right-to-left",
      text: "A group starts on the right. The plus of a count stays in front of its number.",
    },
  ],
};
