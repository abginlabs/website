---
id: "empty-state"
route: "/docs/components/empty-state/"
title: "Empty state"
description: "Use an empty state where a list, a search, or a screen has nothing to show yet, like \"No Results\" on iPhone. It says why the space is empty and what to do next, so an empty screen never looks broken."
kind: "component"
category: "Components"
group: "Feedback"
order: 83
sourcePath: "docs/components/empty-state.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "empty-state"
optional: true
---
# Empty state

Use an empty state where a list, a search, or a screen has nothing to show yet, like "No Results" on iPhone. It says
why the space is empty and what to do next, so an empty screen never looks broken.

**Any screen.**

```html
<div class="empty-state">
  <svg class="empty-state-icon" viewBox="0 0 24 24" aria-hidden="true">…</svg>
  <h2 class="empty-state-title">No results for “jazz”</h2>
  <p>Check the spelling or try a new search.</p>
  <div class="empty-state-actions">
    <button type="button" class="btn btn-soft btn-primary">Clear search</button>
  </div>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=empty-state), with every color, size,
and look, and its code for HTML, React, and Vue.

The [tab bar example](../../examples/documentation/tabbar.html#empty-state) shows it when a search finds no mixes, with
a button that clears the search.

## Classes

Element: a `<div>` in the place of the empty content, with a heading. JavaScript: none.

| Class | Meaning |
|---|---|
| `empty-state` | Base class. Everything inside is centered, one below the other |
| `empty-state-icon` | A big gray picture: an `<svg>`, an [icon](icon.md), or an image |
| `empty-state-title` | The short title, in the title 2 text style |
| `empty-state-actions` | A row of one or two buttons at the end |

Any other text, such as a `<p>`, is gray body text. Each line stays shorter than `--ab-empty-state-max`.

## Writing it

- Say what is empty and why in the title: "No messages", "No results for “jazz”".
- Say what to do in one line below it: "Messages you receive show up here."
- Offer a button only when there is one clear next step, such as **Clear search** or **New note**.

## How it moves

| Moment | What you see |
|---|---|
| It appears | It fades in (`--ab-duration-slow`), when it is added or loses `hidden` |

With reduced motion it appears at once.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-empty-state-icon` | `3.5rem` | The size of the picture |
| `--ab-empty-state-gap` | `--ab-gap-related` (8px) | The space between the parts |
| `--ab-empty-state-max` | `24rem` | The widest a line of text gets |
| `--ab-empty-state-min` | `auto` | The least height. Set it to `100%` to center it in the space of an empty list |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-empty-state-icon-box-sizing`, `--ab-empty-state-icon-depth`, `--ab-empty-state-icon-face`, `--ab-empty-state-icon-fill`, `--ab-empty-state-icon-filter`, `--ab-empty-state-icon-ink`, `--ab-empty-state-icon-padding`, `--ab-empty-state-icon-radius` | Unset | The icon: its box sizing, shadow, painted face, fill color, filter, letter color, inner space and corners |

## Do and don't

| Do | Don't |
|---|---|
| Say why it is empty and what to do: "No invoices yet. Create your first one." | Leave a blank space, or just "No data". |
| Offer one clear button that fixes it. | Use a big picture for a search with no results. Keep it short there. |

## Accessibility

- Make the title a heading at the right level for the page, so people can find it with the heading keys.
- Hide the picture with `aria-hidden="true"`: the title says it all.
- When it appears after something the person did, such as a search, put it in a `role="status"` region that is on the
  page from the start, so screen readers say the title. Don't announce one that is there when the page loads.
- In forced colors the picture is drawn in the gray text color.

## Direction

Everything is centered, so it looks the same in both directions. Each line takes its direction from its own first
letter, so an English title such as _No results for “jazz”_ reads right on a Persian page, and a Persian title reads
right on an English one.

## Standard and glass

An empty state has no surface of its own and looks the same in both appearances. On glass it takes the gray of the
text around it.

## Disabled

An empty state has no disabled state. Its button has its own.

## Unsupported

Colors and sizes: it stays quiet so its button stands out, and it takes the text styles of iOS. Give the button the
color instead.

## Limits

It doesn't know when a list is empty. Show it and hide it with the `hidden` attribute, or render it in its place.
