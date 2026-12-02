---
id: "badge"
route: "/docs/components/badge/"
title: "Badge"
description: "Use a badge for a short status or count next to the item it describes."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 16
sourcePath: "docs/components/badge.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "badge"
optional: false
---
# Badge

Use a badge for a short status or count next to the item it describes.

```html
<span class="badge badge-success badge-soft">Paid</span>
<a href="/inbox">Inbox <span class="badge badge-error">7 <span class="visually-hidden">unread</span></span></a>
```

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
