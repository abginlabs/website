---
id: "tile"
route: "/docs/components/tile/"
title: "Tile"
description: "Use a tile for a square you press with a picture or a big icon above a short label, like the subjects of a learning app or the shortcuts on a home screen. A card holds content to read; a tile is one thing to press."
kind: "component"
category: "Components"
group: "Actions"
order: 21
sourcePath: "docs/components/tile.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "tile"
optional: true
---
# Tile

Use a tile for a square you press with a picture or a big icon above a short label, like the subjects of a learning
app or the shortcuts on a home screen. A [card](card.md) holds content to read; a tile is one thing to press.

**Any screen.** Tiles in a `tile-group` wrap onto more rows on a narrow screen.

```html
<nav class="tile-group" aria-label="Subjects">
  <a class="tile" href="/music">
    <span class="tile-media" aria-hidden="true"><img src="music.svg" alt="" /></span>
    <span class="tile-label">Music</span>
  </a>
  <a class="tile" href="/garden">
    <span class="tile-media" aria-hidden="true"><img src="garden.svg" alt="" /></span>
    <span class="tile-label">Garden</span>
  </a>
</nav>
```

[Try it in the playground](../../examples/documentation/playground.html?component=tile), with every color, size, and
look.

## Classes

Element: an `<a>` or a `<button>` holding a picture and a label, or a `<label>` around a radio button or checkbox for a
choice. JavaScript: none.

| Class | Meaning |
|---|---|
| `tile` | Base class. Without a color it is a plain surface, as a card is |
| `tile-primary`, `tile-secondary`, `tile-accent`, `tile-neutral`, `tile-info`, `tile-success`, `tile-warning`, `tile-error` | Fills the tile with the color, and its ring when chosen |
| `tile-xs`, `tile-sm`, `tile-md`, `tile-lg`, `tile-xl` | Size, from 4.5rem to 11rem a side; `md` (7.5rem) is the default |
| `tile-soft` | A light wash of the color, with the picture in the color |
| `tile-outline` | A line in the color instead of a fill |
| `tile-media` | The picture: an `<img>`, an SVG or an [icon](icon.md), as big as the tile's media size |
| `tile-label` | The label under the picture. It wraps when it is long |
| `tile-group` | A row of tiles that wraps. Use it on a `<nav>`, a `<div>`, or a `<fieldset>` for a choice |

## A choice

Put a radio button (one choice) or a checkbox (several) inside a `<label class="tile">`. It covers the tile, takes the
clicks and the focus, stays invisible, and a form sends it. The chosen tile gets a ring in its color, or without one
in the color of its picture, primary unless you set it. A link to the page you are on takes `aria-current="page"`, and a `<button>` that stays on takes
`aria-pressed="true"`; both show the ring too.

```html
<fieldset class="tile-group">
  <legend>Level</legend>
  <label class="tile"><input type="radio" name="level" value="easy" checked />
    <span class="tile-media" aria-hidden="true">…</span><span class="tile-label">Easy</span></label>
  <label class="tile"><input type="radio" name="level" value="hard" />
    <span class="tile-media" aria-hidden="true">…</span><span class="tile-label">Hard</span></label>
</fieldset>
```

## How it moves

| Moment | What you see |
|---|---|
| Hover | It darkens a little, fast |
| Press | It squeezes to 97% and springs back (`snappy` spring) |
| Chosen | The ring appears around it, fast |

With reduced motion the colors still change, but it doesn't squeeze. Design languages give it their own feel:
Neumorphism sinks a pressed or chosen tile into the page inside its ring, and Clay makes it a puffy pastel square that squashes.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-tile-color` | none | The fill, and the ring when chosen |
| `--ab-tile-size` | 7.5rem | The side of the square; a long label makes it taller |
| `--ab-tile-media-size` | 2.75rem | The side of the picture |
| `--ab-tile-radius` | the container radius | The corners |
| `--ab-tile-bg`, `--ab-tile-fg`, `--ab-tile-border`, `--ab-tile-shadow` | the surface's | The fill, text, line and shadow |
| `--ab-tile-media-color` | primary | The color of an icon in the picture, and the ring of a chosen tile without a color |
| `--ab-tile-content` | the color's text color | The text and the picture on a colored tile |
| `--ab-tile-padding`, `--ab-tile-gap` | 0.75rem and `--ab-gap-related` (8px) at md | The space inside the tile, and between the picture and the label |
| `--ab-tile-font-size` | the small text size | The label |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-tile-depth`, `--ab-tile-face`, `--ab-tile-ink-shadow`, `--ab-tile-motion`, `--ab-tile-origin`, `--ab-tile-transform`, `--ab-tile-translate` | Unset | The tile: its shadow, painted face, letter shadow, motion, transform origin, transform and shift |
| `--ab-tile-outline-depth` | Unset | The outline: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Keep the label short, one or two words. | Put a paragraph in a tile. A [card](card.md) holds content to read. |
| Use the same kind of picture on every tile of a group. | Mix photos, icons and emoji in one group. |

## Accessibility

- The label is the tile's name. Hide a decorative picture with `aria-hidden="true"` on `tile-media` or `alt=""`.
- A tile that does something on the page is a `<button>`; one that goes somewhere is an `<a>`.
- The focus ring goes around the whole tile, also when the input inside has the focus.
- In forced colors the tile keeps a line, and the chosen tile a ring in the system's highlight color.

## Direction

Tiles in a group start at the inline start and wrap, so they run from the right in right-to-left pages. The picture and
the label are centred, so a tile itself looks the same both ways.

## Standard and glass

A tile has no glass material of its own: in glass appearance it keeps the container colors of the appearance, as in
Standard, so its picture and label stay easy to read. Design languages give it their own look.
