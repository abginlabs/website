import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  name: "Article text",
  lead: "One class on an article, and plain HTML in it reads well. Made for a blog, help pages, or text from an editor.",
  sheets: ["prose", "code"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<article class="[[prose]]">
  <h2>The night ferry</h2>
  <p>It leaves at ten each evening. <a href="/cabins">See the cabins</a>.</p>
  <h3>What to bring</h3>
  <ul>
    <li>A warm jacket for the deck</li>
    <li>Something to read</li>
  </ul>
  <blockquote>The best seat is outside, at the back.</blockquote>
</article>`,
    },
    {
      title: "Easy to read",
      note: "Lines stay short, about 68 letters, on a screen of any size.",
      wide: true,
      code: `<article class="prose [[prose-reading]]">
  <p>
    The ferry is older than the road. It carried letters, oranges
    and wedding guests before anyone thought of a bridge, and
    people here still set their clocks by its horn. In winter it
    waits for the wind, and nobody minds.
  </p>
</article>`,
    },
    {
      title: "Tables and code",
      wide: true,
      code: `<article class="[[prose]]">
  <table>
    <thead><tr><th>Day</th><th>Leaves</th></tr></thead>
    <tbody>
      <tr><td>Friday</td><td>22:00</td></tr>
      <tr><td>Sunday</td><td>21:30</td></tr>
    </tbody>
  </table>
  <p>Press <kbd>Esc</kbd> to close, or run <code>npm start</code>.</p>
</article>`,
    },
    {
      title: "A component in an article",
      formerly: ["keep-examples-isolated"],
      note: "It keeps its own look and its own space.",
      wide: true,
      code: `<article class="prose">
  <p>Your cabin is ready.</p>
  <div class="[[prose-exclude]]">
    <div class="card">
      <div class="card-body">
        <p>Cabin 12, two beds</p>
        <div class="card-actions">
          <button class="btn btn-primary">Open the door</button>
        </div>
      </div>
    </div>
  </div>
</article>`,
    },
  ],
  classes: [["All", "prose-reading prose-exclude"]],
  rows: [
    {
      title: "Good to know",
      points: [
        "Put prose-exclude right inside the article, not in a paragraph or a list.",
        "A wide table needs a box that scrolls, as on the page of the table.",
        "On paper the article takes the whole width.",
      ],
    },
    {
      title: "With Tailwind Typography",
      text: "It uses the same name, prose. Choose one of the two for an article, or give Abgin’s classes a prefix.",
    },
  ],
};
