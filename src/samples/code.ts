import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "Code to read: a word in a sentence, a few lines, or a command.",
  tile: {
    also: "snippet pre syntax",
    size: "small",
    html: `<figure class="code-block">
  <pre class="code-scroll" dir="ltr"><code>npm install
npm start</code></pre>
</figure>`,
  },
  sheets: ["code"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<figure class="[[code-block]]">
  <figcaption class="[[code-caption]]">theme.ts <span class="[[code-label]]">TypeScript</span></figcaption>
  <pre class="[[code-scroll]]" dir="ltr" tabindex="0" role="region" aria-label="theme.ts"><code>import { applyTheme } from "@abgin/themes";

applyTheme("golab");</code></pre>
</figure>`,
    },
    {
      title: "Inside a sentence",
      wide: true,
      code: `<p>Run <code class="[[code-inline]]" dir="ltr">npm run dev</code> to start the server.</p>`,
    },
    {
      title: "Line numbers",
      note: "Each line gets a span. The numbers are drawn, so nobody copies them.",
      wide: true,
      code: `<figure class="code-block [[code-block-numbered]]">
  <pre class="code-scroll" dir="ltr"><code><span class="[[code-line]]">const tea = "saffron";</span>
<span class="[[code-line]]">pour(tea);</span>
<span class="[[code-line]] [[code-line-highlight]]">serve(tea, { warm: true });</span></code></pre>
</figure>`,
    },
    {
      title: "Lines added and removed",
      wide: true,
      code: `<figure class="code-block">
  <pre class="code-scroll" dir="ltr"><code><span class="code-line">export default {</span>
<span class="code-line [[code-line-removed]]">  style: "standard",</span>
<span class="code-line [[code-line-added]]">  style: "glass",</span>
<span class="code-line">};</span></code></pre>
</figure>`,
    },
    {
      title: "A terminal",
      wide: true,
      code: `<figure class="code-block [[code-block-terminal]]">
  <figcaption class="code-caption">Terminal</figcaption>
  <pre class="code-scroll" dir="ltr"><code>npm install abgin</code></pre>
</figure>`,
    },
  ],
  classes: [
    ["In a sentence", "code-inline"],
    ["Parts of a block", "code-caption code-label code-scroll"],
    ["Look of a block", "code-block-terminal code-block-numbered"],
    ["Lines", "code-line code-line-highlight code-line-added code-line-removed"],
  ],
  rows: [
    {
      title: "Colors for the code",
      text: "Abgin doesn’t color the words. Any highlighter that writes spans into the code works.",
    },
    {
      title: "Accessibility",
      points: [
        'A block that scrolls sideways needs a name and tabindex="0", so the keyboard can scroll it.',
        "Say in the text what a marked line means. The marks are only drawn.",
        "A copy button should copy the new lines only, not the removed ones.",
      ],
    },
    {
      title: "Right-to-left",
      text: 'Give code dir="ltr", also on a Persian page. The caption follows the page.',
    },
  ],
};
