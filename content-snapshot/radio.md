---
id: "radio"
route: "/docs/components/radio/"
title: "Radio"
description: "Use radio buttons for one choice from a set, such as a billing interval."
kind: "component"
category: "Components"
group: "Form controls"
order: 10
sourcePath: "docs/components/radio.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "radio"
optional: false
---
# Radio

Use radio buttons for one choice from a set, such as a billing interval.

```html
<fieldset class="field">
  <legend class="field-label">Plan</legend>
  <label class="field-inline"><input class="radio" type="radio" name="plan" value="month" checked /><span class="field-label">Monthly</span></label>
  <label class="field-inline"><input class="radio" type="radio" name="plan" value="year" /><span class="field-label">Yearly</span></label>
</fieldset>
```

Try the [radio group in the form example](../../examples/documentation/data-entry.html#radio). The legend gives the group context and the browser handles arrow-key selection.

## Classes

Element: `<input type="radio">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `radio` | Base class |
| `radio-primary`, `radio-secondary`, `radio-accent`, `radio-neutral`, `radio-info`, `radio-success`, `radio-warning`, `radio-error` | Semantic color |
| `radio-xs`, `radio-sm`, `radio-md`, `radio-lg`, `radio-xl` | Size; `md` is the default |

The default color is primary.

## Accessibility

- Give radios in a group the same `name` and each option its own label. Use `<fieldset>` and `<legend>` for a group
  label.
- The browser manages the group’s Tab stop and arrow-key navigation. The pointer target is at least 24 px, or 44 px for
  coarse pointers.
- In forced colors, the browser draws a native radio button.

## Direction

The check mark is symmetric. The browser handles which arrow key advances the selection.

## Standard and glass

Like a [checkbox](checkbox.md), a radio button uses CSS glass material in every quality.

## Unsupported

Variants and shapes.
