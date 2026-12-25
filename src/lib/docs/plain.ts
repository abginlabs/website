import { version } from "@abgin/css/package.json";
import { guideFor } from "../../samples";
import { documentationPage, documentationVersions } from "../documentation-context";
import { barLinks, sidebarFor } from "./map";
import { readCode, type ComponentGuide } from "./sample";
import { themes } from "./looks";

// The documentation as plain text, for assistants. It is made from the same files as the pages, so it is never behind.

const intro = `# Abgin

> Abgin ${version} is a free and open source library of interface components in CSS, with small scripts where a component needs one. The same HTML can wear six styles (data-style: standard, glass, neumorphism, clay, jelly, skeuo) and any theme (data-theme: ${themes.map(({ name }) => name).join(", ")}), light and dark.

- Install: \`npm install @abgin/css\`, then \`@import "@abgin/css";\` in the stylesheet. Without a build: \`<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@abgin/abgin@${version}/dist/css/standard.css">\`.
- Use only classes that are in this documentation. All of them are listed in node_modules/@abgin/css/dist/classes.json.
- Colors come from the theme (\`btn-primary\`, \`var(--ab-color-primary)\`), and space from five gaps (\`--ab-gap-tight\`, \`--ab-gap-related\`, \`--ab-gap-group\`, \`--ab-gap-section\`, \`--ab-gap-page\`).
- One filled, colored button for each card, dialog, form or screen.
- An svg in the examples is an icon of your choice: viewBox="0 0 24 24", drawn with currentColor.`;

interface Page {
  title: string;
  route: string;
  guide?: ComponentGuide | undefined;
}

function groups(): { title: string; pages: Page[] }[] {
  const { documentation } = documentationPage(documentationVersions.default.id, "/docs/");
  const ids = new Map([
    ...documentation.entries.map(({ route, id }) => [route, id] as const),
    ...Object.entries(documentation.pages).map(([id, route]) => [route, id] as const),
  ]);
  const page = (title: string, route: string): Page => ({
    title,
    route,
    guide: guideFor(ids.get(route) ?? ""),
  });
  const [started, ...others] = sidebarFor(documentation, "/docs/").map(({ title, links }) => ({
    title,
    pages: links.map((link) => page(link.title, link.route)),
  }));
  const bar = barLinks(documentation).map(([title, route]) => page(title, route));
  return started
    ? [{ ...started, pages: [...started.pages, ...bar.filter(({ guide }) => guide)] }, ...others]
    : [];
}

const languages: readonly (readonly [start: RegExp, name: string])[] = [
  [/^</, "html"],
  [/^(?:npm|npx|pnpm|git|node) /, "sh"],
  [/^\{/, "json"],
  [/^(?:import|const|await|\/\/)/, "js"],
];

function fence(code: string) {
  const text = readCode(code);
  const language = languages.find(([start]) => start.test(text))?.[1] ?? "css";
  return `\`\`\`${language}\n${text}\n\`\`\``;
}

const facts = (list: readonly (readonly [name: string, meaning: string])[]) =>
  list.map(([name, meaning]) => `- ${name}: ${meaning}`).join("\n");

function plainPage({ title, route, guide }: Page, address: (route: string) => string) {
  if (!guide) return [];
  const { name = title, lead, samples, classes = [], settings = [], rows } = guide;
  return [
    `## ${name}\n\n${lead}\n\n${address(route)}`,
    ...samples.flatMap(({ title, note, code, next = [] }) => {
      const codes = [code, ...next].filter(Boolean).map(fence);
      return codes.length || note
        ? [[`### ${title}`, note, ...codes].filter(Boolean).join("\n\n")]
        : [];
    }),
    classes.length ? `### All classes\n\n${facts(classes)}` : "",
    settings.length ? `### ${guide.settingsTitle ?? "All settings"}\n\n${facts(settings)}` : "",
    ...rows.map(({ title, text, points = [], settings = [], code }) =>
      [
        `### ${title}`,
        text,
        points.map((point) => `- ${point}`).join("\n"),
        facts(settings),
        code && fence(code),
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
  ].filter(Boolean);
}

const from = (site: URL | undefined) => (route: string) =>
  site ? new URL(route, site).href : route;

/** The list of pages, as llmstxt.org describes it. */
export function shortText(site: URL | undefined) {
  const address = from(site);
  return [
    intro,
    `All pages in one file: ${address("/llms-full.txt")}`,
    ...groups().map(
      ({ title, pages }) =>
        `## ${title}\n\n${pages
          .map(
            ({ title, route, guide }) =>
              `- [${guide?.name ?? title}](${address(route)})${guide ? `: ${guide.lead}` : ""}`,
          )
          .join("\n")}`,
    ),
  ].join("\n\n");
}

/** Every page with its code. */
export function fullText(site: URL | undefined) {
  const address = from(site);
  return [
    intro,
    ...groups().flatMap(({ pages }) => pages.flatMap((page) => plainPage(page, address))),
  ].join("\n\n");
}
