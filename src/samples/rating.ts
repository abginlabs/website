import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Asks how many stars something deserves, or shows its score.",
  tile: {
    also: "stars review",
    html: `<fieldset class="rating">
  <input type="radio" name="stay" />
  <input type="radio" name="stay" />
  <input type="radio" name="stay" />
  <input type="radio" name="stay" checked />
  <input type="radio" name="stay" />
</fieldset>`,
  },
  sheets: ["rating"],
  samples: [
    {
      title: "Basic",
      code: `<fieldset class="[[rating]]">
  <legend>How was your stay?</legend>
  <input type="radio" name="stay" value="1" aria-label="1 star" />
  <input type="radio" name="stay" value="2" aria-label="2 stars" />
  <input type="radio" name="stay" value="3" aria-label="3 stars" checked />
  <input type="radio" name="stay" value="4" aria-label="4 stars" />
  <input type="radio" name="stay" value="5" aria-label="5 stars" />
</fieldset>`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) =>
          `<meter class="rating [[rating-${color}]]" value="4" max="5" aria-label="${label(color)}"></meter>`,
      ),
    },
    {
      title: "Sizes",
      code: each(
        sizes,
        (size) =>
          `<meter class="rating [[rating-${size}]]" value="4" max="5" aria-label="${sizeNames[size]}"></meter>`,
      ),
    },
    {
      title: "Show a score",
      formerly: ["picking-and-showing"],
      note: "A meter fills a part of a star. Write the number beside it, people read that faster.",
      code: `[[<meter class="rating" value="4.5" max="5" aria-label="Average rating">]]</meter>
4.5 from 1,204 reviews`,
    },
  ],
  classes: [
    ["Color", classesOf("rating", colors)],
    ["Size", classesOf("rating", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-rating-color", "The fill of a chosen star"],
        ["--ab-rating-rim", "The edge of a chosen star"],
        ["--ab-rating-empty", "The outline of an empty star"],
        ["--ab-rating-star", "The size of a star"],
        ["--ab-rating-gap", "The space between the stars"],
        ["--ab-rating-count", "How many stars a meter shows, the same as its max"],
        ["--ab-rating-shape", "Another shape, as a picture"],
        ["--ab-rating-outline", "The outline of that shape"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "The legend asks the question, and each star says its number.",
        "The arrow keys move along the stars.",
        "Give a meter a name with aria-label.",
        "Leave all stars empty until someone picks one.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first star is on the right, and the stars fill toward the left.",
    },
  ],
};
