---
id: "textarea"
route: "/docs/components/textarea/"
title: "Textarea"
description: "Use a textarea for free-form text that can span multiple lines."
kind: "component"
category: "Components"
group: "Form controls"
order: 13
sourcePath: "docs/components/textarea.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "textarea"
optional: false
---
# Textarea

Use a textarea for free-form text that can span multiple lines.

```html
<label for="message">Message</label>
<textarea class="textarea" id="message" name="message" rows="3"></textarea>
```

The [form example](../../examples/documentation/data-entry.html#textarea) includes a labeled textarea for notes that may span several lines.

## Classes

Element: `<textarea>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `textarea` | Base class |
| `textarea-primary`, `textarea-secondary`, `textarea-accent`, `textarea-neutral`, `textarea-info`, `textarea-success`, `textarea-warning`, `textarea-error` | Semantic color |
| `textarea-xs`, `textarea-sm`, `textarea-md`, `textarea-lg`, `textarea-xl` | Size; `md` is the default |
| `textarea-outline` | Border without a fill |
| `textarea-ghost` | Neither fill nor border at rest |

Modifiers and states match the [input](input.md) styles. The size modifier changes text and padding. Set `rows` for the
initial number of visible lines.

## Accessibility

Follow the [input labeling and focus guidance](input.md#accessibility). Users can resize the field in the block
direction where the browser supplies a resize handle.

## Direction

Text aligns to the field’s own inline start. The browser positions the resize handle.

## Standard and glass

The textarea has the `container` surface role and uses the same CSS in both appearances.

## Unsupported

`soft` and `link` variants, shapes, and automatic height.
