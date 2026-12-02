---
id: "progress"
route: "/docs/components/progress/"
title: "Progress"
description: "Use a progress bar to show a task’s completion, with or without a known total."
kind: "component"
category: "Components"
group: "Feedback"
order: 27
sourcePath: "docs/components/progress.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "progress"
optional: false
---
# Progress

Use a progress bar to show a task’s completion, with or without a known total.

```html
<label for="upload">Upload</label>
<progress class="progress" id="upload" value="40" max="100">40 %</progress>
```

The [task feedback example](../../examples/documentation/feedback.html#progress) uses a local demonstration to compare progress with a known total and activity with an unknown total.

## Classes

Element: `<progress>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `progress` | Base class |
| `progress-primary`, `progress-secondary`, `progress-accent`, `progress-neutral`, `progress-info`, `progress-success`, `progress-warning`, `progress-error` | Semantic color |
| `progress-xs`, `progress-sm`, `progress-md`, `progress-lg`, `progress-xl` | Size; `md` is the default |

The default color is primary. Without `value` the progress is indeterminate.

## Accessibility

- Name the native element with `<label for>` or `aria-label` so the browser can report the progress with context.
- While a region loads, set its `aria-busy="true"` and reference the progress bar with `aria-describedby` where useful.
- A line distinguishes the fill from the track, including with light colors. The built-in styles target 3:1 for that
  boundary.
- Reduced motion makes the indeterminate pattern static.

## Direction

The native progress bar fills from the inline start.

## Standard and glass

The progress bar uses the same track and fill in both appearances.

## Unsupported

Variants and shapes (`--ab-progress-radius` changes the corners).
