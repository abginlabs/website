---
id: "range"
route: "/docs/components/range/"
title: "Range"
description: "Use a range input to adjust a bounded value along a track."
kind: "component"
category: "Components"
group: "Form controls"
order: 11
sourcePath: "docs/components/range.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "range"
optional: false
---
# Range

Use a range input to adjust a bounded value along a track.

```html
<label for="volume">Volume</label>
<input class="range" type="range" id="volume" min="0" max="100" value="60" />
```

Try the [range in the form example](../../examples/documentation/data-entry.html#range) with the pointer and arrow keys. The input's label identifies the value it adjusts.

## Classes

Element: `<input type="range">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `range` | Base class |
| `range-primary`, `range-secondary`, `range-accent`, `range-neutral`, `range-info`, `range-success`, `range-warning`, `range-error` | Semantic color |
| `range-xs`, `range-sm`, `range-md`, `range-lg`, `range-xl` | Size; `md` is the default |

The default color is primary.

## Accessibility

- The browser handles native arrow, Page Up, Page Down, Home, and End keys where supported.
- Give the input a label. When the exact value matters, display it as text and update it on input, for example in
  `<output for="volume">60</output>`.
- The built-in thumb ring targets 3:1 against the page. The control is at least 24 px high, or 44 px for coarse
  pointers.
- In forced colors, the browser draws the native control.

## Direction

The value increases from the inline start. Native keyboard handling follows the control’s direction.

## Standard and glass

In glass appearance, the thumb uses CSS material. The track stays opaque so the selected value remains visible.

## Unsupported

Variants, shapes, vertical orientation, and tick marks.

## Limits

The fill uses Firefox’s native range progress pseudo-element. In browsers with the WebKit range styling hooks, the thumb
draws the fill. Genuine Safari verification remains open.
