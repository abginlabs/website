---
id: "link"
route: "/docs/components/link/"
title: "Link"
description: "Use a link for navigation within a sentence or paragraph."
kind: "component"
category: "Components"
group: "Actions"
order: 18
sourcePath: "docs/components/link.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "link"
optional: false
---
# Link

Use a link for navigation within a sentence or paragraph.

**Any screen.**

```html
<p>Read the <a class="link" href="/terms">terms</a>.</p>
```

[Try it in the playground](../../examples/documentation/playground.html?component=link), with every color, size, and
look, and its code for HTML, React, and Vue.

Follow the [release summary link](../../examples/documentation/reading.html#link) to see inline navigation alongside ordinary text.

## Classes

Element: `<a>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `link` | Base class |
| `link-primary`, `link-secondary`, `link-accent`, `link-neutral`, `link-info`, `link-success`, `link-warning`, `link-error` | Semantic color |

The default color is primary.

## How it moves

| Moment | What you see |
|---|---|
| Hover or press | The underline gets thicker, at once |
| Keyboard focus | A focus ring fades in |
| Disabled | Faded, and it can't be followed |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-link-color` | primary | The color. The color classes set it |
| `--ab-link-text` | the color, deep enough to read | The color of the text as drawn |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-link-line` | Unset | The link: its line |

## Do and don't

| Do | Don't |
|---|---|
| Make the words say where the link goes: "Read the refund policy". | Write "click here" or "more". |
| Keep links in running text underlined, so people see them without the color. | Use a link for an action like Save. That is a [button](button.md). |
| Say when a link opens a file or another site. | Open every link in a new tab. |

## Accessibility

- The underline identifies a link independently of color and thickens on hover.
- The built-in themes blend link colors toward the text color to target 4.5:1 against their base colors.
- For actions use `<button class="btn btn-link">`.

## Direction

The underline and focus styles work the same way in LTR and RTL.

## Standard and glass

Links have no material of their own. The built-in glass text styles further adjust link colors on text-bearing surfaces.

## Unsupported

Sizes (a link has the size of its text), variants, and shapes.
