---
id: "textarea"
route: "/docs/components/textarea/"
title: "Textarea"
description: "Use a textarea for free-form text that can span multiple lines."
kind: "component"
category: "Components"
group: "Form controls"
order: 41
sourcePath: "docs/components/textarea.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "textarea"
optional: false
---
# Textarea

Use a textarea for free-form text that can span multiple lines.

**Any screen.**

```html
<label for="message">Message</label>
<textarea class="textarea" id="message" name="message" rows="3"></textarea>
```

[Try it in the playground](../../examples/documentation/playground.html?component=textarea), with every color, size, and
look, and its code for HTML, React, and Vue.

The [form example](../../examples/documentation/data-entry.html#textarea) includes a labeled textarea for notes that may span several lines.

## Classes

Element: `<textarea>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `textarea` | Base class |
| `textarea-primary`, `textarea-secondary`, `textarea-accent`, `textarea-neutral`, `textarea-info`, `textarea-success`, `textarea-warning`, `textarea-error` | Semantic color |
| `textarea-xs`, `textarea-sm`, `textarea-md`, `textarea-lg`, `textarea-xl` | Size; `md` is the default |

Modifiers and states match the [input](input.md) styles. The look (an edge, a line, a fill or a slab) comes from a [field look](field.md#looks) such as `field-outline`, on
the control or on anything around it. The size modifier changes text and padding. Set `rows` for the
initial number of visible lines.

## How it moves

| Moment | What you see |
|---|---|
| Hover | The border gets a little stronger. A ghost field tints instead |
| Keyboard or pointer focus | A focus ring fades in, also after a click, because the field takes text |
| Invalid | The border turns to the error color |
| Disabled | Faded, nothing answers the pointer |

Fields never move or grow, so text stays where you are typing.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-textarea-color` | none | A color for the line, such as red for an error. The color classes set it |
| `--ab-textarea-text` | the color, deep enough to see | The line when the field has a color |
| `--ab-textarea-bg` | base 100 | The fill |
| `--ab-textarea-fg` | the text color | The text |
| `--ab-textarea-border` | the strong border color | The line around it |
| `--ab-textarea-height` | `--ab-control-height-md` | The least height of the box. The size classes set it |
| `--ab-textarea-padding` | `--ab-control-padding-md` | The space at each end. The size classes set it |
| `--ab-textarea-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it. On touch screens it never goes under 16 px, so phones don't zoom in |
| `--ab-textarea-target` | `24px`, `44px` for a finger | The least height that reacts to a press |
| `--ab-textarea-shadow` | the well shadow of the style | The depth of the field, when no look sets one |
| `--ab-textarea-radius` | `--ab-radius-control` | The corners |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-textarea-focus-motion`, `--ab-textarea-press-motion` | Unset | The textarea: its motion when focused and motion when pressed |

## Do and don't

| Do | Don't |
|---|---|
| Size it for the answer you expect. | Use a textarea for one line, like a name. |
| Show a count when there is a limit. | Cut what people typed without saying so. |

## Accessibility

Follow the [input labeling and focus guidance](input.md#accessibility). Users can resize the field in the block
direction where the browser supplies a resize handle.

## Direction

Text aligns to the field’s own inline start. The browser positions the resize handle.

## Standard and glass

The textarea has the `container` surface role and uses the same CSS in both appearances.

## Unsupported

`soft` and `link` variants, shapes, and automatic height.
