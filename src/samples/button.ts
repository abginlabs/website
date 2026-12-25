import type { ComponentGuide } from "../lib/docs/sample";

const colors = [
  ["primary", "Send"],
  ["secondary", "Schedule"],
  ["accent", "Upgrade"],
  ["neutral", "Archive"],
  ["info", "Details"],
  ["success", "Approve"],
  ["warning", "Remind"],
  ["error", "Delete"],
];

export const guide: ComponentGuide = {
  lead: "Starts an action, like sending an invoice or saving a change.",
  tile: {
    also: "action submit press",
  },
  sheets: ["button-extra", "indicator", "kbd"],
  samples: [
    {
      title: "Basic",
      code: `<button class="[[btn btn-primary]]">Send invoice</button>`,
    },
    {
      title: "Looks",
      code: `<button class="btn btn-primary">Save changes</button>
<button class="btn btn-primary [[btn-soft]]">Preview</button>
<button class="btn btn-primary [[btn-outline]]">Duplicate</button>
<button class="btn btn-primary [[btn-outline btn-dash]]">Add a line</button>
<button class="btn btn-primary [[btn-ghost]]">Cancel</button>
<button class="btn btn-primary [[btn-link]]">Read more</button>`,
    },
    {
      title: "Colors",
      code: colors
        .map(([color, label]) => `<button class="btn [[btn-${color}]]">${label}</button>`)
        .join("\n"),
    },
    {
      title: "Sizes",
      code: `<button class="btn btn-primary [[btn-xs]]">Reply</button>
<button class="btn btn-primary [[btn-sm]]">Reply</button>
<button class="btn btn-primary">Reply</button>
<button class="btn btn-primary [[btn-lg]]">Reply</button>
<button class="btn btn-primary [[btn-xl]]">Reply</button>`,
    },
    {
      title: "Shapes",
      code: `<button class="btn btn-primary [[btn-pill]]">Follow</button>
<button class="btn btn-primary [[btn-square]]" aria-label="Add">{{plus}}</button>
<button class="btn btn-primary [[btn-circle]]" aria-label="Like">{{like}}</button>
<button class="btn btn-primary [[btn-wide]]">Continue</button>`,
    },
    {
      title: "Icons",
      code: `<button class="btn">[[{{new-file}}]]<span>New file</span></button>
<button class="btn"><span>Next</span>[[{{forward.mirror-rtl}}]]</button>
<a class="btn btn-primary btn-pill" href="#icons">
  <span>Continue lesson</span>
  <span class="[[btn-bead]]">{{forward.mirror-rtl}}</span>
</a>`,
    },
    {
      title: "Disabled and pressed",
      code: `<button class="btn btn-primary" [[disabled]]>Publish</button>
<button class="btn" [[aria-pressed="true"]]>Bold</button>`,
    },
    {
      title: "Working, done, failed",
      formerly: ["feedback-while-work-runs", "how-it-moves"],
      note: "Give busy() your promise. The button shows the rest and keeps its width.",
      code: `<button class="btn btn-primary" id="save">Save invoice</button>

<script type="module">
  import { busy } from "@abgin/ui/button";
  save.onclick = () => [[busy(save, saveInvoice())]];
</script>`,
      live: `<button class="btn btn-primary" data-demo="save">Save invoice</button>
<button class="btn btn-primary" aria-busy="true" data-feedback="busy">Save invoice</button>
<button class="btn btn-primary" data-feedback="done">Save invoice</button>
<button class="btn btn-primary" data-feedback="failed">Save invoice</button>`,
    },
    {
      title: "Count, dot and key",
      code: `<button class="btn"><span>Inbox</span><span class="[[btn-count]]">12</span></button>
<button class="btn btn-square" aria-label="Messages, new ones">
  {{bell}}<span class="[[indicator-item btn-dot]]"></span>
</button>
<button class="btn btn-outline">
  <span>Search</span><kbd class="[[kbd btn-kbd]]">Ctrl K</kbd>
</button>`,
    },
    {
      title: "Split button",
      code: `<div class="dropdown">
  <div class="[[join btn-split]]" role="group" aria-label="Save">
    <button class="btn btn-primary [[join-item]]">Save</button>
    <button class="btn btn-primary [[join-item btn-split-toggle]]"
      popovertarget="ways" aria-haspopup="menu" aria-label="More ways to save">
      {{arrow-down}}
    </button>
  </div>
  <div class="dropdown-menu" id="ways" popover role="menu"
    aria-label="More ways to save" data-placement="block-end end">
    <ul class="menu" role="none">
      <li role="none"><button class="menu-item" role="menuitem">Save as draft</button></li>
      <li role="none"><button class="menu-item" role="menuitem">Save a copy</button></li>
    </ul>
  </div>
</div>`,
    },
    {
      title: "Hold to confirm",
      note: "For actions that are hard to undo.",
      code: `<button class="btn btn-error [[btn-hold]]" [[data-hold]]>
  <span class="[[btn-say]]">
    <span>Hold to delete</span>
    <span [[data-say="holding"]] aria-hidden="true">Keep holding…</span>
    <span [[data-say="armed"]] aria-hidden="true">Press again</span>
    <span [[data-say="done"]] aria-hidden="true">Deleted</span>
  </span>
</button>`,
    },
    {
      title: "Copy",
      code: `<code id="invite">abgin.dev/i/7Kq2</code>
<button class="btn btn-outline [[btn-copy]]" [[data-copy-from="invite"]]>
  {{copy}}
  <span class="[[btn-say]]">
    <span>Copy link</span>
    <span [[data-say="done"]] aria-hidden="true">Copied</span>
  </span>
</button>`,
    },
  ],
  classes: [
    [
      "Color",
      "btn-primary btn-secondary btn-accent btn-neutral btn-info btn-success btn-warning btn-error",
    ],
    ["Look", "btn-soft btn-outline btn-dash btn-ghost btn-link"],
    ["Size", "btn-xs btn-sm btn-md btn-lg btn-xl"],
    ["Shape", "btn-pill btn-square btn-circle btn-wide btn-block"],
    [
      "Inside",
      "btn-label btn-sub btn-fold btn-count btn-dot btn-kbd btn-bead btn-external btn-spinner",
    ],
    ["Split", "btn-split btn-split-toggle"],
    ["Careful", "btn-hold btn-say btn-copy"],
  ],
  rows: [
    {
      title: "Customize",
      text: "Set these on a class of your own.",
      code: `.checkout .btn {
  [[--ab-btn-height]]: 3rem;
  [[--ab-btn-radius]]: var(--ab-radius-pill);
}`,
      settings: [
        ["--ab-btn-color", "The color"],
        ["--ab-btn-content", "The text on that color"],
        ["--ab-btn-height", "How tall it is"],
        ["--ab-btn-padding", "The space at each end"],
        ["--ab-btn-font-size", "The size of the text"],
        ["--ab-btn-radius", "The corners"],
        ["--ab-btn-border", "The line around it"],
        ["--ab-btn-shadow", "The shadow under it"],
        ["--ab-btn-hold-time", "How long a hold takes, 1.2s at first"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Use a button to do something and a link with the same classes to go somewhere.",
        'Inside a form, set type="button" on a button that must not send it.',
        "Give a button that shows only an icon a name with aria-label.",
        "A busy button keeps its focus. Screen readers hear “Working”, then “Done” or “Failed”.",
        "On a touch screen every button reacts in an area of at least 44 by 44 pixels.",
        "Nobody has to hold: a second press confirms too.",
      ],
    },
    {
      title: "Right-to-left",
      text: "Labels, icons and counts change sides by themselves. Only an arrow needs a class, so it points the right way.",
      code: `<button class="btn"><span>Next</span><svg class="[[mirror-rtl]]">…</svg></button>`,
    },
  ],
};
