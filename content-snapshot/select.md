---
id: "select"
route: "/docs/components/select/"
title: "Select"
description: "Use a native select when a user chooses from a predefined list."
kind: "component"
category: "Components"
group: "Form controls"
order: 12
sourcePath: "docs/components/select.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "select"
optional: false
---
# Select

Use a native select when a user chooses from a predefined list.

```html
<label for="country">Country</label>
<select class="select" id="country" name="country">
  <option>Iran</option>
  <option>Germany</option>
</select>
```

Try the [native select in the form example](../../examples/documentation/data-entry.html#select) to choose one option with the browser's built-in controls.

## Classes

Element: `<select>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `select` | Base class |
| `select-primary`, `select-secondary`, `select-accent`, `select-neutral`, `select-info`, `select-success`, `select-warning`, `select-error` | Semantic color |
| `select-xs`, `select-sm`, `select-md`, `select-lg`, `select-xl` | Size; `md` is the default |
| `select-outline` | Border without a fill |
| `select-ghost` | Neither fill nor border at rest |

Modifiers match the [input](input.md) styles. Use `multiple` or a `size` greater than one to display a list box.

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
