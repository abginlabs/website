import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  name: "Use with AI",
  lead: "Assistants write good pages with Abgin when they can read about it. Give them this.",
  samples: [
    {
      title: "All of the documentation in one file",
      note: "Every component with its code and its classes, for an assistant that reads links or files.",
      codeOnly: true,
      code: "",
      more: ["Open llms-full.txt", "/llms-full.txt"],
    },
    {
      title: "Only the list of pages",
      note: "Shorter, for an assistant that opens pages by itself.",
      codeOnly: true,
      code: "",
      more: ["Open llms.txt", "/llms.txt"],
    },
    {
      title: "Rules for your project",
      note: "Put them in AGENTS.md, CLAUDE.md or the rules of your editor.",
      codeOnly: true,
      code: `## User interface

- The interface is built with Abgin. Use its components before you write your own.
- Every class that exists is in node_modules/@abgin/css/dist/classes.json.
  Never make one up.
- Colors come from the theme: btn-primary, var(--ab-color-primary).
  Never write a color by hand.
- Space comes from the five gaps: --ab-gap-tight, -related, -group, -section, -page.
- A card, a dialog or a form has one filled button, for the main action.
- Icon buttons have an aria-label, and fields have a label.`,
    },
    {
      title: "Ask for the result",
      note: "Say what the page is for, not which classes to use.",
      codeOnly: true,
      code: `Build the page of one order with Abgin. People check where their order is,
change the address, or cancel it. It must work on a phone and in the dark.`,
    },
    {
      title: "Check what it wrote",
      note: "This names the classes that look like Abgin’s and don’t exist.",
      codeOnly: true,
      code: `import { readFileSync } from "node:fs";
import manifest from "@abgin/css/classes.json" with { type: "json" };
import { [[selectCss]] } from "@abgin/css/select";

const text = readFileSync("index.html", "utf8");
const { [[unknown]] } = selectCss({ manifest, sources: [{ name: "index.html", text }] });
console.log(unknown);`,
    },
  ],
  rows: [
    {
      title: "Work on Abgin itself",
      text: "The repository has its own AGENTS.md, with the rules for a new component or a new style. Assistants read it by themselves.",
    },
  ],
};
