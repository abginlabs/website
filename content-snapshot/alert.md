---
id: "alert"
route: "/docs/components/alert/"
title: "Alert"
description: "Use an alert for feedback that belongs next to a page section or task, such as the result of saving a form."
kind: "component"
category: "Components"
group: "Feedback"
order: 26
sourcePath: "docs/components/alert.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "alert"
optional: false
---
# Alert

Use an alert for feedback that belongs next to a page section or task, such as the result of saving a form.

```html
<div class="alert alert-success" role="status">
  <svg aria-hidden="true" width="20" height="20">...</svg>
  <span>Your changes are saved.</span>
  <button type="button" class="btn btn-sm">Undo</button>
</div>
```

The [task feedback example](../../examples/documentation/feedback.html#alert) keeps its instructions next to the controls. Use the same placement when the message belongs to a single task.

## Classes

Element: `<div role="status">`, `<div role="alert">`, `<p>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `alert` | Base class |
| `alert-primary`, `alert-secondary`, `alert-accent`, `alert-neutral`, `alert-info`, `alert-success`, `alert-warning`, `alert-error` | Semantic color |
| `alert-soft` | Quiet fill |
| `alert-outline` | Border without a fill |

Put the icon, message, and actions directly inside the alert. A plain `<p>`, `<div>`, or `<span>` fills the available
space, and actions wrap below it when space is tight.

## Accessibility

- Use `role="status"` for polite live updates and reserve `role="alert"` for urgent updates. A message present on
  initial load can use ordinary text semantics.
- State the outcome in the message and use color as a secondary cue. Hide decorative icons with `aria-hidden="true"`.
- Links inherit the text color and keep their underlines.

## Direction

Children follow the inline axis. Icons that point along it need the `mirror-rtl` utility.

## Standard and glass

Alerts use the same styles in both appearances. Place the transparent `alert-outline` on a page background or an opaque
card.

## Unsupported

Size and shape modifiers, `ghost`, and `link` are unavailable. Use a [toast](toast.md) for timed or dismissible
notifications that stack outside the content flow.
