---
id: "select"
route: "/docs/components/select/"
title: "Select"
description: "Use a native select when a user chooses from a predefined list."
kind: "component"
category: "Components"
group: "Form controls"
order: 39
sourcePath: "docs/components/select.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "select"
optional: false
---
# Select

Use a native select when a user chooses from a predefined list.

**Any screen.**

```html
<label for="country">Country</label>
<select class="select" id="country" name="country">
  <option>Iran</option>
  <option>Germany</option>
</select>
```

[Try it in the playground](../../examples/documentation/playground.html?component=select), with every color, size, and
look, and its code for HTML, React, and Vue.

Try the [native select in the form example](../../examples/documentation/data-entry.html#select) to choose one option with the browser's built-in controls.

## Classes

Element: `<select>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `select` | Base class |
| `select-primary`, `select-secondary`, `select-accent`, `select-neutral`, `select-info`, `select-success`, `select-warning`, `select-error` | Semantic color |
| `select-xs`, `select-sm`, `select-md`, `select-lg`, `select-xl` | Size; `md` is the default |

Modifiers match the [input](input.md) styles. The look (an edge, a line, a fill or a slab) comes from a [field look](field.md#looks) such as `field-outline`, on
the control or on anything around it. Use `multiple` or a `size` greater than one to display a list box.

## How it moves

| Moment | What you see |
|---|---|
| Hover | The border gets a little stronger. A ghost field tints instead |
| Keyboard focus | A focus ring fades in |
| Invalid | The border turns to the error color |
| Disabled | Faded, nothing answers the pointer |

The list that opens is the browser's own, and moves the way the system does.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-select-color` | none | A color for the line, such as red for an error. The color classes set it |
| `--ab-select-text` | the color, deep enough to see | The line when the field has a color |
| `--ab-select-bg` | base 100 | The fill |
| `--ab-select-fg` | the text color | The text |
| `--ab-select-border` | the strong border color | The line around it |
| `--ab-select-height` | `--ab-control-height-md` | The least height. The size classes set it |
| `--ab-select-padding` | `--ab-control-padding-md` | The space at each end. The size classes set it |
| `--ab-select-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it. On touch screens it never goes under 16 px, so phones don't zoom in |
| `--ab-select-target` | `24px`, `44px` for a finger | The least height that reacts to a press |
| `--ab-select-shadow` | the well shadow of the style | The depth of the field, when no look sets one |
| `--ab-select-radius` | `--ab-radius-control` | The corners |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-select-focus-motion`, `--ab-select-press-motion` | Unset | The select: its motion when focused and motion when pressed |

## Do and don't

| Do | Don't |
|---|---|
| Use a select for about five to fifteen options. | Use a select for two options. [Radios](radio.md) or a [segmented control](segmented.md) show both at once. |
| Order options the way people expect: by name, by size, or by how often they are used. | Fill a select with hundreds of options. A [combobox](combobox.md) lets people type. |

## Accessibility

- Associate the native element with a visible label. The browser provides keyboard behavior and announcements.
- `disabled` and the invalid styles work as for an input. `readonly` applies to supported input types and textareas.

## Direction

The closed control places its chevron at the inline end. The opened option list follows the browser’s native direction
handling.

## Standard and glass

The select has the `container` surface role and uses the same CSS in both appearances.

## Unsupported

`soft`, `link`, and shape modifiers are unavailable. The opened option list uses theme colors where the browser permits
styling.
