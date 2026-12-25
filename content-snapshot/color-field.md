---
id: "color-field"
route: "/docs/components/color-field/"
title: "Color field"
description: "Use a color field when people need the exact color, not only one that looks right: a brand color, the color of a theme, a color they copy from a design tool. It is a field with a swatch at its start, which opens the system's color picker, and the code of the color beside it, in oklch(), which people can read, type, or paste."
kind: "component"
category: "Components"
group: "Form controls"
order: 25
sourcePath: "docs/components/color-field.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "color-field"
optional: true
---
# Color field

Use a color field when people need the exact color, not only one that looks right: a brand color, the color of a
theme, a color they copy from a design tool. It is a field with a swatch at its start, which opens the system's color
picker, and the code of the color beside it, in `oklch()`, which people can read, type, or paste.

**Any screen.** A tap on the swatch opens the picker of the device; the code takes a keyboard like any text field.

```html
<div class="field">
  <label class="field-label" for="brand-code">Brand color</label>
  <div class="color-field">
    <input class="color-field-swatch" type="color" name="brand" aria-label="Pick a color" />
    <input class="color-field-code" id="brand-code" value="oklch(62.425% 0.20558 255.49)" spellcheck="false" autocomplete="off" />
  </div>
</div>
```

The swatch is the browser's color input, which holds a color only as `#rrggbb`: the form sends its `value` that way,
the one place a hex is left. The code has no `name`: it shows the color as text, and takes a new one.

With `@abgin/ui/color-field` (or `@abgin/ui/auto`), the two stay in step:

- The swatch starts from the code, and the picker writes the code, in `oklch()`, as it moves.
- A code people type or paste moves the picker as soon as it is whole: `oklch()`, or a hex or `rgb()` they bring from
  elsewhere, such as `#0A84FF`, `0a84ff`, `#08f` or `rgb(10 132 255)`. The code stays as they type it until they leave
  the field; then a hex or `rgb()` is written as the same color in `oklch()`.
- A code that is no color marks the field invalid when they leave it, not while they type. Leaving it empty shows the
  color of the swatch again.

Presets are a row of [color well](color-well.md) swatches. Put the `color-well-group` in the same `field`, or right
after the color field. The value of each swatch is its code, in `oklch()`; the script paints the swatch in it, picks
the swatch whose color is in the field, and sets the color when people choose one:

```html
<div class="field">
  <label class="field-label" for="tag-code">Tag color</label>
  <div class="color-field">
    <input class="color-field-swatch" type="color" name="tag" aria-label="Pick a color" />
    <input class="color-field-code" id="tag-code" value="oklch(75.555% 0.20825 146.98)" spellcheck="false" autocomplete="off" />
  </div>
  <fieldset class="color-well-group">
    <legend class="visually-hidden">Presets</legend>
    <input class="color-well color-well-sm" type="radio" value="oklch(62.425% 0.20558 255.49)" aria-label="Blue" />
    <input class="color-well color-well-sm" type="radio" value="oklch(75.555% 0.20825 146.98)" aria-label="Green" checked />
    <input class="color-well color-well-sm" type="radio" value="oklch(78.237% 0.17106 67.22)" aria-label="Orange" />
  </fieldset>
</div>
```

`colorOf(code)`, from the same module, returns the color a code stands for as the `oklch()` code the field shows, or
`null`, for your own checks.

[Try it in the playground](../../examples/documentation/playground.html?component=color-field), in every look of a
field, with its code for HTML, React, and Vue.

## Classes

Element: a `<div>` with `<input type="color">` and a text `<input>`. JavaScript: optional, `@abgin/ui/color-field`.

| Class | Meaning |
|---|---|
| `color-field` | Base class, on the `<div>` that holds the swatch and the code. It takes every look of a field |
| `color-field-swatch` | The `<input type="color">` at the start, which goes to the form |
| `color-field-code` | The text input for the code |
| `color-field-primary`, `color-field-secondary`, `color-field-accent`, `color-field-neutral`, `color-field-info`, `color-field-success`, `color-field-warning`, `color-field-error` | The color of the edge and the light when it is in use, as an input's. None is the default |
| `color-field-xs`, `color-field-sm`, `color-field-md`, `color-field-lg`, `color-field-xl` | Size, as the sizes of an input. `md` is the default |

## How it moves

| Moment | What you see |
|---|---|
| Focus | The field lights from where it was touched, as every field does |
| Press | The swatch gives a little under your finger and springs back |
| A new color | The swatch takes it at once: the color is the answer, not a moment to watch |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-color-field-color` | none | The color of the edge and the light while it is in use |
| `--ab-color-field-text` | the text color | The color of the code |
| `--ab-color-field-bg` | the fill of a field | The fill of the field |
| `--ab-color-field-border` | the edge of a field | The edge of the field |
| `--ab-color-field-radius` | `--ab-radius-control` | The corners; the swatch follows them, one inset in |
| `--ab-color-field-shadow` | the well shadow of the style | The depth of the field, when no look sets one |
| `--ab-color-field-height` | `--ab-control-height-md` | The height, as an input's |
| `--ab-color-field-font-size` | `--ab-control-text-md` | The size of the code |
| `--ab-color-field-code-width` | `29ch` | The room for the code, enough for `oklch(62.425% 0.20558 255.49)` |

## Do and don't

| Do | Don't |
|---|---|
| Give the code a `<label>`, and the swatch an `aria-label`, such as "Pick a color". | Leave the swatch without a name: a screen reader only says "color well". |
| Put the `name` on the swatch, so the form sends one clean value. | Name the code too: the form would send what people typed, half done or not. |
| Offer a few presets, the colors your app already uses. | Offer a row of dozens; that is what the picker is for. |

## Accessibility

- The swatch is the browser's color input: a screen reader says "color well" with the color picked, and Space or Enter
  opens the picker.
- The code is a text input with its label. When it holds no color after people leave it, it says so with
  `aria-invalid`, and the field shows the error edge; pair it with a `field-error` message.
- The swatch keeps the field's room around it, and its target reaches the edges of the field, at least 24 px, and 44 px
  for touch.
- Focus shows on the swatch as a ring inside its own edge, and on the code as the light of the field.

## Direction

Right to left, the swatch stands at the start, on the right. The code stays left to right, as codes always are.

## Standard and glass

In glass the field is a bar surface, as the capsule of a stepper is. The swatch shows its color without material.

## Disabled

Add `disabled` to both inputs, or to a `<fieldset>` around the field. It fades to half strength, and the picker no
longer opens.

## Unsupported

Transparency. A color input holds colors without alpha, so a code with an alpha part, such as
`oklch(62% 0.2 255 / 0.5)`, counts as no color.

## Limits

- Codes are `oklch()`. A hex or `rgb()` is read and written as `oklch()`; named colors aren't read.
- A color a screen can't show is shown as the nearest one it can, and the swatch holds that one.
- The picker is the system's own, so it looks different on each device, and the page can't style it.
- Without the script, the swatch and the code don't follow each other, and the swatch starts black; it still goes to
  the form.
