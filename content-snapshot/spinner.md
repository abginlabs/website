---
id: "spinner"
route: "/docs/components/spinner/"
title: "Spinner"
description: "Use a spinner as a visual cue while a task is busy. Pair it with a status message."
kind: "component"
category: "Components"
group: "Feedback"
order: 89
sourcePath: "docs/components/spinner.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "spinner"
optional: false
---
# Spinner

Use a spinner as a visual cue while a task is busy. Pair it with a status message.

**Any screen.**

```html
<div aria-busy="true">
  <span class="spinner" aria-hidden="true"></span>
  <span>Loading results</span>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=spinner), with every color, size, and
look, and its code for HTML, React, and Vue.

The [task feedback example](../../examples/documentation/feedback.html#spinner) pairs the spinner with text so users can tell what is happening while the task is busy.

## Classes

Element: `<span aria-hidden="true">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `spinner` | Base class |
| `spinner-primary`, `spinner-secondary`, `spinner-accent`, `spinner-neutral`, `spinner-info`, `spinner-success`, `spinner-warning`, `spinner-error` | Color. Without one it has the color of the text around it, so it fits inside any button |
| `spinner-xs`, `spinner-sm`, `spinner-md`, `spinner-lg`, `spinner-xl` | Size; `md` is the default |

## How it moves

| Moment | What you see |
|---|---|
| Busy | It turns steadily, one turn every 800 ms (`--ab-duration-loop`) |

It keeps turning with reduced motion, because it reports that something is happening.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-spinner-size` | `1.25rem` | The size. The size classes set it |
| `--ab-spinner-color` | none, so the text color | The color. The color classes set it |

## Do and don't

| Do | Don't |
|---|---|
| Use it for a short wait when you can't tell how long it will take. | Use a spinner when you know how far along it is. A [progress bar](progress.md) says more. |
| Put it where the result will appear, or in the button that started it. | Cover the whole page with a spinner for a small update. |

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
