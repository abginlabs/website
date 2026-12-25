---
id: "card"
route: "/docs/components/card/"
title: "Card"
description: "Use a card to group related content such as a report summary, image, and actions."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 47
sourcePath: "docs/components/card.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "card"
optional: false
---
# Card

Use a card to group related content such as a report summary, image, and actions.

**Any screen.**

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

[Try it in the playground](../../examples/documentation/playground.html?component=card), with every color, size, and
look, and its code for HTML, React, and Vue.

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
| `card-primary`, `card-secondary`, `card-accent`, `card-neutral`, `card-info`, `card-success`, `card-warning`, `card-error` | Makes the card a callout: a border of that color, a fill of it with `card-soft`, or a line of it with `card-outline` |
| `card-soft` | Quiet fill |
| `card-outline` | Border without a fill |

`card-soft` is a quiet fill without a border; `card-outline` is a border without a fill. The default is the page color with a border.
The line of an outline card is stronger, since it has only the line.

## How it moves

| Moment | What you see |
|---|---|
| Anything | A card doesn't move. Buttons and links inside it move the way they always do |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-card-color` | none | A tint for the line, and for the fill of `card-soft`. The color classes set it |
| `--ab-card-bg` | base 100 | The fill |
| `--ab-card-border` | the border color, or the tint | The line around it |
| `--ab-card-shadow` | none | A shadow under the card |
| `--ab-card-radius` | `--ab-radius-container` | The corners. A picture at the edge follows them |
| `--ab-card-padding` | `20px` | The space inside. It grows with very round corners ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-card-gap` | `--ab-gap-group` (16px) | The space between the parts. A paragraph right under the title stands half as far from it |
| `--ab-card-title-size` | `--ab-text-lg` | The size of the title |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-card-depth` | Unset | The card: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Give each card one clear action. | Fill a card with many links and buttons that do different things. |
| Keep the cards of a grid the same shape, with their parts in the same order. | Put a card inside a card. |
| Use `card-soft` or `card-outline` on busy pages to keep them calm. | Wrap a single line of text in a card. |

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
