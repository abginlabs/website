import type { ComponentGuide } from "../lib/docs/sample";

const row = (...names: string[]) => names.map((name) => `{{${name}.icon icon-lg}}`).join("\n");

export const guide: ComponentGuide = {
  lead: "Bring the icon set you like. Abgin draws its icons while your site is built, so no icon code reaches the browser.",
  sheets: ["icon"],
  samples: [
    {
      title: "Basic",
      plain: true,
      note: "Any SVG works. The icon class fits it to the text beside it.",
      more: ["Colors and sizes", "/docs/components/icon/"],
      code: `<button class="btn">{{plus.icon}}New event</button>
<span>{{calendar.icon}} Sunday</span>`,
    },
    {
      title: "A whole set",
      formerly: ["use-an-icon-set"],
      note: "Say once which set you use, then call icons by their name. A wrong name stops the build, so no icon is ever missing.",
      code: `import { [[createIconSet, hugeicons]] } from "@abgin/icons";
import * as icons from "@hugeicons/core-free-icons";

export const icon = [[createIconSet({ icons, ...hugeicons })]];

icon.render("home-01");
icon.render("search-01");
icon.render("settings-02");`,
      live: row("home", "search", "settings"),
    },
    {
      title: "Your own files",
      code: `import { createIconSet } from "@abgin/icons";
import leaf from "./icons/leaf.svg?raw";

const own = createIconSet({ [[icons: { leaf }]] });

own.render("leaf");`,
      live: row("leaf"),
    },
    {
      title: "Without a build step",
      note: "An element for plain HTML pages. It draws the icon in the browser.",
      code: `<ab-icon [[name="heart"]]></ab-icon>

<script type="module">
  import { [[defineIconElement]] } from "@abgin/icons/element";
  import { icon } from "./icons.js";

  defineIconElement(icon);
</script>`,
      live: row("heart"),
    },
  ],
  settings: [
    [
      "label",
      "What the icon says when it stands alone. Without it, screen readers pass over the icon.",
    ],
    ["size", "xs, sm, md, lg or xl."],
    ["color", "One of the eight colors, such as primary."],
    ["flip", "Turns it round in a page from right to left, for an arrow."],
    ["spin", "Keeps it turning, for something that is going on."],
    ["strokeWidth", "How thick the lines of an outline icon are."],
    ["class", "More classes on the icon."],
    ["attributes", "More attributes on the icon."],
  ],
  rows: [
    {
      title: "Font Awesome and Lucide",
      text: "Both work the same way. For another set, say which attributes its icons need and how its names are written.",
      code: `import { createIconSet, [[fontAwesome, lucide]] } from "@abgin/icons";
import * as solid from "@fortawesome/free-solid-svg-icons";
import * as lines from "lucide";

const fa = createIconSet({ icons: solid, ...fontAwesome });
const lu = createIconSet({ icons: lines, ...lucide });

fa.render("house");
lu.render("house");`,
    },
    {
      title: "Options in use",
      code: `icon.render("search-01", [[{ label: "Search", size: "lg", strokeWidth: 2 }]]);`,
    },
    {
      title: "Stay safe",
      text: "An icon becomes part of the page as it is. Take icons from a package or your own files, never from what people type.",
    },
    {
      title: "Accessibility",
      points: [
        "An icon beside a word needs no label.",
        "A button with only an icon needs an aria-label that says what it does.",
        "Use one set in the whole app, and don't mix lines with filled shapes.",
      ],
    },
  ],
};
