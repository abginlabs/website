---
id: "divider"
route: "/docs/components/divider/"
title: "Divider"
description: "Use a divider to separate sections or items in a row. It can also display a short label."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 54
sourcePath: "docs/components/divider.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "divider"
optional: false
---
# Divider

Use a divider to separate sections or items in a row. It can also display a short label.

**Any screen.**

```html
<hr class="divider" />
<div class="divider">or</div>
<div class="divider" role="separator" aria-orientation="vertical"></div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=divider), with every color, size, and
look, and its code for HTML, React, and Vue.

In the [reading example](../../examples/documentation/reading.html#divider), a thematic break separates the release summary from the questions below.

## Classes

Element: `<hr>`, `<div role="separator">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `divider` | Base class |
| `divider-primary`, `divider-secondary`, `divider-accent`, `divider-neutral`, `divider-info`, `divider-success`, `divider-warning`, `divider-error` | Color of the line; a label keeps the quiet text color |

## How it moves

| Moment | What you see |
|---|---|
| Anything | A divider is a line and doesn't move |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-divider-color` | the border color | The line. The color classes set it |
| `--ab-divider-space` | `--ab-gap-group` (16px) | The space on each side of the line |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-divider-after-depth` | Unset | Its ::after part: its shadow |
| `--ab-divider-before-depth` | Unset | Its ::before part: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Use it to split groups that are different. | Put a divider between every item. Space separates things more quietly. |
| Use a labeled divider for a choice between two ways, like "or" between sign-in buttons. | Use a divider as decoration under every heading. |

## Accessibility

- Use `<hr>` for a thematic break. A labeled `<div>` renders text between two lines.
- In a flex row, set `aria-orientation="vertical"` for vertical styling. Use `role="separator"` for a meaningful
  separator, or `aria-hidden="true"` for a decorative divider.

## Direction

The label remains centered and a vertical divider keeps its orientation in LTR and RTL.

## Standard and glass

The same line styles apply in standard and glass.

## Unsupported

Colors, sizes, variants, and shapes. `--ab-divider-color` changes the line.
