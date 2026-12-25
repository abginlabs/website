import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const zone = (id: string, icon: string, strong: string, extra = "") => `<div>
  <label class="[[file-input-zone]]">
    <input class="file-input" id="${id}" type="file" multiple${extra} />
    {{${icon}}}
    <strong>${strong}</strong>
    <span>or click to choose them</span>
  </label>
</div>`;

export const guide: ComponentGuide = {
  lead: "Picks files from the device, or takes them when people drop them.",
  tile: {
    also: "upload",
    size: "small",
  },
  sheets: ["file-input"],
  kinds: true,
  samples: [
    {
      title: "Basic",
      columns: true,
      code: `<input class="[[file-input]]" type="file" aria-label="Your photo" />`,
    },
    {
      title: "Colors",
      columns: true,
      code: each(
        colors,
        (color) =>
          `<input class="file-input [[file-input-${color}]]" type="file" aria-label="${label(color)}" />`,
      ),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(
        sizes,
        (size) =>
          `<input class="file-input [[file-input-${size}]]" type="file" aria-label="${sizeNames[size]}" />`,
      ),
    },
    {
      title: "Drop files on a zone",
      formerly: ["a-zone-to-drop-files-on"],
      note: "The files stay in the field, so your form sends them as usual.",
      wide: true,
      code: zone("papers", "file", "Drop your papers here"),
    },
    {
      title: "Pictures with a preview",
      note: "Every picture in the list shows itself. There is nothing to set.",
      wide: true,
      code: zone("photos", "image", "Drop photos here", ` [[accept="image/*"]]`),
    },
    {
      title: "Upload progress",
      formerly: ["files-on-their-way"],
      note: "Your app sends the files and says how far each one is.",
      wide: true,
      code: `${zone("sending", "cloud", "Drop files to send them")}

<script type="module">
  import { [[setFileState]] } from "@abgin/ui/file-input";

  sending.onchange = async () => {
    for (const file of sending.files) {
      await send(file, (progress) => setFileState(sending, file, [[{ progress }]]));
      setFileState(sending, file, [[{ state: "done" }]]);
    }
  };
</script>`,
    },
  ],
  classes: [
    ["Color", classesOf("file-input", colors)],
    ["Size", classesOf("file-input", sizes)],
    ["Zone", "file-input-zone"],
    [
      "Drawn by the script",
      "file-input-list file-input-item file-input-thumb file-input-name file-input-remove file-input-progress",
    ],
  ],
  rows: [
    {
      title: "States of a file",
      text: "A file is the File itself, or its place in input.files.",
      code: `setFileState(input, file, { progress: 0.4 });
setFileState(input, file, { state: "done" });
setFileState(input, file, { state: "error", message: "No room left" });
setFileState(input, file, null);`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-file-input-color", "A color for the line and the button"],
        ["--ab-file-input-bg", "The fill"],
        ["--ab-file-input-border", "The line around it"],
        ["--ab-file-input-height", "How tall it is"],
        ["--ab-file-input-radius", "The corners"],
        ["--ab-file-input-inset", "The space around the button"],
        ["--ab-file-input-zone-border", "The dashed line of the zone"],
        ["--ab-file-input-zone-icon", "The size of the picture in the zone"],
        ["--ab-file-input-thumb", "The size of a preview"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Without the script the zone still opens the file window and takes files.",
        "Each remove button says the name of its file. Set its word with data-remove-label in another language.",
        "After a file is removed, the focus moves to the next one, so nobody loses their place.",
        "A screen reader can read how far a file is.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The button and the previews move to the right. A size such as 2.4 MB stays in its own order.",
    },
  ],
};
