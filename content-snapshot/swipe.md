---
id: "swipe"
route: "/docs/components/swipe/"
title: "Swipe actions"
description: "Swipe a row to the side and a few buttons appear behind it, as in Mail on iPhone: Flag and Delete at the end, Unread at the start. Use it for quick actions on items in a list, such as messages, saved places, or paired devices."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 64
sourcePath: "docs/components/swipe.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "swipe"
optional: true
---
# Swipe actions

Swipe a row to the side and a few buttons appear behind it, as in Mail on iPhone: Flag and Delete at the end, Unread
at the start. Use it for quick actions on items in a list, such as messages, saved places, or paired devices.

**Best on phones.** A mouse can drag a row too, but few people think to try, so on a desktop offer the same actions
another way as well, such as in a [context menu](context-menu.md).

Import `@abgin/css/components/swipe.css` or `abgin/components/swipe.css` alongside the tokens and base stylesheet. It
works without a script. For a mouse drag and the rest of what a phone does, mount `@abgin/ui/swipe`, or use
`@abgin/ui/auto`, which loads it when a page has a swipe row.

```html
<ul class="list" aria-label="Inbox">
  <li class="swipe">
    <a class="list-item" href="/mail/1">
      <span class="list-content">
        <span class="list-title">Lunch on Friday</span>
        <span class="list-subtitle">Are we still on for noon?</span>
      </span>
    </a>
    <div class="swipe-actions">
      <button class="btn btn-warning" type="button">Flag</button>
      <button class="btn btn-error" type="button">Delete</button>
    </div>
  </li>
</ul>
```

[Try it in the playground](../../examples/documentation/playground.html?component=swipe), with every color, size, and
look, and its code for HTML, React, and Vue.

```js
import { swipe } from "@abgin/ui/swipe";

for (const element of document.querySelectorAll(".swipe")) swipe.mount(element);
```

The row is the first element that isn't `swipe-actions`. It can be anything: a link, a button, a label with a toggle,
or a plain `div`. The actions are ordinary buttons, so each one takes its own color, such as `btn-error` for Delete.

## How you open it

The swipe row scrolls sideways and snaps, so it opens the way a finger expects without any script:

- **Finger:** swipe the row toward the start. Let go past a little of the actions and they stay open.
- **Trackpad:** scroll sideways with two fingers.
- **Keyboard:** Tab from the row to its actions. The row slides open to show the button that has focus.

With `@abgin/ui/swipe` you can also drag the row with a mouse. Past a third of the actions, they open; drag back and
they close.

## Actions at the start

Put a `swipe-actions` before the row, and its buttons appear when you swipe the other way. A row can have both.

```html
<li class="swipe">
  <div class="swipe-actions">
    <button class="btn btn-primary" type="button">Unread</button>
  </div>
  <a class="list-item" href="/mail/2">…</a>
  <div class="swipe-actions">
    <button class="btn btn-error" type="button">Delete</button>
  </div>
</li>
```

The row needs to start in the middle, between its two sets of actions. Most browsers do that with the stylesheet
alone. In a browser that can't, the actions at the start stay hidden until the script is mounted.

## What the script adds

- A mouse can drag the row.
- One row is open at a time. Opening another one closes the first.
- A tap on the open row closes it instead of following its link. So does a tap anywhere else.
- Pressing an action does its work, and the row closes behind it.
- Escape closes the row and puts focus back on it. Tabbing away closes it too.

To open or close a row from your own code, call `openSwipe(row, "end")`, `openSwipe(row, "start")`, or
`closeSwipe(row)`. While a row is open it has `data-abgin-swipe="open"`.

## Classes

| Class | Use |
|---|---|
| `swipe` | The row that slides, usually an `<li>` in a [list](list.md). |
| `swipe-actions` | The buttons behind the row. After the row they show at the end, before it at the start. |

## How it moves

| Moment | What you see |
|---|---|
| You swipe the row | It follows your finger and the actions slide in beside it |
| You let go | It snaps open or back, with the browser's own scroll physics |
| You let go of a mouse drag | It glides open or back |
| You press an action | The button sinks a little, then the row slides closed |

With reduced motion the script moves the row at once. A finger still moves it, because it follows the finger.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-swipe-action-size` | `4.5rem` | The narrowest an action gets |
| `--ab-swipe-gap` | `--ab-gap-related` (8px) | The space between the actions |
| `--ab-swipe-padding` | `8px` | The space around the actions, inside the row |
| `--ab-swipe-radius` | pill | The corners of the actions |
| `--ab-swipe-text` | footnote size | The size of the action labels |

## Do and don't

| Do | Don't |
|---|---|
| Use swipe actions for quick, common actions on rows, like archive or delete. | Make swiping the only way. Offer the same actions in a menu or on the detail screen. |
| Put the destructive action at the far end, in red. | Put more than three actions on one side. |

## Accessibility

- The actions are real buttons in the page, after the row. Tab, screen readers, and voice control reach them without
  any swiping.
- Give an action that only shows an icon an `aria-label`, such as "Delete".
- Swiping is a shortcut. If an action matters, such as Delete, offer it somewhere else as well, for example on the
  screen the row opens.

## Direction

In right-to-left text the actions at the end are on the left, and you swipe the row to the right to show them. The
script follows the same direction.

## Standard and glass

The actions are buttons, so they look like buttons in each appearance: solid in Standard and glass with
`data-style="glass"`. The row itself keeps the look of its list.

## Disabled

Disable an action that can't be used right now. It fades, and the row still opens to show it.

```html
<button class="btn btn-warning" type="button" disabled>Flag</button>
```
