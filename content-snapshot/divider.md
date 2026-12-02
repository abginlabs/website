---
id: "divider"
route: "/docs/components/divider/"
title: "Divider"
description: "Use a divider to separate sections or items in a row. It can also display a short label."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 18
sourcePath: "docs/components/divider.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "divider"
optional: false
---
# Divider

Use a divider to separate sections or items in a row. It can also display a short label.

```html
<hr class="divider" />
<div class="divider">or</div>
<div class="divider" role="separator" aria-orientation="vertical"></div>
```

In the [reading example](../../examples/documentation/reading.html#divider), a thematic break separates the release summary from the questions below.

## Classes

Element: `<hr>`, `<div role="separator">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `divider` | Base class |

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
