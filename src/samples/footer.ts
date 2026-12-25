import { classesOf, each, sizes } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

const link = (label: string) => `<li><a href="/${label.toLowerCase()}">${label}</a></li>`;

const bottom = `  <div class="footer-bottom">
    <small>© 2026 Cove</small>
    <ul>${link("Privacy")}${link("Terms")}</ul>
  </div>`;

const centered = (names: string) => `<footer class="footer ${names}">
  <div class="footer-brand">
    <a href="/">Cove</a>
  </div>
  <nav class="footer-nav" aria-label="Footer">
    <ul>${["Features", "Pricing", "Help"].map(link).join("")}</ul>
  </nav>
  <div class="footer-bottom"><small>© 2026 Cove</small></div>
</footer>`;

export const guide: ComponentGuide = {
  lead: "The end of a page: who made it, where else to go, and the small print.",
  tile: {
    also: "bottom links",
    size: "tiny",
  },
  sheets: ["footer"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<footer class="[[footer]]">
  <div class="[[footer-brand]]">
    <a href="/">Cove</a>
    <p>Shared notes for small teams.</p>
  </div>
  <nav class="[[footer-nav]]" aria-label="Footer">
    <ul>${["Features", "Pricing", "Help"].map(link).join("")}</ul>
  </nav>
  <div class="[[footer-bottom]]">
    <small>© 2026 Cove</small>
    <ul>${link("Privacy")}${link("Terms")}</ul>
  </div>
</footer>`,
    },
    {
      title: "Sizes",
      note: "The smallest and the largest of the five.",
      wide: true,
      code: each(["xs", "xl"], (size) => centered(`footer-center [[footer-${size}]]`)),
    },
    {
      title: "Columns of links",
      note: "They stand beside the name, and go under it on a phone.",
      wide: true,
      code: `<footer class="footer">
  <div class="footer-brand">
    <a href="/">Cove</a>
    <p>Shared notes for small teams.</p>
  </div>
  <nav class="footer-nav" aria-label="Footer">
    <div>
      <h2 class="[[footer-title]]">Product</h2>
      <ul>${["Features", "Pricing"].map(link).join("")}</ul>
    </div>
    <div>
      <h2 class="[[footer-title]]">Company</h2>
      <ul>${["About", "Jobs"].map(link).join("")}</ul>
    </div>
  </nav>
${bottom}
</footer>`,
    },
    { title: "Centered", wide: true, code: centered("[[footer-center]]") },
  ],
  classes: [
    ["Parts", "footer-brand footer-nav footer-title footer-bottom"],
    ["Look", "footer-center"],
    ["Size", classesOf("footer", sizes)],
  ],
  rows: [
    {
      title: "Customize",
      settings: [
        ["--ab-footer-font-size", "The size of the text"],
        ["--ab-footer-padding", "The room above. Below it is a quarter more"],
        ["--ab-footer-gap", "The space between the parts"],
        ["--ab-footer-link-gap", "The space between links"],
        ["--ab-footer-column", "The least width of a column"],
        ["--ab-footer-brand-basis", "How wide the name and its line want to be"],
        ["--ab-footer-brand-measure", "The widest they get"],
        ["--ab-footer-bg", "The fill. There is none at first"],
        ["--ab-footer-fg", "The color of the text and the links"],
        ["--ab-footer-strong", "The color of the name, the headings and a link people point at"],
        ["--ab-footer-border", "The line above it. none takes it away"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Keep one such footer on a page, outside of main, so screen readers can jump to it.",
        "Give the links a name with aria-label, so people can tell them from the main menu.",
        "Use real headings and lists. Screen readers then say how many links a column has.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The name stands on the right and the columns run to the left. There is nothing to set.",
    },
  ],
};
