---
id: "checkbox"
route: "/docs/components/checkbox/"
title: "Checkbox"
description: "Use a checkbox for a choice that can be checked, unchecked, or mixed."
kind: "component"
category: "Components"
group: "Form controls"
order: 7
sourcePath: "docs/components/checkbox.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "checkbox"
optional: false
---
# Checkbox

Use a checkbox for a choice that can be checked, unchecked, or mixed.

```html
<label class="field-inline">
  <input class="checkbox" type="checkbox" name="news" />
  <span class="field-label">Send me the news</span>
</label>
```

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
