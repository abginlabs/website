---
id: "segmented"
route: "/docs/components/segmented/"
title: "Segmented control"
description: "A segmented control lets people pick one option from a short set, with every option in view: Grid or List, Day, Week, or Month. The selected segment sits on a thumb that slides over when the choice changes. Use it to switch how content is shown. For moving between pages, use Tabs or links instead."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 42
sourcePath: "docs/components/segmented.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
componentId: "segmented"
optional: true
---
# Segmented control

A segmented control lets people pick one option from a short set, with every option in view: Grid or List, Day,
Week, or Month. The selected segment sits on a thumb that slides over when the choice changes. Use it to switch how
content is shown. For moving between pages, use [Tabs](tabs.md) or links instead.

Import `@abgin/css/components/segmented.css` or `abgin/components/segmented.css` alongside the tokens and base
stylesheet. For Glass, also import `@abgin/css/glass/segmented.css`.

```html
<fieldset class="segmented" aria-label="Show templates as">
  <label class="segmented-item"><input type="radio" name="view" value="grid" checked />Grid</label>
  <label class="segmented-item"><input type="radio" name="view" value="list" />List</label>
  <label class="segmented-item"><input type="radio" name="view" value="board" />Board</label>
</fieldset>
```

It is a group of ordinary radio buttons, so it needs no JavaScript. The thumb moves with CSS, the arrow keys move the
choice, and the value is sent with a form like any radio group. Listen for `change` on the fieldset to react in your
own code.

## Choose good segments

- Keep it to two to five segments with short labels, one or two words each. All segments have the same width, so the
  longest label sets the width of every segment. A label that does not fit is cut with an ellipsis.
- A segment can hold an icon next to its label, or an icon alone. For an icon alone, put the name in a
  `visually-hidden` span so screen readers can read it.
- The control holds up to eight segments. For more choices, use a [Select](select.md).

## Size and width

The control is as wide as its segments. Add `segmented-block` to make it fill its container, which suits a phone
layout or a toolbar. The sizes `segmented-xs` to `segmented-xl` match the heights of buttons and inputs, so the control
lines up with them in a row.

## Color

By default the thumb is a light raised surface, as on iOS. Add a semantic color, such as `segmented-primary`, to give
the thumb that color and the selected label its matching text color.

## Classes

| Class | Use |
|---|---|
| `segmented` | The track. Use it on a `<fieldset>` with an `aria-label`, or with a `<legend>` that has the `visually-hidden` class. |
| `segmented-item` | A `<label>` around one radio input and its text. |
| `segmented-block` | Fills the width of the container. |
| `segmented-primary`, `segmented-secondary`, `segmented-accent`, `segmented-neutral`, `segmented-info`, `segmented-success`, `segmented-warning`, `segmented-error` | The color of the thumb. |
| `segmented-xs`, `segmented-sm`, `segmented-md`, `segmented-lg`, `segmented-xl` | Height and text size from the control scale. `md` is the default. |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-segmented-bg` | theme base 200 | The track |
| `--ab-segmented-color`, `--ab-segmented-content` | base 100, text color | The thumb and the selected label |
| `--ab-segmented-inset` | 2 px | Space between the track and the thumb |
| `--ab-segmented-radius` | pill | Corners of the track. The thumb follows, concentric. |

## Accessibility

- Name the group with `aria-label` on the fieldset or a `<legend>`, so screen readers announce "Show templates as,
  Grid, selected, 1 of 3".
- Each segment is a real radio input, so Tab moves into the group and the arrow keys move between segments.
- The selected label also gets a heavier weight, so the choice does not depend on the thumb alone. In forced colors
  mode the thumb uses the system highlight.
- Segments are at least 24 px tall, and 44 px on touch screens.

## Direction

The segments follow the reading direction: in right-to-left pages the first segment is on the right, and the thumb
slides the other way.

## Standard and glass

In Standard, the track is a soft gray groove with a raised white thumb. With `data-appearance="glass"`, the track is a
glass bar and the thumb a brighter lens inside it. Put the control on a glass toolbar or navbar and it draws no glass
of its own, so there is never glass on glass.
