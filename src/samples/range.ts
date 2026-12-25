import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "A handle to drag along a track, for a rough amount.",
  tile: {
    also: "slider",
  },
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<input class="[[range]]" type="range" value="60" aria-label="Volume" />`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) =>
          `<input class="range [[range-${color}]]" type="range" value="60" aria-label="${label(color)}" />`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) =>
          `<input class="range [[range-${size}]]" type="range" value="60" aria-label="${sizeNames[size]}" />`,
      ),
    },
    {
      title: "From and to",
      note: "The script fills the part between the handles and writes the values over them.",
      columns: true,
      code: `<div class="[[range-pair]]" role="group" aria-label="Price" [[data-label="{value} €"]]>
  <input class="range" type="range" min="0" max="500" step="10" value="80" aria-label="Lowest price" />
  <input class="range" type="range" min="0" max="500" step="10" value="320" aria-label="Highest price" />
</div>`,
    },
    {
      title: "With its value",
      columns: true,
      code: `<div class="field">
  <label class="field-label" for="light">Light: <output for="light" id="shown">60</output> %</label>
  <input class="range" id="light" type="range" value="60" />
</div>

<script type="module">
  light.oninput = () => (shown.value = light.value);
</script>`,
    },
    {
      title: "Vertical",
      code: `<input class="range [[range-vertical]]" type="range" value="70" aria-label="Bass" />
<input class="range [[range-vertical]]" type="range" value="45" aria-label="Middle" />
<input class="range [[range-vertical]]" type="range" value="60" aria-label="Treble" />`,
    },
  ],
  classes: [
    ["Color", classesOf("range", colors)],
    ["Size", classesOf("range", sizes)],
    ["Direction", "range-vertical"],
    ["From and to", "range-pair range-bubble"],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-range-color", "The filled part and the ring of the handle"],
        ["--ab-range-track", "The empty part"],
        ["--ab-range-track-size", "How thick the track is"],
        ["--ab-range-size", "The size of the handle"],
        ["--ab-range-thumb", "The fill of the handle"],
        ["--ab-range-band", "The part between two handles"],
        ["--ab-range-target", "The height that reacts to a finger"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "The arrow keys, Page Up, Page Down, Home and End change the value.",
        "Show the number too when the exact value matters.",
        "Name both handles of a pair, such as “Lowest price” and “Highest price”.",
        "Use a stepper for a small number that has to be exact.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The value grows from right to left. A vertical one always grows upward.",
    },
  ],
};
