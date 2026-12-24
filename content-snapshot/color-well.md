---
id: "color-well"
route: "/docs/components/color-well/"
title: "Color well"
description: "Use a color well when people choose a color: the color of a tag, a calendar, a highlight, or a brand. It is a round button with a rainbow ring that shows the color picked so far, and opens the system's color picker when tapped, as on iOS. The same class on radio buttons makes swatches, a few ready colors to choose from."
kind: "component"
category: "Components"
group: "Form controls"
order: 26
sourcePath: "docs/components/color-well.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "color-well"
optional: true
---
# Color well

Use a color well when people choose a color: the color of a tag, a calendar, a highlight, or a brand. It is a round
button with a rainbow ring that shows the color picked so far, and opens the system's color picker when tapped, as on
iOS. The same class on radio buttons makes swatches, a few ready colors to choose from.

**Any screen.** A tap opens the picker of the device: a sheet on an iPhone, a small window on a computer.

```html
<input class="color-well" type="color" value="#0a84ff" aria-label="Highlight color" />
```

The well is the browser's color input, which takes and gives its `value` only as `#rrggbb`: the one place Abgin
writes a hex. Everywhere else, a color is `oklch()`; a [color field](color-field.md) shows the code that way.

Swatches are radio buttons in a `<fieldset>`. A color class, or `--ab-color-well-color`, gives each its color:

```html
<fieldset class="color-well-group">
  <legend>Tag color</legend>
  <input class="color-well color-well-primary" type="radio" name="tag" value="blue" aria-label="Blue" checked />
  <input class="color-well color-well-success" type="radio" name="tag" value="green" aria-label="Green" />
  <input class="color-well" type="radio" name="tag" value="rose" aria-label="Rose" style="--ab-color-well-color: oklch(62.557% 0.19334 23.03)" />
  <input class="color-well" type="color" value="#bf5af2" aria-label="Any color" />
</fieldset>
```

[Try it in the playground](../../examples/documentation/playground.html?component=color-well), with every color and
size, and its code for HTML, React, and Vue.

The [settings example](../../examples/documentation/settings.html#profile) has a row of profile colors in the account
sheet, with a well at the end for any other color. The [theme builder](../../apps/playground/theme.html)
uses a well beside each color, and opens its picker under it.

## Classes

Element: `<input type="color">` for a well, `<input type="radio">` for a swatch. JavaScript: none.

| Class | Meaning |
|---|---|
| `color-well` | Base class. On a color input it is a well; on a radio button, a swatch |
| `color-well-group` | A row of swatches, on a `<fieldset>`, with room between them for a finger |
| `color-well-primary`, `color-well-secondary`, `color-well-accent`, `color-well-neutral`, `color-well-info`, `color-well-success`, `color-well-warning`, `color-well-error` | The color of a swatch. A well always shows the color picked in it. Gray is the default |
| `color-well-xs`, `color-well-sm`, `color-well-md`, `color-well-lg`, `color-well-xl` | Size: 20, 24, 32, 40, and 48 px. `md` is the default |

## Well or swatches

- **A well** lets people pick any color. Read it from `input.value`, as `#rrggbb`, like any color input, and listen
  for `input` to follow the picker as it moves, or `change` for the final choice.
- **Swatches** offer a few colors that you chose, such as the colors your app has for tags. They are radio buttons, so
  arrow keys move between them, the form sends the `value` of the chosen one, and one is always chosen once picked.
- **Both:** put a well at the end of the row, for any color the swatches don't have. When people pick from it, clear
  the swatches in your script, so no swatch looks chosen.

## How it moves

| Moment | What you see |
|---|---|
| Press | The well or swatch gives a little under your finger and springs back |
| Hover | Where a pointer can hover, a faint ring shows around the swatch under it |
| Choose | The ring of the chosen swatch springs in, and the ring of the last one fades out quickly |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-color-well-color` | gray | The color of a swatch |
| `--ab-color-well-size` | `2rem` | The size, ring included |
| `--ab-color-well-ring` | a tenth of the size | The width of the ring |
| `--ab-color-well-gap` | a sixteenth of the size | The clear gap between the ring and the color |
| `--ab-color-well-spectrum` | every hue once around | The ring of a well, as any image, such as a `conic-gradient()` |
| `--ab-color-well-surface` | `--ab-color-base-100` | The color of the gap in Firefox; set it to the color of the surface under the well |
| `--ab-color-well-target` | `--ab-target-min`, `--ab-target-coarse` for touch | How far the target reaches around a small well |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-color-well-after-depth` | Unset | Its ::after part: its shadow |
| `--ab-color-well-depth` | Unset | The color well: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Name each swatch for people, such as `aria-label="Rose"`. | Leave a swatch without a name: a screen reader only says "radio button". |
| Show a few swatches, and a well for any other color. | Show dozens of swatches; that is what the picker is for. |
| Show the color as text too, such as `oklch(62.425% 0.20558 255.49)`, where people need the exact value. | Rely on the well alone to tell two close colors apart. |

## Accessibility

- A well is the browser's color input, so a screen reader says "color well" or "color picker", with the color picked.
  Name it with a `<label>` or `aria-label`.
- Swatches are radio buttons: name each one by its color, and the group with a `<legend>`. Arrow keys move between them,
  and Space chooses.
- The chosen swatch has a ring, so it is not shown by color alone, and a screen reader says "selected".
- Every color has a thin edge, so a white swatch on a white page and a black one on a black page still show.
- The target is at least 24 px, and 44 px for touch, even for the small sizes.
- In forced colors, the colors stay, since they are the point, and the ring of the chosen swatch takes the highlight
  color.

## Direction

Right to left, a row of swatches starts on the right. The rainbow runs the same way round in both directions.

## Standard and glass

A color well looks the same in both appearances. It has no material: its colors are the point, and the gap shows the
surface under it.

## Disabled

Add `disabled` to the input, or to the `<fieldset>` for the whole row. It fades to half strength, and it no longer
opens the picker or answers hover and press.

## Unsupported

Variants and shapes. A color well is always round, as on iOS.

## Limits

- Firefox can't cut a clear gap between the ring and the color, so it paints the gap in `--ab-color-well-surface`, the
  page color by default. On a card or a list of another color, set that token to the color of that surface.
- The picker is the system's own, so it looks different on each device, and the page can't style it.
- A color input holds colors as `#rrggbb`, without transparency. Browsers that offer the `alpha` attribute show the
  color without a checkerboard behind it.
