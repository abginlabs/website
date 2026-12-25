---
id: "input"
route: "/docs/components/input/"
title: "Input"
description: "Use an input for a single line of text or a native text-like field such as email or search."
kind: "component"
category: "Components"
group: "Form controls"
order: 31
sourcePath: "docs/components/input.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "input"
optional: false
---
# Input

Use an input for a single line of text or a native text-like field such as email or search.

**Any screen.**

```html
<label for="name">Name</label>
<input class="input" type="text" id="name" name="name" autocomplete="name" />
```

[Try it in the playground](../../examples/documentation/playground.html?component=input), with every color, size, and
look, and its code for HTML, React, and Vue.

For an icon, a unit, a button or a counter inside the field, use an [input group](input-group.md).

The [form example](../../examples/documentation/data-entry.html#input) pairs native text entry with an explicit label and a description that can include an error.

## Classes

Element: `<input>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `input` | Base class |
| `input-primary`, `input-secondary`, `input-accent`, `input-neutral`, `input-info`, `input-success`, `input-warning`, `input-error` | Semantic color |
| `input-xs`, `input-sm`, `input-md`, `input-lg`, `input-xl` | Size; `md` is the default |

Color modifiers set the border color. The look (an edge, a line, a fill or a slab) comes from a [field look](field.md#looks) such as `field-outline`, on
the control or on anything around it.

## How it moves

| Moment | What you see |
|---|---|
| Hover | The border gets a little stronger. A ghost field tints instead |
| Keyboard or pointer focus | A focus ring fades in, also after a click, because the field takes text |
| Invalid | The border turns to the error color |
| Disabled | Faded, nothing answers the pointer |

Fields never move or grow, so text stays where you are typing.

## States

| State | Markup | Look |
|---|---|---|
| Disabled | `disabled` | Muted text on a filled field, legible |
| Read-only | `readonly` | A flat box with a dashed line, in every style; the text can be focused, selected, and copied |
| Required | `required` | The mark is the [field's](field.md) |
| Invalid | `aria-invalid="true"`, `:user-invalid` | A thicker border in the error color; the message is the field's |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-input-color` | none | A color for the line, such as red for an error. The color classes set it |
| `--ab-input-text` | the color, deep enough to see | The line when the field has a color |
| `--ab-input-bg` | base 100 | The fill |
| `--ab-input-fg` | the text color | The text |
| `--ab-input-border` | the strong border color | The line around it |
| `--ab-input-height` | `--ab-control-height-md` | The least height. The size classes set it |
| `--ab-input-padding` | `--ab-control-padding-md` | The space at each end. The size classes set it |
| `--ab-input-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it. On touch screens it never goes under 16 px, so phones don't zoom in |
| `--ab-input-target` | `24px`, `44px` for a finger | The least height that reacts to a press |
| `--ab-input-shadow` | the well shadow of the style | The depth of the field, when no look sets one |
| `--ab-input-label-size`, `--ab-input-label-start` | none | The width and the place of a label inside, for the gap of `field-outline`. `@abgin/ui/input-group` measures them |
| `--ab-input-radius` | `--ab-radius-control` | The corners |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-input-focus-motion`, `--ab-input-press-motion` | Unset | The input: its motion when focused and motion when pressed |

## Do and don't

| Do | Don't |
|---|---|
| Set the right `type` and `autocomplete`, so phones show the right keyboard and fill the field in. | Ask for the same thing twice. |
| Size the field for what goes in it, such as a short field for a postal code. | Use the placeholder as the label. |
| Use the error color together with a message that says how to fix it. | Color a field for decoration. |

## Accessibility

- Associate the input with a visible `<label for>`. See [Field](field.md) to attach a hint or error. The built-in themes
  target 4.5:1 for placeholder text.
- A two-tone ring indicates keyboard focus.
- With coarse pointers the text is at least 16 px to help avoid automatic focus zoom on mobile browsers.

## Direction

Text is aligned to the start of the field's own direction. `dir="ltr"` or `dir="auto"` on the field sets it for mixed content.

## Standard and glass

The input has the `container` surface role and uses the same CSS in both appearances. The default fill is opaque. A look
without a fill, such as `field-underline`, gets a thin frosted layer in Glass, so its text stays readable.

## Unsupported

`soft`, `link`, and shape modifiers are unavailable. Native file and color pickers retain their browser styling.
