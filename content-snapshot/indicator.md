---
id: "indicator"
route: "/docs/components/indicator/"
title: "Indicator"
description: "Use an indicator to show that something is waiting: a count or a dot on the corner of an icon, a tab, or an avatar, like the red count on an app icon or the green dot of someone who is online on iPhone."
kind: "component"
category: "Components"
group: "Feedback"
order: 84
sourcePath: "docs/components/indicator.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "indicator"
optional: true
---
# Indicator

Use an indicator to show that something is waiting: a count or a dot on the corner of an icon, a tab, or an avatar,
like the red count on an app icon or the green dot of someone who is online on iPhone.

**Any screen.**

```html
<span class="indicator">
  <button type="button" class="btn btn-square" aria-label="Inbox, 3 unread">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">…</svg>
  </button>
  <span class="indicator-item" aria-hidden="true">3</span>
</span>

<span class="indicator indicator-circle indicator-bottom indicator-success">
  <span class="avatar" role="img" aria-label="Mina Rahimi, online">MR</span>
  <span class="indicator-item" aria-hidden="true"></span>
</span>
```

[Try it in the playground](../../examples/documentation/playground.html?component=indicator), with every color, size,
and look, and its code for HTML, React, and Vue.

The [task feedback example](../../examples/documentation/feedback.html#indicator) puts a count on an inbox button and
a dot on the avatar of someone who is online.

## Classes

Element: a `<span>` around the thing it marks, with a count or a dot. JavaScript: none.

| Class | Meaning |
|---|---|
| `indicator` | Base class, around the thing it marks |
| `indicator-item` | The count or the dot. With text it is a capsule; empty, it is a dot |
| `indicator-primary`, `indicator-secondary`, `indicator-accent`, `indicator-neutral`, `indicator-info`, `indicator-success`, `indicator-warning`, `indicator-error` | Color; `error` is the default, red as on iOS |
| `indicator-xs`, `indicator-sm`, `indicator-md`, `indicator-lg`, `indicator-xl` | Size; `md` is the default, a 20 px count and a 10 px dot |
| `indicator-circle` | For a round thing, such as an avatar: the item moves in from the corner onto the edge |
| `indicator-bottom` | At the bottom corner instead of the top |
| `indicator-start` | At the start corner instead of the end |

The middle of the item sits on the corner. A longer count, such as `99+`, grows toward the start, so it stays on the
thing it marks. Use `indicator-bottom indicator-success` on an avatar for someone who is online.

## How it moves

| Moment | What you see |
|---|---|
| It appears | It pops in from nothing on the `snappy` spring, when it is added or loses `hidden` |
| The count changes | The number changes at once |

With reduced motion it appears at once.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-indicator-color` | error | The fill |
| `--ab-indicator-content` | error content | The text of a count |
| `--ab-indicator-size` | `1.25rem` | How tall a count is |
| `--ab-indicator-dot` | half the size | How big a dot is |
| `--ab-indicator-inset` | `0%`, `14.6%` with `indicator-circle` | How far in from the corner the middle of the item sits |
| `--ab-indicator-ring` | `--ab-color-base-100` | The ring around the item that parts it from what it marks. Set it to the color behind, or `transparent` on glass |
| `--ab-indicator-ring-width` | `--ab-border-width-strong` | How thick that ring is |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-indicator-depth`, `--ab-indicator-edge`, `--ab-indicator-face` | Unset | The indicator: its shadow, outline and painted face |
| `--ab-indicator-item-depth`, `--ab-indicator-item-face`, `--ab-indicator-item-fill` | Unset | The item: its shadow, painted face and fill color |

## Do and don't

| Do | Don't |
|---|---|
| Use it for a count, or a dot that means "new" or "online". | Put an indicator on everything. It stops meaning anything. |
| Cap a long count, such as "99+". | Let the dot speak alone. Give screen readers the words, like "3 unread". |
| Clear it once people have seen what it points to. | Use the error color for good news. |

## Accessibility

- The item is a picture of the news. Put the news in the name of what it marks, such as "Inbox, 3 unread" or "Mina
  Rahimi, online", and hide the item with `aria-hidden="true"`. Change the name when the count changes.
- When the count matters as it happens, also say it in a `role="status"` message.
- The item never takes a press: the thing under it does.
- In forced colors the item is the highlight color, with a ring in the page color.

## Direction

Right to left, the end corner is on the left, so the item sits at the top left, and a longer count grows to the right.

## Standard and glass

The indicator has no surface of its own and looks the same in both appearances. On a glass bar, set
`--ab-indicator-ring` to `transparent`, since the page color would show as a ring.

## Disabled

An indicator has no disabled state. The thing it marks has its own.

## Unsupported

Variants. A count with a number over 99 is yours to shorten, such as `99+`.

## Limits

The item sits outside the box of what it marks, so leave room around it, or it can overlap a neighbor or be cut by a
parent with `overflow: hidden`.
