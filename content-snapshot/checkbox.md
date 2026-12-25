---
id: "checkbox"
route: "/docs/components/checkbox/"
title: "Checkbox"
description: "Use a checkbox for a choice that can be checked, unchecked, or mixed."
kind: "component"
category: "Components"
group: "Form controls"
order: 23
sourcePath: "docs/components/checkbox.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "checkbox"
optional: false
---
# Checkbox

Use a checkbox for a choice that can be checked, unchecked, or mixed.

**Any screen.**

```html
<label class="field-inline">
  <input class="checkbox" type="checkbox" name="news" />
  <span class="field-label">Send me the news</span>
</label>
```

[Try it in the playground](../../examples/documentation/playground.html?component=checkbox), with every color, size, and
look, and its code for HTML, React, and Vue.

Try the [native checkbox in the form example](../../examples/documentation/data-entry.html#checkbox). Its label and Space key both toggle the same control.

## Classes

Element: `<input type="checkbox">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `checkbox` | Base class |
| `checkbox-primary`, `checkbox-secondary`, `checkbox-accent`, `checkbox-neutral`, `checkbox-info`, `checkbox-success`, `checkbox-warning`, `checkbox-error` | Semantic color |
| `checkbox-xs`, `checkbox-sm`, `checkbox-md`, `checkbox-lg`, `checkbox-xl` | Size; `md` is the default |

The default color is primary.

## States

Apply `checked` or `disabled` for native states. The invalid style follows `:user-invalid` or `aria-invalid="true"`. Set
the input’s `indeterminate` property in JavaScript to display the mixed state.

## How it moves

| Moment | What you see |
|---|---|
| Press | The box gives a little (to 90%) and springs back when you let go |
| Check | The mark springs in on the `snappy` spring; clearing it is quick |
| Hover | The border darkens over 120 ms |
| Keyboard focus | The focus ring fades in and grows out from the edge |
| Disabled | Faded to `--ab-state-disabled-opacity`, nothing moves |

With reduced motion the box doesn't move; the colors still change.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-checkbox-color` | primary | The fill when checked. The color classes set it |
| `--ab-checkbox-content` | primary content | The check mark |
| `--ab-checkbox-text` | the color, deep enough to see | The line when checked |
| `--ab-checkbox-size` | `1.25rem` | The size of the box. The size classes set it, from `0.875rem` to `1.75rem` |
| `--ab-checkbox-bg` | base 100 | The fill when not checked |
| `--ab-checkbox-border` | the strong border color | The line when not checked |
| `--ab-checkbox-radius` | `--ab-radius-indicator` | The corners |
| `--ab-checkbox-target` | `24px`, `44px` for a finger | The size that reacts to a press. It reaches past the box without making it look bigger |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-checkbox-before-depth`, `--ab-checkbox-before-face`, `--ab-checkbox-before-ink`, `--ab-checkbox-before-motion`, `--ab-checkbox-before-scale` | Unset | Its ::before part: its shadow, painted face, letter color, motion and scale |
| `--ab-checkbox-depth`, `--ab-checkbox-face`, `--ab-checkbox-motion`, `--ab-checkbox-origin`, `--ab-checkbox-scale`, `--ab-checkbox-translate` | Unset | The checkbox: its shadow, painted face, motion, transform origin, scale and shift |

## Do and don't

| Do | Don't |
|---|---|
| Use checkboxes for choices that can be on together, and for "I agree". | Use a checkbox to change something at once. A [toggle](toggle.md) fits that. |
| Write the label as what is true when it is checked: "Email me about replies". | Write a label that says the opposite of the box: "Don't email me". |
| Wrap the box and its words in one `<label>`, so the words can be pressed too. | Use a lone checkbox for one of several choices. Use [radios](radio.md). |

## Accessibility

- Space toggles the native input. The browser includes it in form submission and reset as appropriate.
- Wrap the input in `<label>` with [`field-inline`](field.md), or associate a separate `<label for>`.
- The pointer target is at least 24 px and at least 44 px for coarse pointers, even when the mark is smaller.
- In forced colors, the browser draws the native checkbox.

## Direction

The mark does not mirror. The label follows the inline axis.

## Standard and glass

The glass appearance uses a CSS fill in every quality. A checkbox does not use a backdrop filter or a rendered layer.
The built-in material targets 4.5:1 for the mark and 3:1 for the border.

## Unsupported

Variants and shapes.
