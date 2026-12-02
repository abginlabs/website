---
id: "card"
route: "/docs/components/card/"
title: "Card"
description: "Use a card to group related content such as a report summary, image, and actions."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 17
sourcePath: "docs/components/card.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "card"
optional: false
---
# Card

Use a card to group related content such as a report summary, image, and actions.

```html
<article class="card">
  <img class="card-media" src="report.jpg" alt="" width="640" height="320" />
  <div class="card-body">
    <h3 class="card-title">Quarterly report</h3>
    <p>Revenue grew in every region.</p>
    <div class="card-actions">
      <a class="btn btn-primary btn-sm" href="/report">Open</a>
    </div>
  </div>
</article>
```

The [release card example](../../examples/documentation/reading.html#release-card) groups a status, text, and actions inside a reading page.

## Classes

Element: `<article>`, `<section>`, `<div>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `card` | Base class |
| `card-media` | A picture, as the first or last child |
| `card-body` | Padding and spacing for the content |
| `card-title` | The heading |
| `card-actions` | A row of controls at the end |
| `card-xs`, `card-sm`, `card-md`, `card-lg`, `card-xl` | Size; `md` is the default |
| `card-soft` | Quiet fill |
| `card-outline` | Border without a fill |

`card-soft` is a quiet fill without a border; `card-outline` is a border without a fill. The default is the page color with a border
and a small shadow.

## Accessibility

- Choose the element by meaning: `<article>` for something that stands alone, `<section>` with a heading, `<li>` in a list of cards,
  otherwise `<div>`. `card-title` is a class for the heading level the page needs.
- Put a link in the title or actions for navigation. Keep each control independently reachable and give informative
  media meaningful alternative text.

## Direction

Text, actions, and media corners follow the inline axis.

## Standard and glass

Cards have the `container` surface role by default. Their filled variants stay opaque in either appearance. Set
`data-surface="overlay"` on a card that floats over other content.

```html
<article class="card" data-surface="overlay">...</article>
```

In glass appearance, an overlay card uses the built-in text material’s 8:1 target so muted and semantic text can meet
4.5:1. Controls inside share that material. Standard rendering stays the same.

## Limits

Cards leave content overflow visible to make room for focus rings. `card-media` rounds its exposed corners when it is
the first or last child.
