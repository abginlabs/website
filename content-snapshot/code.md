---
id: "code"
route: "/docs/components/code/"
title: "Code"
description: "Import @abgin/css/components/code.css or abgin/components/code.css alongside the tokens and base stylesheet. The same optional sheet styles inline literals, filenames, examples, and commands."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 51
sourcePath: "docs/components/code.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "code"
optional: true
---
# Code

Import `@abgin/css/components/code.css` or `abgin/components/code.css` alongside the tokens and base stylesheet.
The same optional sheet styles inline literals, filenames, examples, and commands.

**Any screen.**

```html
<p>Run <code class="code-inline" dir="ltr">pnpm dev</code> to start the server.</p>

<figure class="code-block code-block-terminal">
  <figcaption class="code-caption">
    Install Abgin <span class="code-label" dir="ltr">Shell</span>
  </figcaption>
  <pre class="code-scroll" dir="ltr"><code>pnpm add abgin</code></pre>
</figure>
```

[Try it in the playground](../../examples/documentation/playground.html?component=code), with every color, size, and
look, and its code for HTML, React, and Vue.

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

## How it moves

| Moment | What you see |
|---|---|
| Anything | Code doesn't move. Long lines scroll inside the block |
| Copy | The copy button presses like any [button](button.md) |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-code-block-depth`, `--ab-code-block-edge`, `--ab-code-block-face`, `--ab-code-block-fill`, `--ab-code-block-padding` | Unset | The code: its shadow, outline, painted face, fill color and inner space |
| `--ab-code-caption-fill`, `--ab-code-caption-ink-shadow`, `--ab-code-caption-line`, `--ab-code-caption-tracking`, `--ab-code-caption-weight` | Unset | The caption: its fill color, letter shadow, line, letter spacing and font weight |
| `--ab-code-inline-depth`, `--ab-code-inline-fill` | Unset | The inline: its shadow and fill color |
| `--ab-code-line-highlight-depth`, `--ab-code-line-highlight-fill` | Unset | The line highlight: its shadow and fill color |
| `--ab-code-scroll-depth`, `--ab-code-scroll-fill`, `--ab-code-scroll-radius` | Unset | The scroll: its shadow, fill color and corners |

## Do and don't

| Do | Don't |
|---|---|
| Keep examples short and ready to paste. | Paste a whole file where three lines make the point. |
| Use `code-block-terminal` for commands, and keep the prompt out of the copied text. | Use a code block for one word. Inline `<code>` fits there. |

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
