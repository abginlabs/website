import type { IconName } from "../components/site/Icon.astro";

/**
 * Each documentation section has a symbol and a tint, like the rows of iOS Settings. The sidebar, the documentation
 * home, and the tiles of the home page use the same pair, so a section looks the same wherever it appears.
 */
const topics: Record<string, { icon: IconName; tint: string }> = {
  Overview: { icon: "home", tint: "gray" },
  "Getting started": { icon: "rocket", tint: "orange" },
  Installation: { icon: "rocket", tint: "orange" },
  "Start a new app": { icon: "sparkles", tint: "red" },
  "Styling and customization": { icon: "brush", tint: "pink" },
  Components: { icon: "components", tint: "blue" },
  "Glass and rendering": { icon: "droplet", tint: "teal" },
  Integrations: { icon: "puzzle", tint: "green" },
  "API reference": { icon: "code", tint: "indigo" },
  Changelog: { icon: "clock", tint: "purple" },
};

export function topic(title: string): { icon: IconName; tint: string } {
  return topics[title] ?? { icon: "book", tint: "gray" };
}
