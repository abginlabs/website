---
id: "list"
route: "/docs/components/list/"
title: "Grouped list"
description: "A grouped list is the screen you know from iPhone Settings: rows in a rounded card, a colored icon at the start of each row, a value and a chevron at the end, and thin separators that start where the text starts. Use it for settings, account pages, and any menu of places to go."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 57
sourcePath: "docs/components/list.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "list"
optional: true
---
# Grouped list

A grouped list is the screen you know from iPhone Settings: rows in a rounded card, a colored icon at the start of
each row, a value and a chevron at the end, and thin separators that start where the text starts. Use it for
settings, account pages, and any menu of places to go.

**Any screen.**

Import `@abgin/css/components/list.css` or `abgin/components/list.css` alongside the tokens and base stylesheet.

```html
<ul class="list">
  <li>
    <a class="list-item" href="/settings/wifi">
      <span class="list-leading"><svg>…</svg></span>
      <span class="list-content"><span class="list-title">Wi-Fi</span></span>
      <span class="list-trailing">Home</span>
      <span class="list-chevron" aria-hidden="true"></span>
    </a>
  </li>
  <li>
    <a class="list-item" href="/settings/notifications">
      <span class="list-leading"><svg>…</svg></span>
      <span class="list-content"><span class="list-title">Notifications</span></span>
      <span class="list-chevron" aria-hidden="true"></span>
    </a>
  </li>
</ul>
```

[Try it in the playground](../../examples/documentation/playground.html?component=list), with every color, size, and
look, and its code for HTML, React, and Vue.

Each row is a `.list-item`. Make it an `<a>` when it opens another page, a `<button>` when it does something on the
spot, and a `<label>` when it holds a switch or a choice. Those rows darken when pressed, as on iOS. A row that only
shows a value can be any element.

## Sections

Put a header above a list and a note under it with `.list-section`. The header and the note line up with the text in
the rows.

```html
<section class="list-section" aria-labelledby="connect">
  <h2 id="connect" class="list-header">Connections</h2>
  <ul class="list">…</ul>
  <p class="list-footer">Turn off Wi-Fi and Bluetooth to save battery.</p>
</section>
```

Sections that follow each other are spaced like iOS Settings.

## Switches

Put a [Toggle](toggle.md) in the trailing part of a `<label class="list-item">`. A tap anywhere on the row flips it.

```html
<li>
  <label class="list-item">
    <span class="list-leading" style="--ab-list-leading-bg: orange"><svg>…</svg></span>
    <span class="list-content"><span class="list-title">Airplane mode</span></span>
    <span class="list-trailing"><input class="toggle toggle-success" type="checkbox" role="switch" switch /></span>
  </label>
</li>
```

## Pick one

For a choice such as a theme, give each row a radio with `.list-check`. The chosen row shows a checkmark, as iOS does.
Name the group with `role="radiogroup"` and `aria-labelledby` on the section around the list. On the `<ul>` itself the role
would take the place of the list, and its rows would belong to nothing.

```html
<section class="list-section" role="radiogroup" aria-labelledby="theme">
  <h2 id="theme" class="list-header">Theme</h2>
  <ul class="list">
    <li>
      <label class="list-item">
        <span class="list-content"><span class="list-title">Light</span></span>
        <input class="list-check" type="radio" name="theme" value="light" />
      </label>
    </li>
    <li>
      <label class="list-item">
        <span class="list-content"><span class="list-title">Dark</span></span>
        <input class="list-check" type="radio" name="theme" value="dark" checked />
      </label>
    </li>
  </ul>
</section>
```

Use checkboxes instead of radios to let people pick more than one.

## Icon tiles

`.list-leading` is the small rounded square at the start of a row. It takes any icon from your set and draws it in
white. Set its color per row with `--ab-list-leading-bg`, or put a picture in it for a person or an album:

```html
<span class="list-leading"><img src="/ava.jpg" alt="" /></span>
```

For a person, put an [avatar](avatar.md) in the tile instead. The tile then draws nothing of its own: the avatar
takes the size of the tile with its own circle and color, and an [indicator](indicator.md) on it can show a dot
without being cut off.

```html
<span class="list-leading"><span class="avatar avatar-primary" aria-hidden="true">MR</span></span>
```

When a row has a tile, its separator starts after the tile, so the tiles read as one column. A row without one in the
same list keeps the room, so every title starts on one edge.

## Plain lists

`list-plain` drops the card: the rows run edge to edge on the page, like a list of messages.

## Classes

| Class | Use |
|---|---|
| `list` | The card that holds the rows. Use it on a `<ul>` or `<ol>`. |
| `list-item` | A row: an `<a>`, `<button>` or `<label>`, or any element that only shows something. |
| `list-leading` | The icon tile at the start of a row. |
| `list-content` | The text of a row. It takes the room that is left. |
| `list-title` | The main line. It ends with an ellipsis when it does not fit. |
| `list-subtitle` | A smaller, muted line under the title. |
| `list-trailing` | A value, a switch, or a badge at the end of the row. |
| `list-chevron` | The arrow that says the row opens another page. It is drawn in CSS, so you need no icon for it. |
| `list-check` | A radio or checkbox drawn as a checkmark. |
| `list-section` | Groups a header, a list, and a footer. |
| `list-header` | The title above a list. |
| `list-footer` | A note under a list. |
| `list-plain` | Rows without the card behind them. |
| `list-xs`, `list-sm`, `list-md`, `list-lg`, `list-xl` | Row density, as on iOS: row height, icon tile, and text size. `md` is the default, and its text takes the size of the text around it. |

## How it moves

| Moment | What you see |
|---|---|
| Press a row that acts | The row darkens at once, and lets go softly when you lift your finger |
| Hover a row that acts | It tints a little |
| Keyboard focus | A focus ring fades in |
| Disabled | Faded, no press |

A switch or a check in a row moves the way the [toggle](toggle.md) and the [checkbox](checkbox.md) do.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-list-bg` | a soft gray from the text color | The fill of the card |
| `--ab-list-radius` | `--ab-radius-container` × 1.625, at most `40px` | The corners of the card. They follow the theme and the shape dial, and small lists are less round |
| `--ab-list-row-height` | `3.25rem` | The least height of a row |
| `--ab-list-padding` | `1rem` | The space at the start and end of a row. It grows with very round corners ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-list-separator` | `--ab-color-separator` | The separators |
| `--ab-list-pressed` | a faint shade from the text color | The fill of a pressed row |
| `--ab-list-leading-bg`, `--ab-list-leading-color` | primary | The tile and its icon |
| `--ab-list-leading-size`, `--ab-list-leading-radius` | `1.875rem`, `0.5rem` times the shape dial | The size and corners of the tile |
| `--ab-list-row-padding` | `0.625rem` | The space above and below the text of a row |
| `--ab-list-gap` | `--ab-gap-related` (8px) | The space between the tile and the text |
| `--ab-list-font-size` | the size of the text around it | The size of the text. `list-xs` and `list-sm` make it smaller |

For the exact iOS look, make the page gray and the cards white in light, and the page the darkest with the cards a
step lighter in dark:

```css
body {
  background: light-dark(color-mix(in oklab, var(--ab-color-base-content) 6%, var(--ab-color-base-100)), var(--ab-color-base-100));
}
.list {
  --ab-list-bg: light-dark(var(--ab-color-base-100), color-mix(in oklab, var(--ab-color-base-content) 9%, var(--ab-color-base-100)));
}
```

## Disabled

A row that can't be used right now takes `disabled` (a button row) or `aria-disabled="true"` (a link or label row). It
fades and ignores presses. A switch inside a row has its own `disabled`.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-list-leading-depth`, `--ab-list-leading-face`, `--ab-list-leading-filter` | Unset | The leading: its shadow, painted face and filter |

## Do and don't

| Do | Don't |
|---|---|
| Use grouped lists for settings and menus of places to go. | Use a list for rows of numbers to compare. A [table](table.md) fits that. |
| Keep a row to one line, with its value at the end. | Pack several buttons into a row. [Swipe actions](swipe.md) or a [context menu](context-menu.md) hold the rest. |
| Give every row of a group the same kind of leading tile. | Mix rows with and without tiles in one group. |

## Accessibility

- A row is one link, button, or label, so people reach it with one Tab and screen readers read it as one thing.
- Hide the chevron from screen readers with `aria-hidden="true"`. The link already says where it goes.
- Name a list of choices with `role="radiogroup"` and `aria-labelledby` on the section around it, and a list of places
  with `aria-label` when it has no header.
- With increased contrast the card gets an outline and the separators get stronger.

## Direction

Tiles are at the start and values at the end, so they swap sides in right-to-left pages. The chevron points the
other way too.

## Standard and glass

Lists are content, so they stay solid in both appearances, as iOS keeps its settings rows solid. Put them under a
glass [App bar](appbar.md) and the content scrolls under the bar.
