---
id: "prose"
route: "/docs/styling/prose/"
title: "Prose"
description: "Use prose on a section or article to give native HTML a consistent reading rhythm. Add prose-reading for a maximum width of 68ch. Without it, the scope follows the surrounding layout."
kind: "guide"
category: "Styling and customization"
order: 1
sourcePath: "docs/PROSE.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
---
# Prose

Use `prose` on a section or article to give native HTML a consistent reading rhythm. Add `prose-reading` for a
maximum width of `68ch`. Without it, the scope follows the surrounding layout.

```js
import "@abgin/css/standard.css";
import "@abgin/css/prose.css";
```

For selective builds, load `@abgin/css/layers.css`, `@abgin/css/tokens.css`, and `@abgin/css/base.css` before Prose. With the standalone package,
import `abgin/prose.css` or load `css/prose.css` from the copied distribution. Prose is an explicit import.
It works with Standard and Glass themes and uses the background of the surrounding layout.

Open the [release notes example](../examples/documentation/reading.html#prose) to see a list, quotation, native
table, and mixed-direction shortcuts alongside a live component. The component retains its own spacing inside the article.

## Keep examples isolated

Use a neutral `div`, `section`, or `article` for both the Prose scope and the preview wrapper. Put
`prose-exclude` on the preview wrapper. Place it as a direct child of the scope or under neutral wrappers that
Prose does not style. This keeps inherited text styles from reaching the preview and leaves its links, buttons,
tables, code, and other nested elements to their own styles.

```html
<section class="prose prose-reading">
  <h2 id="use-abgin">Use Abgin</h2>
  <p>Import the <code>standard.css</code> stylesheet to get started.</p>

  <div class="prose-exclude">
    <div class="card">
      <div class="card-body">
        <p>Text inside a live preview keeps the component's styles.</p>
        <button class="btn" type="button">Try it</button>
      </div>
    </div>
  </div>
</section>
```

A preview inside a styled paragraph, list item, or quote can inherit from that ancestor. Move previews out of those
elements. Put a full-width preview beside the `prose-reading` scope so it can use the full layout width.
An excluded subtree stays excluded even if it contains another `prose` class.

## Content markup

Use ordinary headings, paragraphs, lists, links, quotations, definition lists, figures, captions, tables, dividers,
and `details` with `summary`. Retain heading order and add table headers and captions where useful. Prose lets long
text in table cells wrap. For an intrinsically wide table, use the [Table scroll wrapper](components/table.md) with a name
and keyboard access. Use `dir="auto"` or `bdi` for mixed-direction inline content. Native `pre` can scroll horizontally.
For captioned or annotated examples, use the [Code component](components/code.md).

Printed articles use the available page width and wrap long native preformatted lines. Prose keeps links underlined
and uses the system link color in forced colors. Controls retain their native behavior and focus support.

## Tailwind

Place the explicit Prose import after `@import "tailwindcss"` in the entry stylesheet. Tailwind Typography also uses
`.prose`, so the two rule sets can match the same article. Choose one for a scope, or use the
[Abgin CSS class prefix](spec/BUILD_AND_DISTRIBUTION.md#5-class-prefixing) so the two scopes have different names.
`prose-exclude` scopes Abgin's typography rules. Keep previews outside other typography scopes or use their own exclusions.
