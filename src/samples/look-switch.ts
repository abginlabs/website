import type { ComponentGuide } from "../lib/docs/sample";

const chip = (group: string, value: string, label: string, dot = "") =>
  `      <label class="chip"><input type="radio" name="${group}" value="${value}" /> ${dot}${label}</label>`;

const styles = [
  ["standard", "Standard"],
  ["glass", "Glass"],
  ["neumorphism", "Neumorphism"],
  ["clay", "Clay"],
  ["jelly", "Jelly"],
  ["skeuo", "Skeuo"],
] as const;

const themes = [
  ["own", "Abgineh"],
  ["sadaf", "Sadaf"],
  ["golab", "Golab"],
  ["pesteh", "Pesteh"],
  ["zaferan", "Zaferan"],
] as const;

export const guide: ComponentGuide = {
  lead: "Lets visitors choose the style, the colors, and light or dark. Your site remembers it.",
  tile: {
    also: "theme switcher dark mode style",
    size: "small",
    html: `<div class="chip-group">
  <label class="chip"><input type="radio" name="look" checked />Glass</label>
  <label class="chip"><input type="radio" name="look" />Clay</label>
  <label class="chip"><input type="radio" name="look" />Jelly</label>
</div>`,
  },
  sheets: ["look-switch", "swap", "chip"],
  samples: [
    {
      title: "Basic",
      note: "The style alone. Here only the box around it changes, on your site the whole page.",
      wide: true,
      code: `<form class="[[look-switch]]" aria-label="Look">
  <fieldset class="field" [[data-look="style"]]>
    <legend class="field-label">Style</legend>
    <div class="chip-group">
${styles.map(([value, label]) => chip("style", value, label)).join("\n")}
    </div>
  </fieldset>
</form>`,
    },
    {
      title: "Style and theme",
      note: "Each dot shows the colors of its theme.",
      wide: true,
      code: `<form class="look-switch" aria-label="Style and theme">
  <fieldset class="field" data-look="style">
    <legend class="field-label">Style</legend>
    <div class="chip-group">
${styles
  .slice(0, 4)
  .map(([value, label]) => chip("both-style", value, label))
  .join("\n")}
    </div>
  </fieldset>
  <fieldset class="field" [[data-look="colors"]]>
    <legend class="field-label">Theme</legend>
    <div class="chip-group">
${themes
  .map(([value, label]) =>
    chip("both-colors", value, label, '<span class="[[look-switch-swatch]]"></span> '),
  )
  .join("\n")}
    </div>
  </fieldset>
</form>`,
    },
    {
      title: "Light and dark",
      plain: true,
      wide: true,
      code: `<form class="look-switch" aria-label="Light and dark">
  <div class="[[look-switch-mode]]">
    <button type="button" class="btn btn-circle btn-ghost" aria-pressed="false" aria-label="Dark" [[data-look="dark"]]>
      <span class="swap swap-theme" aria-hidden="true">{{sun}}{{moon}}</span>
    </button>
    <label class="field-inline">
      <input class="toggle" type="checkbox" role="switch" [[data-look="system"]] />
      <span class="field-label">Same as the device</span>
    </label>
  </div>
</form>`,
    },
  ],
  classes: [["Parts", "look-switch-mode look-switch-swatch"]],
  rows: [
    {
      title: "Start it",
      text: "It shows only the styles and themes that your page has loaded.",
      code: `import { startLook } from "@abgin/styles/look";

const form = document.querySelector(".look-switch");
startLook(form);
form.addEventListener("abgin:look", ({ detail }) => {
  console.log(detail.style, detail.colors, detail.mode);
});`,
    },
    {
      title: "No flash on the next visit",
      text: "Put this in the head, so the page starts in the look people chose.",
      code: `<script type="module">
  import { restoreLook } from "@abgin/styles/look";
  restoreLook();
</script>`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-look-switch-main", "The middle of a dot. The script sets it"],
        ["--ab-look-switch-page", "The ring of a dot. The script sets it"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Each group is a fieldset with a legend, so people hear what they choose.",
        "The dots are only pictures. The name of a theme is in words.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first choice stands on the right. There is nothing to set.",
    },
  ],
};
