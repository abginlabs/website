import { classesOf, colors, each, label, sizeNames, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const toast = (names: string, text: string) => `<div class="toast ${names}">
  <div class="toast-body">${text}</div>
</div>`;

const toaster = `  import { createScope } from "@abgin/core/lifecycle";
  import { createToaster } from "@abgin/ui/toast";
`;

export const guide: ComponentGuide = {
  lead: "A short message that floats above the page and goes away by itself.",
  tile: {
    also: "snackbar notification",
    size: "small",
    html: `<div class="toast">
  <div class="toast-body">Draft saved</div>
</div>`,
  },
  samples: [
    {
      title: "Basic",
      screen: { title: "A toast at the bottom", height: 13, room: true, opens: "#save" },
      code: `<button class="btn" id="save">Save the draft</button>

<script type="module">
${toaster}
  const toaster = [[createToaster]](createScope());

  save.onclick = () => [[toaster.show]]("Draft saved");
</script>`,
    },
    {
      title: "Colors",
      note: "This is what the toaster draws. You can write it yourself too.",
      columns: true,
      code: each(colors, (color) => toast(`[[toast-${color}]]`, label(color))),
    },
    {
      title: "Sizes",
      columns: true,
      code: each(sizes, (size) => toast(`[[toast-${size}]]`, sizeNames[size])),
    },
    {
      title: "With an undo button",
      note: "A toast with a button stays until people close it.",
      screen: { title: "A toast with an undo button", height: 13, room: true, opens: "#delete" },
      code: `<button class="btn" id="delete">Delete the message</button>

<script type="module">
${toaster}
  const toaster = createToaster(createScope());

  document.getElementById("delete").onclick = () =>
    toaster.show({
      message: "Message deleted",
      [[action: { label: "Undo", onClick: () => restore() }]],
    });
</script>`,
    },
    {
      title: "Success and error",
      note: "Info and warning work the same way.",
      screen: {
        title: "A toast for success and one for an error",
        height: 20,
        room: true,
        opens: "#pay, #upload",
      },
      code: `<button class="btn" id="pay">Pay</button>
<button class="btn" id="upload">Upload a photo</button>

<script type="module">
${toaster}
  const toaster = createToaster(createScope());

  pay.onclick = () => toaster.show({ message: "Thank you, it is paid.", [[color: "success"]] });
  upload.onclick = () =>
    toaster.show({
      title: "The photo is too big",
      message: "Take one under 10 MB.",
      [[color: "error"]],
    });
</script>`,
    },
    {
      title: "In another corner",
      note: "Say block-start or block-end first, then start, center or end.",
      screen: { title: "A toast at the top", height: 13, width: 46, room: true, opens: "#copy" },
      code: `<button class="btn" id="copy">Copy the link</button>

<script type="module">
${toaster}
  const toaster = createToaster(createScope(), { [[placement: "block-start end"]] });

  copy.onclick = () => toaster.show("Link copied");
</script>`,
    },
  ],
  classes: [
    ["Parts", "toast-region toast toast-body"],
    ["Color", classesOf("toast", colors)],
    ["Size", classesOf("toast", sizes)],
  ],
  rows: [
    {
      title: "Settings of the toaster",
      settings: [
        ["placement", "The corner. It starts at the bottom, at the end"],
        ["max", "How many are there at once. The others wait. 3"],
        ["duration", "How long one stays, in milliseconds. 6000"],
        ["label", "The name of the place, for screen readers"],
        ["dismissLabel", "The name of the close button"],
        ["container", "Where it is, when only a part of the page has the style or the theme"],
      ],
    },
    {
      title: "Settings of a toast",
      settings: [
        ["message", "The text"],
        ["title", "A line in bold above it"],
        ["color", "info, success, warning or error"],
        ["duration", "Milliseconds, or Infinity"],
        ["action", "A button: its label, and what it does"],
        ["assertive", "Reads it at once. Errors do that by themselves"],
        ["onClose", "Runs when it is gone"],
      ],
    },
    {
      title: "Customize",
      settings: [
        ["--ab-toast-color", "The color"],
        ["--ab-toast-text", "The stripe at the start, and the mark"],
        ["--ab-toast-bg", "The fill"],
        ["--ab-toast-fg", "The text"],
        ["--ab-toast-border", "The line around it"],
        ["--ab-toast-shadow", "The shadow"],
        ["--ab-toast-radius", "The corners"],
        ["--ab-toast-font-size", "The size of the text"],
        ["--ab-toast-padding-block", "The space above and below the text"],
        ["--ab-toast-padding-start", "The space before the text"],
        ["--ab-toast-padding-end", "The space after it"],
        ["--ab-toast-gap", "The space between two toasts"],
        ["--ab-toast-inset", "How far they are from the edge of the screen"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "A screen reader reads each toast. The focus stays where it is.",
        "The clock stops while people point at a toast, or are in it with the keyboard.",
        "Escape closes the toast people are in.",
        "What nobody may miss belongs in an alert or a modal.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The end is on the left, and each toast takes its direction from its own text.",
    },
  ],
};
