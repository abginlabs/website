---
id: "refresh"
route: "/docs/components/refresh/"
title: "Pull to refresh"
description: "Use pull to refresh at the top of a list that gets new things from somewhere else, such as an inbox, a feed, or the trips of a travel app. People pull the list down, a spinner turns above it, and the list moves back up with what's new, as in Mail on iPhone."
kind: "component"
category: "Components"
group: "Feedback"
order: 86
sourcePath: "docs/components/refresh.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "refresh"
optional: true
---
# Pull to refresh

Use pull to refresh at the top of a list that gets new things from somewhere else, such as an inbox, a feed, or the
trips of a travel app. People pull the list down, a spinner turns above it, and the list moves back up with what's
new, as in Mail on iPhone.

**Best on phones.** It is a gesture for a finger. On a computer, and for people who use a keyboard or a screen reader,
add a Refresh button that does the same, or check for new things by themselves when the page opens.

```html
<div class="refresh" id="inbox">
  <div class="refresh-indicator" aria-hidden="true"></div>
  <ul class="list">
    …
  </ul>
</div>
```

```js
import { refresh } from "@abgin/ui/refresh";

const inbox = document.querySelector("#inbox");
refresh.mount(inbox);
inbox.addEventListener("abgin:refresh", (event) => {
  event.detail.waitUntil(loadNewMail());
});
```

[Try it in the playground](../../examples/documentation/playground.html?component=refresh) on a phone-wide screen,
and see its code for HTML, React, and Vue.

The [screens example](../../examples/documentation/screens.html#trips) checks for new trips when you pull the Trips
screen down, or press Check now.

## Classes

Element: a `<div>` around the content at the top of something that scrolls, or of the page. JavaScript: optional,
`@abgin/ui/refresh`, which `@abgin/ui/auto` mounts on every `refresh`.

| Class | Meaning |
|---|---|
| `refresh` | Base class, on the content that moves down when pulled |
| `refresh-indicator` | The spinner. It waits above the content, in the middle of the space that opens |

## Updating

While the area has `aria-busy="true"`, it is updating: the content makes room and the spinner turns. Set
`aria-busy="false"`, or remove it, and the content moves back up. This works without the script, so a Refresh button
can show the same spinner:

```js
button.addEventListener("click", async () => {
  inbox.setAttribute("aria-busy", "true");
  await loadNewMail();
  inbox.setAttribute("aria-busy", "false");
});
```

## What the script adds

- At the top of the list, the content follows the finger down, a little less the further it goes, as on iPhone.
- The spokes of the spinner appear one by one as the pull goes on.
- Once the pull is far enough, the update starts with the finger still down: the script sets `aria-busy="true"` and
  sends an `abgin:refresh` event. Pass your work to `event.detail.waitUntil()` and the spinner turns until it is done,
  for at least a moment so it never flashes. Or set `aria-busy="false"` yourself.
- A pull that isn't far enough springs back.
- `startRefresh(element)` starts an update the way a pull does, for a Refresh button.

## How it moves

| Moment | What you see |
|---|---|
| Pull | The content follows the finger at once; the spinner fades in and its spokes appear |
| Update | The content settles a spinner's height down on a smooth spring, and the spinner turns |
| Done | The content springs back up and the spinner fades |

With reduced motion, the content moves without the spring and the spinner fades in and out instead of turning.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-refresh-height` | `3.5rem` | The room the spinner gets while it updates, and how far to pull to start |
| `--ab-refresh-size` | `1.75rem` | The size of the spinner |
| `--ab-refresh-color` | `--ab-color-muted` | The color of the spinner |
| `--ab-refresh-pull` | `0rem` | How far the finger has pulled the content down. The script sets it |
| `--ab-refresh-progress` | `0` | How far the pull is to the point where it updates, from 0 to 1. The script sets it |

## Do and don't

| Do | Don't |
|---|---|
| Use it for a list that gets new things from elsewhere, like mail or a feed. | Put it on a form or a settings page, where nothing new arrives. |
| Offer a Refresh button too, for a mouse, the keyboard, and screen readers. | Make the pull the only way to see what's new. |
| Say when it last updated, or what came in, once it is done. | Leave people guessing whether anything changed. |

## Accessibility

- The spinner is a picture (`aria-hidden="true"`). `aria-busy="true"` tells assistive technology that the content is
  updating.
- Say the outcome in words, in a status message such as "Updated just now" or "2 new trips", so a screen reader hears
  it.
- A Refresh button is the way for the keyboard and for screen readers, since they can't pull.
- In forced colors, the spinner takes the text color.

## Direction

The pull goes down in every language, and the spokes turn clockwise, as on iPhone in right-to-left languages too.

## Standard and glass

It looks the same in both appearances: a gray spinner over the page, with no surface of its own.

## Disabled

Don't mount the script, or remove `refresh`, where there is nothing to update. While it updates, a second pull does
nothing.

## Unsupported

Colors and sizes: the spinner is gray and one size, as on iOS; change it with the tokens. A pull from the bottom to
load more: load more as people scroll near the end instead.

## Limits

- The whole area moves while it updates, so keep fixed things, such as a floating action button, outside it.
- The script follows the finger with touch events, so a mouse or a trackpad can't pull. That's what the Refresh button
  is for.
- At the top of a page, the browser's own pull to reload stays off while the script follows the finger.
