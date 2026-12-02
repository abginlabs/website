---
id: "code"
route: "/docs/components/code/"
title: "Code"
description: "Import @abgin/css/components/code.css or abgin/components/code.css alongside the tokens and base stylesheet. The same optional sheet styles inline literals, filenames, examples, and commands."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 35
sourcePath: "docs/components/code.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "code"
optional: true
---
# Code

Import `@abgin/css/components/code.css` or `abgin/components/code.css` alongside the tokens and base stylesheet.
The same optional sheet styles inline literals, filenames, examples, and commands.

```html
<p>Run <code class="code-inline" dir="ltr">pnpm dev</code> to start the server.</p>

<figure class="code-block code-block-terminal">
  <figcaption class="code-caption">
    Install Abgin <span class="code-label" dir="ltr">Shell</span>
  </figcaption>
  <pre class="code-scroll" dir="ltr"><code>pnpm add abgin</code></pre>
</figure>
```

The [annotated source example](../../examples/documentation/code.html#code) shows how to keep Clipboard text exact while styling lines and displaying a language label.

## Classes

| Class | Use |
|---|---|
| `code-inline` | Inline `code`, including paths or short commands. Long literals can wrap. |
| `code-block` | A block with a stable themed background. Use a `figure` with a caption or a neutral wrapper. |
| `code-caption`, `code-label` | Optional title and language label. |
| `code-scroll` | A `pre` containing `code`. The block preserves spacing and contains horizontal overflow. |
| `code-block-terminal` | A terminal treatment for a command or transcript. |
| `code-block-numbered` | Visible line numbers when lines use `code-line`. |
| `code-line` | A single line of an annotated example. |
| `code-line-highlight`, `code-line-added`, `code-line-removed` | One visual annotation per `code-line`. The marks are `*`, `+`, and `−`. |

## Accessibility

Use native `pre` and `code`. When a block can overflow, give the scrollport a name and add `tabindex="0"` so a
keyboard user can focus and scroll it. Omit the extra Tab stop for a short example. The base stylesheet
provides the focus indicator.

For annotated code, put one span on each line and keep the original newlines between the spans. Add a description
outside the source when the line numbers or changes are needed to understand the example. Clipboard reads the
source text. The numbers and marks stay in CSS.

```html
<figure class="code-block code-block-numbered">
  <figcaption class="code-caption" id="options-title">app.config.js</figcaption>
  <p id="options-change">The second line adds a prefix for the component classes.</p>
  <pre class="code-scroll" dir="ltr" tabindex="0" role="region" aria-labelledby="options-title" aria-describedby="options-change"><code id="options-source"><span class="code-line">export default {</span>
<span class="code-line code-line-added">  prefix: "demo-",</span>
<span class="code-line">};</span></code></pre>
</figure>
```

The source includes the text of all annotated lines. In a diff with removals, give the
[copy button](../../packages/ui/README.md#clipboard) a separate canonical source, such as the final file contents,
or return that source directly from the Clipboard text callback. Keep the intended version available for manual
copy. Place terminal prompts and filename labels outside the copied text.

An external highlighter can render escaped, text-only token spans inside `code`. Its markup must retain the
source's whitespace. Supply a palette with readable contrast on the themed background. Abgin's styles work
with plain source as well.

## Direction

Choose the source's direction with `dir`: most programming languages and shell commands use `ltr`. The captions
follow the surrounding document. Inline literals isolate their direction. A label whose direction is unknown can
use `dir="auto"`.

## Standard and glass

Code uses opaque theme colors in both appearances and leaves Glass to the surrounding layout. Line markers remain
visible in forced colors. Printed lines wrap to fit the page.
