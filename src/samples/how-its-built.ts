import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  name: "How it’s built",
  lead: "Plain HTML and CSS come first. Scripts and the glass engine arrive only where a page needs them.",
  settingsTitle: "The packages",
  samples: [
    {
      title: "A component is a class",
      note: "It works on any page, in any framework, without a script.",
      code: `<button class="[[btn btn-primary]]">Save</button>`,
    },
    {
      title: "Your CSS always wins",
      note: "Everything in Abgin lives in a layer. What you write outside of them is stronger.",
      codeOnly: true,
      code: `@layer
  abgin.reset, abgin.tokens, abgin.base,
  abgin.components, abgin.design, abgin.utilities;

.btn { [[letter-spacing: 0.02em]]; }`,
    },
    {
      title: "A style fills in the blanks",
      note: "A component asks for a color, a light and a depth, and a style answers. So a new component looks right in every style on its first day.",
      codeOnly: true,
      code: `/* In short: the button asks, */
.btn {
  background: [[var(--ab-control-face)]], [[var(--ab-control-fill)]];
  box-shadow: [[var(--ab-control-depth)]];
}

/* and Clay answers, for everything people press. */
[data-style="clay"] .btn {
  [[--ab-control-face]]: linear-gradient(…);
  [[--ab-control-depth]]: inset 0 2px 4px …;
}`,
      more: ["Write a style", "/docs/styling/write-a-style/"],
    },
    {
      title: "What is on stands in the HTML",
      note: "Scripts keep nothing to themselves. A server, Livewire or htmx can change the page at any time.",
      code: `<button class="btn" [[aria-pressed="true"]]>Bold</button>
<button class="btn" [[aria-pressed="false"]]>Italic</button>`,
    },
    {
      title: "Scripts come when they are needed",
      note: "One small script looks at the page, and fetches the one for tabs when it finds tabs.",
      codeOnly: true,
      code: `import { createScope } from "@abgin/core/lifecycle";
import { [[autoInit]] } from "@abgin/ui/auto";

const scope = createScope();
autoInit(scope);

// Later, to take everything back:
[[scope.dispose()]];`,
    },
    {
      title: "The glass engine comes last",
      note: "Only when a piece of glass is on the screen. When nothing moves, it draws nothing.",
      codeOnly: true,
      code: "",
      more: ["See the glass engine", "/docs/glass/renderer/"],
    },
  ],
  settings: [
    ["@abgin/css", "Every component in Standard, the themes, and the settings. No scripts."],
    ["@abgin/styles", "Glass, Neumorphism, Clay, Jelly and Skeuo."],
    ["@abgin/ui", "The scripts of the components that need one."],
    ["@abgin/core", "What the scripts share: settings, motion, and cleaning up."],
    ["@abgin/glass", "The engine that bends the picture behind the glass."],
    ["@abgin/icons", "Icons from any set, such as Hugeicons or Font Awesome."],
    ["@abgin/tailwind", "All of Abgin as a plugin for Tailwind."],
    ["@abgin/abgin", "Everything in ready-made files, for pages without a build."],
    ["@abgin/create", "The command that starts a new app."],
  ],
  rows: [
    {
      title: "What never happens",
      points: [
        "Importing a file does nothing by itself. Everything has a start, and an end.",
        "Nothing is fetched from other servers, and nothing is sent.",
        "A page in Standard never loads the glass engine.",
        "Whole pages can be made on a server. They work before a script runs.",
      ],
    },
  ],
};
