---
id: "page-control"
route: "/docs/components/page-control/"
title: "Page control"
description: "The row of dots under pages you swipe through, like the screenshots of an app in the App Store or the welcome screens of a new app. Each dot is a page, and the bright one is the page on show. Use it with a row of a few pages that scrolls sideways. For pages of search results, use pagination; for sections of one page, tabs."
kind: "component"
category: "Components"
group: "Navigation"
order: 73
sourcePath: "docs/components/page-control.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "page-control"
optional: true
---
# Page control

The row of dots under pages you swipe through, like the screenshots of an app in the App Store or the welcome screens
of a new app. Each dot is a page, and the bright one is the page on show. Use it with a row of a few pages that scrolls
sideways. For pages of search results, use [pagination](pagination.md); for sections of one page, [tabs](tabs.md).

**Best on phones.** People swipe the pages with a finger. On a desktop, a mouse can't swipe, so add buttons to go back
and on, or show the pages side by side when there is room.

Import `@abgin/css/components/page-control.css` or `abgin/components/page-control.css` alongside the tokens and base
stylesheet. It works without a script. To light the right dot as the pages scroll, mount `@abgin/ui/page-control`, or
use `@abgin/ui/auto`, which loads it when a page has a page control.

```html
<div id="screenshots" aria-label="Screenshots">
  <img id="shot-1" src="today.png" alt="The Today screen" />
  <img id="shot-2" src="search.png" alt="Search results" />
  <img id="shot-3" src="settings.png" alt="The settings" />
</div>
<nav class="page-control" aria-label="Screenshots">
  <a class="page-control-dot" href="#shot-1" aria-label="Screenshot 1 of 3" aria-current="true"></a>
  <a class="page-control-dot" href="#shot-2" aria-label="Screenshot 2 of 3"></a>
  <a class="page-control-dot" href="#shot-3" aria-label="Screenshot 3 of 3"></a>
</nav>
```

[Try it in the playground](../../examples/documentation/playground.html?component=page-control), with every color, size,
and look, and its code for HTML, React, and Vue.

The pages are yours: any row that scrolls sideways and snaps, with one page per child. For example:

```css
#screenshots {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
#screenshots > * {
  flex: 0 0 100%;
  scroll-snap-align: center;
}
```

```js
import { pageControl } from "@abgin/ui/page-control";

for (const element of document.querySelectorAll(".page-control")) pageControl.mount(element);
```

Each dot is a link to the `id` of its page, so without the script a click still scrolls the row there. Mark the first
dot with `aria-current="true"`, so the page control starts right.

## What the script adds

- As you swipe, the dot of the page on show lights up.
- A click on a dot glides the row to its page and lights the dot at once, without changing the address of the page or
  scrolling the page itself.
- The dots are one Tab stop. The left and right arrow keys go to the page before or after, and Home and End to the
  first and the last.
- With more dots than fit, nine at most as on iOS, the row of dots keeps the lit one in the middle.

## Classes

| Class | Use |
|---|---|
| `page-control` | The `<nav>` around the dots. |
| `page-control-dot` | A dot: a link to its page. |
| `page-control-primary`, `page-control-secondary`, `page-control-accent`, `page-control-neutral`, `page-control-info`, `page-control-success`, `page-control-warning`, `page-control-error` | The color of the dots. Without one they have the color of the text, as on iOS. |

Over a photo, set the color of the text on the page control, such as `color: white`, and the dots follow.

## How it moves

| Moment | What you see |
|---|---|
| You swipe to another page | The new dot brightens as the old one dims |
| You click a dot | The dot lights at once and the row glides to its page |
| You press a dot | It grows a little, then springs back |
| The dots don't all fit | The row of dots slides along with the lit one, and the dots near its ends shrink |

With reduced motion the row jumps to the page and nothing grows. The dots shrink toward the ends only where the browser
can link an animation to scrolling, such as Chrome, Edge, and Safari 26.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-page-control-dot` | `0.5rem` | The size of a dot |
| `--ab-page-control-gap` | `--ab-gap-related` (8px) | The space between dots |
| `--ab-page-control-target` | `1.5rem` | How tall the target of a dot is |
| `--ab-page-control-max` | `9` | How many dots show at most |
| `--ab-page-control-dim` | `0.3` | How bright the other dots are |
| `--ab-page-control-edge` | `0.5` | How small the dots at the ends of a long row get |
| `--ab-page-control-color` | none, so the text color | The color of the dots. The color classes set it |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-page-control-depth`, `--ab-page-control-fill`, `--ab-page-control-margin-block`, `--ab-page-control-padding-block`, `--ab-page-control-padding-inline`, `--ab-page-control-radius` | Unset | The page control: its shadow, fill color, space above and below, inner space above and below, inner space at the sides and corners |
| `--ab-page-control-dot-before-depth`, `--ab-page-control-dot-before-face`, `--ab-page-control-dot-before-inline-size` | Unset | The ::before part of the dot: its shadow, painted face and width |

## Do and don't

| Do | Don't |
|---|---|
| Use it under a few pages that people swipe through, like an introduction. | Use it for more than about ten pages. Nobody counts that many dots. |
| Let people swipe the pages, not only press the dots. | Use dots for the steps of a form. |

## Accessibility

- Name the `<nav>`, such as "Screenshots", and each dot with where it leads, such as "Screenshot 2 of 3". Screen readers
  hear the lit dot as current.
- Each dot is 8 px, but its target is 24 px tall and 16 px wide, so a finger or a mouse hits it easily.
- With the script, Tab stops once on the dots, at the lit one, and the arrow keys move along them.
- Give each page `role="group"` and a name, such as "2 of 3", so screen reader users know where they are in the row.
- With more contrast, the other dots are brighter. In forced colors the lit dot is the highlight color and larger.

## Direction

Right to left, the first dot is on the right, as the first page is, and the left arrow key goes to the next page.

## Standard and glass

The page control has no surface of its own: the dots sit on whatever is behind them, in both appearances. On glass,
such as a [sheet](sheet.md), they take the color of its text.

## Disabled

A page control has no disabled state. Leave out the dot of a page people can't open, along with the page.
