---
id: "carousel"
route: "/docs/components/carousel/"
title: "Carousel"
description: "Use a carousel for a row of things people browse sideways: featured apps, the photos of a product, the cards of a shelf such as \"Recently played\", or the welcome screens of a new app. The row scrolls and stops at each item, as on iPhone."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 48
sourcePath: "docs/components/carousel.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "carousel"
optional: true
---
# Carousel

Use a carousel for a row of things people browse sideways: featured apps, the photos of a product, the cards of a
shelf such as "Recently played", or the welcome screens of a new app. The row scrolls and stops at each item, as on
iPhone.

**Any screen.** On a phone, people swipe. On a computer, a trackpad scrolls the row sideways, and a mouse gets arrows at
its sides. Show only a few items this way: what people must see belongs in a list or a grid, not behind a swipe.

```html
<section class="carousel" aria-roledescription="carousel" aria-label="Featured">
  <div class="carousel-track" tabindex="0">
    <article class="carousel-item" role="group" aria-roledescription="slide" aria-label="1 of 3">…</article>
    <article class="carousel-item" role="group" aria-roledescription="slide" aria-label="2 of 3">…</article>
    <article class="carousel-item" role="group" aria-roledescription="slide" aria-label="3 of 3">…</article>
  </div>
  <button class="btn btn-soft btn-circle carousel-previous" type="button" aria-label="Previous"></button>
  <button class="btn btn-soft btn-circle carousel-next" type="button" aria-label="Next"></button>
</section>
```

```js
import { carousel } from "@abgin/ui/carousel";

carousel.mount(document.querySelector(".carousel"));
```

[Try it in the playground](../../examples/documentation/playground.html?component=carousel), with each option and look,
and its code for HTML, React, and Vue.

The [navigation example](../../examples/documentation/navigation.html#carousel) has a carousel of highlights, with
the buttons beside its title and a [page control](page-control.md) under it.

## Classes

Element: a `<section>` (or any element with `role="region"`) around a row of items and two buttons. JavaScript:
optional, `@abgin/ui/carousel`, which `@abgin/ui/auto` mounts on every `carousel`.

| Class | Meaning |
|---|---|
| `carousel` | Base class, on the element around everything |
| `carousel-track` | The row that scrolls, a `<div>` or a `<ul>`. Each child is an item |
| `carousel-item` | One item. It stops at the start of the track |
| `carousel-previous`, `carousel-next` | The buttons that go a page back and on, on a round [button](button.md): `btn btn-soft btn-circle`, or another look of the button. Right inside the carousel, they float at the sides of the track. Anywhere else inside it, such as beside a title, they sit where you put them |
| `carousel-center` | Each item stops in the middle of the track, with a little of the items beside it showing. Items are 80% of the track wide |

## How wide the items are

An item is as wide as the track, so one shows at a time. Make items narrower with `--ab-carousel-size`, and the next one
peeks in at the end, which tells people there is more:

```css
/* One item and a bit of the next */
.carousel {
  --ab-carousel-size: 85%;
}

/* A shelf: three items and a bit of the fourth */
.carousel {
  --ab-carousel-size: calc((100% - 3 * var(--ab-carousel-gap)) / 3.3);
}
```

To let the row run to the edges of the screen while the first item lines up with your text, as App Store shelves do,
give the carousel the page's side margin as `--ab-carousel-inset` and pull it out by the same amount:

```css
.carousel {
  --ab-carousel-inset: 1rem;
  margin-inline: -1rem;
}
```

A photo or a video right inside an item fills it, with the same corners.

## What the script adds

- The previous and next buttons show and work. Without the script they stay hidden, and a mouse gets a thin scroll bar
  instead.
- Next glides to the first item that does not fully show, so it comes first. Previous goes back as many items as fit.
- The button that can go no further turns off: floating over the items it fades out, and beside a title it dims.
  When every item fits, there are no buttons.
- Buttons right inside the carousel show while the pointer is over it or the keyboard is in it. A touch screen gets
  none, since a finger swipes.

## How it moves

| Moment | What you see |
|---|---|
| Swipe or scroll | The row follows the finger and stops at an item, as the browser scrolls |
| Previous or next | The row glides a page; the button gives way a little under the press |
| Point at the row | The floating buttons fade in. At either end, that end's button fades out |

Reduced motion makes the glide jump at once.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-carousel-size` | `100%` | The width of an item, as a share of the track or a length |
| `--ab-carousel-gap` | `--ab-gap-group` (16px) | The space between items |
| `--ab-carousel-inset` | `0rem` | The space before the first item and after the last; items stop this far from the edge |
| `--ab-carousel-radius` | `--ab-radius-container` | The corners of an item, and of a photo in it |
| `--ab-carousel-button-size` | `2.25rem` | The size of the previous and next buttons |
| `--ab-carousel-button-inset` | `0.75rem` | How far the floating buttons sit from the sides |
| `--ab-carousel-shadow` | `--ab-elevation-2` | The shadow under the buttons that float over the items |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-carousel-item-depth` | Unset | The item: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Let the next item peek in, so people know the row goes on. | Hide that there is more, with items that end exactly at the edge and no buttons. |
| Keep it to a handful of items, with "See all" for the rest. | Put the only way to reach something important in the fifth slide. |
| Leave the row still until people move it. | Turn the slides by themselves on a timer. |

## Accessibility

- The `<section>` with `aria-roledescription="carousel"` and a name tells a screen reader what it is. Name each item
  with its place, such as "2 of 5", and `aria-roledescription="slide"`.
- `tabindex="0"` on the track lets keyboard people reach it, and then the arrow keys scroll it, an item at a time. A
  track with links or buttons in its items needs no `tabindex`: Tab goes through them, and the row scrolls to each.
- Name the buttons for what they go to, such as "Next photo".
- The script keeps the buttons in the Tab order at the ends and marks the one that can go no further with
  `aria-disabled="true"`, so the focus never jumps away.
- Nothing moves by itself, so there is nothing to pause.
- In forced colors, the buttons get an edge and the chevron the button text color.

## Direction

On a right-to-left page the row starts at the right and runs left, the previous button sits at the right, and the
chevrons point the way the row goes.

## Standard and glass

The buttons are [buttons](button.md), so they take the look of buttons in every style: in Standard a light gray fill
with a soft shadow, in Glass small glass buttons floating over the items, as on iOS. The items are yours, so they look
the same in both.

## Disabled

A carousel has nothing to turn off. At either end, the button that can go no further turns off on its own.

## Unsupported

Colors and sizes: the items are yours, and keep their own. A vertical carousel: use a list that scrolls. Slides that
turn by themselves, and a row that loops from the last item back to the first.

## Limits

- The track clips what spills out of it above and below, such as the shadow of a card. Give the track `padding-block`
  if your items have one.
- The buttons right inside the carousel float over the edges of the items. That suits photos; for cards with text near
  their edges, put the buttons beside the title instead, as the navigation example does.
- The floating buttons are centered on the carousel's whole height, so keep a page control outside it.
- Without the script, a mouse without a trackpad scrolls the row with the scroll bar, or with Shift and the wheel.
