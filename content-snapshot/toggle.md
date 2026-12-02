---
id: "toggle"
route: "/docs/components/toggle/"
title: "Toggle"
description: "Use a toggle for an on or off setting that takes effect immediately."
kind: "component"
category: "Components"
group: "Form controls"
order: 14
sourcePath: "docs/components/toggle.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "toggle"
optional: false
---
# Toggle

Use a toggle for an on or off setting that takes effect immediately.

```html
<label class="field-inline">
  <input class="toggle" type="checkbox" role="switch" name="mail" />
  <span class="field-label">Mail me</span>
</label>
```

Try the [setting in the form example](../../examples/documentation/data-entry.html#toggle). Its name stays the same while the browser announces the checked state.

## Classes

Element: `<input type="checkbox" role="switch">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `toggle` | Base class |
| `toggle-primary`, `toggle-secondary`, `toggle-accent`, `toggle-neutral`, `toggle-info`, `toggle-success`, `toggle-warning`, `toggle-error` | Semantic color |
| `toggle-xs`, `toggle-sm`, `toggle-md`, `toggle-lg`, `toggle-xl` | Size; `md` is the default |

The default color is primary.

## Accessibility

- A native checkbox with `role="switch"` supports Space and normal form behavior. Give it a stable label that describes
  the setting.
- The thumb position communicates the state along with the color. The thumb and fill use system colors in forced colors.
- The pointer target is at least 24 px, or 44 px for coarse pointers.

## Direction

The thumb moves to the inline end when the switch is on.

## Standard and glass

The glass switch uses CSS material with a backdrop filter. The built-in material targets 3:1 for the thumb and border.

## Unsupported

Variants, shapes, and text or icons in the track.
