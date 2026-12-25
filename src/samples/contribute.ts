import type { ComponentGuide } from "../lib/docs/sample";

const repository = "https://github.com/abginlabs/abgin";

export const guide: ComponentGuide = {
  lead: "Abgin is free and open source. A question, a mistake you found or one line of code all help.",
  samples: [
    {
      title: "Ask, or report a problem",
      note: "Say which style, theme and browser you use, what you did, and what you expected.",
      codeOnly: true,
      code: "",
      more: ["Open an issue on GitHub", `${repository}/issues`],
    },
    {
      title: "Change the framework",
      note: "You need Node.js 24.15 or newer, and pnpm. The last command opens a page with every component.",
      codeOnly: true,
      code: `git clone ${repository}.git
cd abgin
pnpm install --frozen-lockfile
[[pnpm run dev]]`,
    },
    {
      title: "Check it before you send it",
      note: "The rules for a component are in docs/spec/COMPONENT_STANDARD.md. Look at your change in all six styles, light and dark, and add a line to the changelog.",
      codeOnly: true,
      code: `pnpm run [[verify]]`,
    },
    {
      title: "Share a theme",
      note: "A theme is one small file. Give it a name and both modes, and the tests find it.",
      codeOnly: true,
      code: `packages/css/themes/[[ocean]].theme.json`,
      more: ["Make a theme", "/docs/styling/themes/"],
    },
    {
      title: "Improve these pages",
      note: "Each page ends with a link to its source on GitHub.",
      codeOnly: true,
      code: "",
    },
    {
      title: "Support the work",
      note: "Abgin is free to use, but not free to make.",
      codeOnly: true,
      code: "",
      more: ["Become a sponsor", "/sponsors/"],
    },
  ],
  rows: [
    {
      title: "A security problem",
      text: "Please don’t open an issue for it. SECURITY.md in the repository says how to tell us in private.",
    },
  ],
};
