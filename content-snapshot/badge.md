---
id: "badge"
route: "/docs/components/badge/"
title: "Badge"
description: "Use a badge for a short status or count next to the item it describes."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 46
sourcePath: "docs/components/badge.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "badge"
optional: false
---
# Badge

Use a badge for a short status or count next to the item it describes.

**Any screen.**

```html
<span class="badge badge-success badge-soft">Paid</span>
<a href="/inbox">Inbox <span class="badge badge-error">7 <span class="visually-hidden">unread</span></span></a>
```

[Try it in the playground](../../examples/documentation/playground.html?component=badge), with every color, size, and
look, and its code for HTML, React, and Vue.

The [release card example](../../examples/documentation/reading.html#badge) labels a pending review in text and uses an outline badge for emphasis.

## Classes

Element: `<span>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `badge` | Base class |
| `badge-primary`, `badge-secondary`, `badge-accent`, `badge-neutral`, `badge-info`, `badge-success`, `badge-warning`, `badge-error` | Semantic color |
| `badge-xs`, `badge-sm`, `badge-md`, `badge-lg`, `badge-xl` | Size; `md` is the default |
| `badge-soft` | Quiet fill |
| `badge-outline` | Border without a fill |

## How it moves

| Moment | What you see |
|---|---|
| Anything | A badge doesn't move. When its color or text changes, it changes at once |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-badge-color` | none, so neutral gray | The color. The color classes set it |
| `--ab-badge-content` | none, so the neutral text | The text on that color |
| `--ab-badge-text` | the color, deep enough to read | The text and line of `badge-soft` and `badge-outline` |
| `--ab-badge-bg` | the color | The fill |
| `--ab-badge-fg` | the content color | The text |
| `--ab-badge-border` | `transparent` | The line around it |
| `--ab-badge-height` | `1.5rem` | How tall it is, and the narrowest it gets, so one digit makes a circle |
| `--ab-badge-padding` | `8px` | The space at each end |
| `--ab-badge-font-size` | `--ab-text-xs` | The size of the text |
| `--ab-badge-radius` | `--ab-radius-pill` | The corners |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-badge-depth`, `--ab-badge-face`, `--ab-badge-fill`, `--ab-badge-ink-shadow`, `--ab-badge-tracking`, `--ab-badge-weight` | Unset | The badge: its shadow, painted face, fill color, letter shadow, letter spacing and font weight |
| `--ab-badge-soft-face` | Unset | The soft: its painted face |

## Do and don't

| Do | Don't |
|---|---|
| Keep it to a word or a number: "New", "3". | Put a sentence or a button in a badge. |
| Use the same color for the same status everywhere. | Use a different color for every badge in a list. Then none of them stands out. |
| Use `badge-soft` in busy tables, so badges don't shout. | Make a badge look clickable. People will try to press it. |

## Accessibility

- Name the status in the text and use color as a secondary cue.
- Add visually hidden context to a count when its meaning would otherwise be unclear.
- Use a [button](button.md) for an action.

## Direction

Inline padding is symmetric in LTR and RTL.

## Standard and glass

Badges use their own styles in both appearances. On glass, solid and soft badges retain their fill. The built-in themes
adjust the text color of outline badges.

## Unsupported

Badges are capsules by default. Set `--ab-badge-radius` to customize the corners. `ghost`, `link`, and shape modifiers
are unavailable.

## Limits

A word that is longer than the space breaks. In a table, the column keeps the word whole and the table scrolls.
