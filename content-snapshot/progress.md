---
id: "progress"
route: "/docs/components/progress/"
title: "Progress"
description: "Use a progress bar to show a task’s completion, with or without a known total."
kind: "component"
category: "Components"
group: "Feedback"
order: 86
sourcePath: "docs/components/progress.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "progress"
optional: false
---
# Progress

Use a progress bar to show a task’s completion, with or without a known total.

**Any screen.**

```html
<label for="upload">Upload</label>
<progress class="progress" id="upload" value="40" max="100">40 %</progress>
```

[Try it in the playground](../../examples/documentation/playground.html?component=progress), with every color, size, and
look, and its code for HTML, React, and Vue.

The [task feedback example](../../examples/documentation/feedback.html#progress) uses a local demonstration to compare progress with a known total and activity with an unknown total.

## Classes

Element: `<progress>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `progress` | Base class |
| `progress-primary`, `progress-secondary`, `progress-accent`, `progress-neutral`, `progress-info`, `progress-success`, `progress-warning`, `progress-error` | Semantic color |
| `progress-xs`, `progress-sm`, `progress-md`, `progress-lg`, `progress-xl` | Size; `md` is the default |

The default color is primary. Without `value` the progress is indeterminate.

## How it moves

| Moment | What you see |
|---|---|
| The value changes | The fill grows or shrinks to the new value |
| No value | A rounded piece runs along the track, speeding up and slowing down, one pass every 1.6 s |

With reduced motion the fill jumps to the new value, and the piece stays in the middle of the track and only breathes,
so it still says "busy".

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-progress-color` | primary | The color. The color classes set it |
| `--ab-progress-fill` | the color | The filled part |
| `--ab-progress-text` | the color, deep enough to see | A thin edge around the filled part, so light colors stay visible |
| `--ab-progress-track` | a soft gray from the text color | The empty part |
| `--ab-progress-size` | `0.5rem` | How thick the bar is. The size classes set it |
| `--ab-progress-radius` | `--ab-radius-pill` | The corners |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-progress-depth` | Unset | The progress: its shadow |
| `--ab-progress-value-depth`, `--ab-progress-value-face`, `--ab-progress-value-motion` | Unset | The value: its shadow, painted face and motion |

## Do and don't

| Do | Don't |
|---|---|
| Show how far along it is when you know. | Show a bar for work that takes less than a second. |
| Put words next to it: "Uploading 3 of 8 files". | Let the bar run backward. |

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
