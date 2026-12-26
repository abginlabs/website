---
id: "screen"
route: "/docs/components/screen/"
title: "Screen"
description: "The screens of an app in one page, and the way it moves between them, as on iPhone. Tap a message and its screen slides in from the side over the inbox. Go back and it slides away again. Swipe from the left edge and it follows your finger. Tap a photo card and the card grows into its screen."
kind: "component"
category: "Components"
group: "Navigation"
order: 76
sourcePath: "docs/components/screen.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "screen"
optional: true
---
# Screen

The screens of an app in one page, and the way it moves between them, as on iPhone. Tap a message and its screen
slides in from the side over the inbox. Go back and it slides away again. Swipe from the left edge and it follows your
finger. Tap a photo card and the card grows into its screen.

**Any screen.** On a phone a screen fills the display. On a wide screen, put the screens in the main column of a
[shell](shell.md), next to a sidebar, and they slide inside that column. The swipe back needs a touch screen; with a
mouse, people use the back link or the browser's back button.

Import `@abgin/css/components/screen.css` or `abgin/components/screen.css` alongside the tokens and base stylesheet. It
works without a script. For the motion, mount `@abgin/ui/screen` on the document, or use `@abgin/ui/auto`, which loads
it when a page has a screen.

```html
<section class="screen" id="inbox" aria-labelledby="inbox-title">
  <header class="appbar">
    <h1 class="appbar-title" id="inbox-title">Inbox</h1>
  </header>
  <ul class="list">
    <li><a class="list-item" href="#lunch">Lunch on Friday</a></li>
  </ul>
</section>

<section class="screen" id="lunch" aria-labelledby="lunch-title">
  <header class="appbar">
    <div class="appbar-leading">
      <a class="btn btn-soft btn-circle screen-back" href="#inbox" aria-label="Inbox">
        <span class="icon icon-flip" data-icon="back" aria-hidden="true"></span>
      </a>
    </div>
    <h1 class="appbar-title" id="lunch-title">Lunch on Friday</h1>
  </header>
  <p>Are we still on for noon?</p>
</section>
```

[Try it in the playground](../../examples/documentation/playground.html?component=screen), with every color, size, and
look, and its code for HTML, React, and Vue.

```js
import { screen } from "@abgin/ui/screen";

screen.mount(document);
```

Each screen is a `<section class="screen">` with an `id`, and an ordinary link to `#that-id` opens it. Give each screen
its own [app bar](appbar.md), so the title and the back button move with it. A [tab bar](tabbar.md) goes outside the
screens and stays still while they move.

Don't put `hidden` on the screens. The stylesheet shows the first one, or the one the address names, such as
`inbox.html#lunch`.

## How you move

| You | What happens |
|---|---|
| Tap a link to a screen | It opens on top, and the address changes to `#its-id` |
| Tap the back link, or the browser's back button | The screen before comes back, scrolled where you left it |
| Swipe from the left edge | The screen follows your finger. Let go past half way, or flick, and you are back |
| Tap a link in a [tab bar](tabbar.md) or a [sidebar](sidebar.md) | The screen switches in place, without sliding |
| Tap a link to a screen you came through | It goes back to it, past the ones in between |

Without the script the links still work: the address picks the screen and the back button goes back, only without the
motion.

## A card that grows into its screen

Add `screen-zoom` to a card that opens a screen, or to the card around its link. The screen grows out of the card,
corners and all, and going back shrinks it into the same card. Use it for things that look like a preview of what they
open, such as a photo, an album, or a story.

```html
<a class="card screen-zoom" href="#trip">
  <img src="lisbon.jpg" alt="" />
  <div class="card-body"><h2 class="card-title">A weekend in Lisbon</h2></div>
</a>
```

## When the address was shared

A shared link can open a deep screen, such as `#lunch`, with nothing before it. Mark the back link with
`screen-back`: it then goes back to the inbox with the back motion instead of opening it as a new screen, and the swipe
from the edge goes there too. When there is a screen before it, `screen-back` changes nothing.

## Fill a screen as it opens

When a screen opens, it gets an `abgin:screen` event before it moves in. `event.detail.opener` is the link that
opened it, so one detail screen can show whichever item you tapped.

```js
document.getElementById("message").addEventListener("abgin:screen", (event) => {
  const link = event.detail.opener;
  if (link) showMessage(link.dataset.message);
});
```

`event.detail.direction` is `"forward"`, `"back"`, or `"switch"`. To open a screen from your own code, call
`openScreen(element)`, or `openScreen(element, card)` to grow it from a card. To go back, call `history.back()`.

## How it moves

| Moment | What you see |
|---|---|
| A screen opens | It slides in from the right over the one before it, which drifts a little to the left and darkens |
| You go back | The screen slides away to the right, and the one before it comes back to its place |
| You swipe from the edge | The screen follows your finger, and so does the one under it |
| You let go of a swipe | It glides the rest of the way, or back, as fast as you flicked it |
| A card opens its screen | The screen grows out of the card, with the card's corners, and the page behind it darkens |
| A tab bar link | The new screen fades in over the old one |

With reduced motion every change fades instead of sliding or growing. A swipe still follows your finger.

## Classes

| Class | Use |
|---|---|
| `screen` | One screen of the app: a `<section>` with an `id`. |
| `screen-back` | The link back to the screen before. It also tells the script where back is when a shared link opened the screen. |
| `screen-zoom` | A card that grows into the screen it opens. It gives a little under the finger first. |
| `screen-grouped` | A screen of grouped lists and cards, as a phone's settings are: a ground a step darker than the lists and cards on it, in light and in dark. A list or card inside a card or in something that opens over the screen keeps its own fill, and so does a style that fills its regions. |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-screen-background` | the page background | What fills a screen, so the one under it doesn't show through while they move |
| `--ab-screen-shadow` | a soft shadow | The shadow along the edge of a screen sliding in |
| `--ab-screen-parallax` | `30%` | How far the screen underneath drifts while the other one covers it |
| `--ab-screen-dim` | `0.88` | How bright the screen underneath gets once it is covered |

The motion follows the smooth spring of the theme, `--ab-spring-smooth-response`, and the fades the snappy one.

## Do and don't

| Do | Don't |
|---|---|
| Use screens to go deeper: a list that opens a detail. | Use screens to switch between tabs. Tabs change without a slide. |
| Give every screen after the first a Back link. | Nest so deep that people lose their way. Three levels is plenty. |

## Accessibility

- Every screen is a real part of the page, and the address names the one you see, so links, bookmarks, and the back
  button all work.
- When a screen opens, the focus moves to it, so a screen reader starts reading there. Name each screen with
  `aria-labelledby` on its title so the reader announces it. Going back, the focus returns to the link you came from.
- The screen you leave is hidden from screen readers and the keyboard, so Tab never lands on a screen you can't see.
- The swipe is a shortcut. Always give a screen a back link too.

## Direction

In right-to-left text everything mirrors: new screens come in from the left, and you swipe back from the right edge.
Set `dir` on the `<html>` element, or on the screens.

## Standard and glass

A screen has no surface of its own; it is the page. The app bars and the tab bar keep their look in each appearance,
and in Glass the tab bar stays frosted over the screens while they slide under it.
