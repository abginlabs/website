import { classesOf, colors, each, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const mask = (source: string) =>
  `<span class="icon icon-xl [[icon-mask]]" [[style="--ab-icon-src: url(${source})"]] aria-hidden="true"></span>`;
/** The file of the sample, written into the page. */
const leaf = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20C4 9 11 4 20 4c0 9-5 16-16 16Zm0 0 8-8"/></svg>',
)}`;

export const guide: ComponentGuide = {
  lead: "Makes any icon fit the text beside it. Abgin brings no icons of its own, so you take the set you like.",
  tile: {
    also: "svg symbol",
    html: `{{heart.icon icon-xl icon-error}}
{{sun.icon icon-xl icon-warning}}
{{leaf.icon icon-xl icon-success}}`,
  },
  sheets: ["icon"],
  samples: [
    {
      title: "Basic",
      code: `<span>{{calendar.icon}} Sunday</span>
<button class="btn">{{plus.icon}}New event</button>`,
    },
    {
      title: "Colors",
      code: each(colors, (color) => `{{heart.icon icon-lg icon-${color}}}`),
    },
    {
      title: "Sizes",
      note: "They grow with the text around them.",
      code: each(sizes, (size) => `{{leaf.icon icon-${size}}}`),
    },
    {
      title: "From any icon set",
      formerly: ["use-the-icons-from-your-set"],
      note: "@abgin/icons writes the markup for Hugeicons, Font Awesome, Lucide or your own files, while your site is built.",
      code: `<script type="module">
  import { [[createIconSet, hugeicons]] } from "@abgin/icons";
  import * as icons from "@hugeicons/core-free-icons";

  const icon = createIconSet({ icons, ...hugeicons });

  document.querySelector("#home").innerHTML = [[icon.render("home-01", { label: "Home" })]];
</script>

<span id="home"></span>`,
      live: "{{home.icon icon-xl}}",
    },
    {
      title: "An image file in the text color",
      code: mask("/icons/leaf.svg"),
      live: mask(leaf),
    },
    {
      title: "Turning",
      note: "For something that is going on, such as an update.",
      code: `<button class="btn">{{settings.icon icon-spin}}Updating</button>`,
    },
  ],
  classes: [
    ["On the icon", "icon"],
    ["Color", classesOf("icon", colors)],
    ["Size", classesOf("icon", sizes)],
    ["More", "icon-mask icon-spin icon-flip"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-icon-size", "The size, as a share of the text"],
        ["--ab-icon-color", "The color. At first it is the color of the text"],
        ["--ab-icon-align", "How far it stands above or below the line"],
        ["--ab-icon-src", "The file for icon-mask"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "An icon beside a word is only for the eye: hide it with aria-hidden.",
        "A button with only an icon needs a name in aria-label.",
        "Never say something with the color of an icon alone.",
      ],
    },
    {
      title: "Right-to-left",
      text: "Icons stay as they are. Put icon-flip on arrows and others that point along the text, and they turn around.",
    },
  ],
};
