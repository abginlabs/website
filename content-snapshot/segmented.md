---
id: "segmented"
route: "/docs/components/segmented/"
title: "Segmented control"
description: "A segmented control lets people pick one option from a short set, with every option in view: Grid or List, Day, Week, or Month. The selected segment sits on a thumb that slides over when the choice changes. Use it to switch how content is shown. For moving between pages, use Tabs or links instead."
kind: "component"
category: "Components"
group: "Actions"
order: 19
sourcePath: "docs/components/segmented.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "segmented"
optional: true
---
# Segmented control

A segmented control lets people pick one option from a short set, with every option in view: Grid or List, Day,
Week, or Month. The selected segment sits on a thumb that slides over when the choice changes. Use it to switch how
content is shown. For moving between pages, use [Tabs](tabs.md) or links instead.

**Any screen.**

Import `@abgin/css/components/segmented.css` or `abgin/components/segmented.css` alongside the tokens and base
stylesheet. For Glass, also import `@abgin/styles/glass/segmented.css`.

```html
<fieldset class="segmented" aria-label="Show templates as">
  <label class="segmented-item"><input type="radio" name="view" value="grid" checked />Grid</label>
  <label class="segmented-item"><input type="radio" name="view" value="list" />List</label>
  <label class="segmented-item"><input type="radio" name="view" value="board" />Board</label>
</fieldset>
```

[Try it in the playground](../../examples/documentation/playground.html?component=segmented), with every color, size,
and look, and its code for HTML, React, and Vue.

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

## How it moves

| Moment | What you see |
|---|---|
| Pick another segment | The thumb stretches toward it, leading edge first, and the other edge catches up a moment later. In Glass it turns into a clear lens on the way and grows a little past the track |
| Hold the selected segment | The thumb presses in a little. In Glass it lifts into a lens instead, taller than the track, and settles when you let go |
| Hover | The label of a segment you could pick darkens |
| Keyboard focus | A focus ring around the segment |
| Disabled | Faded to `--ab-state-disabled-opacity`, nothing moves |

With reduced motion the thumb jumps to the new segment, and it never presses in or grows.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-segmented-bg` | theme base 200 | The track |
| `--ab-segmented-color`, `--ab-segmented-content` | base 100 (lighter than the track in dark), primary | The thumb and the selected label |
| `--ab-segmented-inset` | `2px` | Space between the track and the thumb |
| `--ab-segmented-radius` | pill | Corners of the track. The thumb follows, concentric. |
| `--ab-segmented-lens-scale` | 1.3 | How much taller the thumb gets in Glass while it moves or you hold it. Its width grows half as much. `1` keeps it inside the track. |
| `--ab-segmented-height` | `--ab-control-height-md` | How tall the track is. The size classes set it |
| `--ab-segmented-padding` | `--ab-control-padding-md` | The space at each end of a label. The size classes set it |
| `--ab-segmented-font-size` | `--ab-control-text-md` | The size of the labels. The size classes set it |
| `--ab-segmented-shadow` | none | A shadow under the track |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-segmented-before-depth`, `--ab-segmented-before-face`, `--ab-segmented-before-fill`, `--ab-segmented-before-motion`, `--ab-segmented-before-scale`, `--ab-segmented-before-translate` | Unset | Its ::before part: its shadow, painted face, fill color, motion, scale and shift |
| `--ab-segmented-item-ink`, `--ab-segmented-item-ink-shadow`, `--ab-segmented-item-tracking`, `--ab-segmented-item-weight` | Unset | The item: its letter color, letter shadow, letter spacing and font weight |
| `--ab-segmented-motion` | Unset | The segmented: its motion |

## Do and don't

| Do | Don't |
|---|---|
| Use it to switch between two to five views of the same thing. | Use it to send a form or to go to another page. |
| Keep the labels short and about the same length. | Mix icons and words in one control. |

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

In Standard, the track is a soft gray groove with a raised white thumb. With `data-style="glass"`, the track is a
glass bar and the thumb a brighter lens inside it. While the thumb moves, or while you hold it, it turns clear, gets a
bright rim, and grows past the track; a colored thumb keeps some of its color. Put the control on a glass toolbar or
navbar and it draws no glass of its own, so there is never glass on glass.
