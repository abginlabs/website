import type { ComponentGuide } from "../lib/docs/sample";

const shapes = [
  ["circle", "tulips", "Tulips"],
  ["squircle", "lupines", "Lupines"],
  ["hexagon", "magnolia", "Magnolias"],
  ["diamond", "tulips", "Tulips"],
  ["flower", "lupines", "Lupines"],
  ["blob", "magnolia", "Magnolias"],
  ["arch", "tulips", "Tulips"],
] as const;

export const guide: ComponentGuide = {
  lead: "Cuts a picture to a shape.",
  tile: {
    also: "mask shape hexagon image",
    html: `<img class="cutout cutout-hexagon" src="/magnolia.jpg" alt="" width="104" />`,
  },
  sheets: ["cutout"],
  samples: [
    {
      title: "Basic",
      code: `<img class="[[cutout cutout-hexagon]]" src="/magnolia.jpg" alt="Magnolias" width="160" />`,
    },
    {
      title: "All shapes",
      note: "The class goes on the picture itself.",
      code: shapes
        .map(
          ([shape, file, alt]) =>
            `<img class="cutout [[cutout-${shape}]]" src="/${file}.jpg" alt="${alt}" width="88" />`,
        )
        .join("\n"),
    },
    {
      title: "An app icon",
      note: "The smooth corners of an icon on a phone.",
      code: ["lupines", "tulips", "magnolia"]
        .map(
          (file) =>
            `<a href="/${file}"><img class="cutout [[cutout-squircle]]" src="/${file}.jpg" alt="Open ${file}" width="64" /></a>`,
        )
        .join("\n"),
    },
  ],
  classes: [
    [
      "Shape",
      "cutout-circle cutout-squircle cutout-hexagon cutout-diamond cutout-flower cutout-blob cutout-arch",
    ],
  ],
  rows: [
    {
      title: "Size",
      text: "The picture keeps the width you give it, and the shape sets the height. The arch is taller than wide, the others are square.",
    },
    {
      title: "Accessibility",
      points: [
        "The shape changes nothing for a screen reader. The picture keeps its alt.",
        "In a link or a button the focus ring goes around the link, so the shape doesn’t cut it.",
      ],
    },
    { title: "Right-to-left", text: "The shapes are the same." },
  ],
};
