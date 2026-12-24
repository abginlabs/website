---
id: "alert"
route: "/docs/components/alert/"
title: "Alert"
description: "Use an alert for feedback that belongs next to a page section or task, such as the result of saving a form."
kind: "component"
category: "Components"
group: "Feedback"
order: 81
sourcePath: "docs/components/alert.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "alert"
optional: false
---
# Alert

Use an alert for feedback that belongs next to a page section or task, such as the result of saving a form.

**Any screen.**

```html
<div class="alert alert-success" role="status">
  <svg aria-hidden="true" width="20" height="20">...</svg>
  <span>Your changes are saved.</span>
  <button type="button" class="btn btn-sm">Undo</button>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=alert), with every color, size, and
look, and its code for HTML, React, and Vue.

The [task feedback example](../../examples/documentation/feedback.html#alert) keeps its instructions next to the controls. Use the same placement when the message belongs to a single task.

## Classes

Element: `<div role="status">`, `<div role="alert">`, `<p>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `alert` | Base class |
| `alert-primary`, `alert-secondary`, `alert-accent`, `alert-neutral`, `alert-info`, `alert-success`, `alert-warning`, `alert-error` | Semantic color |
| `alert-xs`, `alert-sm`, `alert-md`, `alert-lg`, `alert-xl` | Size of the text and the padding. `md` is the default, and takes the size of the text around it |
| `alert-soft` | Quiet fill |
| `alert-outline` | Border without a fill |

Put the icon, message, and actions directly inside the alert. A plain `<p>`, `<div>`, or `<span>` fills the available
space, and actions wrap below it when space is tight.

## How it moves

| Moment | What you see |
|---|---|
| It appears | Nothing moves. An alert is part of the page and shows up where it is |

A message that arrives later, after something happened, belongs in a [toast](toast.md), which slides in.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-alert-color` | none | The color. The color classes set it. A plain alert takes it as its fill and line |
| `--ab-alert-content` | none | The text on that color |
| `--ab-alert-text` | the color, deep enough to read | The text and line of `alert-soft` and `alert-outline` |
| `--ab-alert-bg` | the color, or base 200 without one | The fill |
| `--ab-alert-fg` | the content color, or the text color | The text |
| `--ab-alert-border` | the color, or the border color | The line around it |
| `--ab-alert-font-size` | the size of the text around it | The size of the text. The size classes set it |
| `--ab-alert-padding-block`, `--ab-alert-padding-inline` | `12px`, `16px` | The space inside |
| `--ab-alert-radius` | `--ab-radius-control` | The corners |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-alert-depth`, `--ab-alert-face` | Unset | The alert: its shadow and painted face |
| `--ab-alert-icon-box-sizing`, `--ab-alert-icon-depth`, `--ab-alert-icon-face`, `--ab-alert-icon-fill`, `--ab-alert-icon-ink`, `--ab-alert-icon-padding`, `--ab-alert-icon-radius` | Unset | The icon: its box sizing, shadow, painted face, fill color, letter color, inner space and corners |

## Do and don't

| Do | Don't |
|---|---|
| Say what happened and what to do next: "Payment failed. Check your card details." | Show an alert for things that went fine and need nothing from anyone. |
| Pick the color by meaning: error for a failure, warning for a risk, success for finished work. | Let the color carry the meaning alone. The words must say it too. |
| Put it next to what it is about, such as above the form. | Stack several alerts. Merge them into one. |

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
