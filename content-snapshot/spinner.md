---
id: "spinner"
route: "/docs/components/spinner/"
title: "Spinner"
description: "Use a spinner as a visual cue while a task is busy. Pair it with a status message."
kind: "component"
category: "Components"
group: "Feedback"
order: 28
sourcePath: "docs/components/spinner.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "spinner"
optional: false
---
# Spinner

Use a spinner as a visual cue while a task is busy. Pair it with a status message.

```html
<div aria-busy="true">
  <span class="spinner" aria-hidden="true"></span>
  <span>Loading results</span>
</div>
```

The [task feedback example](../../examples/documentation/feedback.html#spinner) pairs the spinner with text so users can tell what is happening while the task is busy.

## Classes

Element: `<span aria-hidden="true">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `spinner` | Base class |
| `spinner-xs`, `spinner-sm`, `spinner-md`, `spinner-lg`, `spinner-xl` | Size; `md` is the default |

## Accessibility

- Hide the decorative spinner with `aria-hidden="true"`. Set `aria-busy="true"` on the region being updated and use a
  `role="status"` message where an announcement is useful.
- A button with `<button class="btn" aria-busy="true">` draws its own spinner.
- Reduced motion replaces rotation with a fade.

## Direction

The spinner has the same shape and movement in LTR and RTL.

## Standard and glass

The spinner uses the surrounding text color in both appearances.

## Unsupported

Colors (it is `currentcolor`), variants, and shapes.
