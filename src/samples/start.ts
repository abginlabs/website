import { stylePlace } from "../lib/docs/kinds";
import type { ComponentGuide } from "../lib/docs/sample";

const command = (name: string) =>
  `npm create @abgin@latest my-app -- --template [[${name}]] --style ${stylePlace}`;

export const guide: ComponentGuide = {
  name: "Templates",
  lead: "Finished pages to start from. Choose a style above, and the pictures and the commands follow.",
  samples: [
    {
      title: "Phone app",
      note: "Plants to water: screens that slide, sheets, rows to swipe and a tab bar, in English and Persian.",
      picture: [
        "app",
        "The first screen of an app for house plants, with a list of plants to water.",
      ],
      code: command("app"),
    },
    {
      title: "Dashboard",
      note: "The office of a small shop: figures, a sales chart, and a table of orders to search.",
      picture: [
        "dashboard",
        "A page with a sidebar, four figures, a chart of the sales and the best sellers.",
      ],
      code: command("dashboard"),
    },
    {
      title: "Landing page",
      note: "A product with its features, prices for a month or a year, questions and a form.",
      picture: ["landing", "The top of a product page, with a big title, two buttons and a card."],
      code: command("landing"),
    },
  ],
  settings: [
    ["--template", "app, dashboard or landing. Without it, the command asks."],
    ["--style", "standard, glass, neumorphism, clay, jelly or skeuo."],
    ["--color", "Your brand color, such as oklch(52% 0.12 210). The whole app follows it."],
    ["--force", "Writes into a folder that already has files."],
  ],
  rows: [
    {
      title: "What is in a new app",
      settings: [
        ["index.html", "The page, in plain HTML with Abgin’s classes."],
        ["src/main.ts", "The stylesheets, and the code that makes the page work."],
        ["src/style.css", "The layout of the page."],
        ["src/theme.css", "Your colors and corners. Empty at first."],
        ["src/icons.ts", "The icons. Any other set works the same way."],
      ],
    },
    {
      title: "Another package manager",
      code: `pnpm create @abgin my-app
yarn create @abgin my-app
bun create @abgin my-app`,
    },
  ],
};
