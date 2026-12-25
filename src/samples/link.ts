import type { ComponentGuide } from "../lib/docs/sample";

const colors = [
  ["primary", "Open the invoice"],
  ["secondary", "See the plan"],
  ["accent", "What’s new"],
  ["neutral", "Older messages"],
  ["info", "How it works"],
  ["success", "Your receipt"],
  ["warning", "Renew it"],
  ["error", "Close the account"],
];

export const guide: ComponentGuide = {
  lead: "Takes people to another page. For an action, use a button.",
  tile: {
    also: "anchor",
    html: `<a class="link link-primary" href="/refunds">Read more</a>`,
  },
  samples: [
    {
      title: "Basic",
      code: `<a class="[[link]]" href="/refunds">Read the refund policy</a>`,
    },
    {
      title: "Colors",
      code: colors
        .map(([color, label]) => `<a class="link [[link-${color}]]" href="/account">${label}</a>`)
        .join("\n"),
    },
    {
      title: "In a sentence",
      wide: true,
      code: `<p>
  Your order leaves tomorrow. You can <a class="[[link]]" href="/orders/184">follow it here</a>
  or <a class="[[link]]" href="/orders/184/address">change the address</a> until tonight.
</p>`,
    },
  ],
  classes: [
    [
      "Color",
      "link-primary link-secondary link-accent link-neutral link-info link-success link-warning link-error",
    ],
  ],
  rows: [
    {
      title: "Customize",
      settings: [["--ab-link-color", "The color"]],
    },
    {
      title: "Accessibility",
      points: [
        "Let the words say where the link goes. “Read the refund policy” says more than “click here”.",
        "Links stay underlined, so nobody has to see the color to find them.",
        "Say it in the text when a link opens a file or another site.",
        "The text is as large as the words around it.",
      ],
    },
  ],
};
