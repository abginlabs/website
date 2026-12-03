---
id: "list"
route: "/docs/components/list/"
title: "Grouped list"
description: "A grouped list is the screen you know from iPhone Settings: rows in a rounded card, a colored icon at the start of each row, a value and a chevron at the end, and thin separators that start where the text starts. Use it for settings, account pages, and any menu of places to go."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 40
sourcePath: "docs/components/list.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
componentId: "list"
optional: true
---
# Grouped list

A grouped list is the screen you know from iPhone Settings: rows in a rounded card, a colored icon at the start of
each row, a value and a chevron at the end, and thin separators that start where the text starts. Use it for
settings, account pages, and any menu of places to go.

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
    <span class="list-trailing"><input class="toggle toggle-success" type="checkbox" role="switch" /></span>
  </label>
</li>
```

## Pick one

For a choice such as a theme, give each row a radio with `.list-check`. The chosen row shows a checkmark, as iOS does.
Name the group with `role="radiogroup"` and `aria-labelledby`.

```html
<h2 id="theme" class="list-header">Theme</h2>
<ul class="list" role="radiogroup" aria-labelledby="theme">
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
```

Use checkboxes instead of radios to let people pick more than one.

## Icon tiles

`.list-leading` is the small rounded square at the start of a row. It takes any icon from your set and draws it in
white. Set its color per row with `--ab-list-leading-bg`, or put a picture in it for a person or an album:

```html
<span class="list-leading"><img src="/ava.jpg" alt="" /></span>
```

When a row has a tile, its separator starts after the tile, so the tiles read as one column.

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

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-list-bg` | a soft gray from the text color | The fill of the card |
| `--ab-list-radius` | `1.625rem` | The corners of the card |
| `--ab-list-row-height` | `3.25rem` | The least height of a row |
| `--ab-list-padding` | `1rem` | The space at the start and end of a row |
| `--ab-list-separator` | a faint line from the text color | The separators |
| `--ab-list-pressed` | a faint shade from the text color | The fill of a pressed row |
| `--ab-list-leading-bg`, `--ab-list-leading-color` | primary | The tile and its icon |
| `--ab-list-leading-size`, `--ab-list-leading-radius` | `1.875rem`, `0.5rem` | The size and corners of the tile |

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

## Accessibility

- A row is one link, button, or label, so people reach it with one Tab and screen readers read it as one thing.
- Hide the chevron from screen readers with `aria-hidden="true"`. The link already says where it goes.
- Name a list of choices with `role="radiogroup"` and `aria-labelledby`, and a list of places with `aria-label` when
  it has no header.
- With increased contrast the card gets an outline and the separators get stronger.

## Direction

Tiles are at the start and values at the end, so they swap sides in right-to-left pages. The chevron points the
other way too.

## Standard and glass

Lists are content, so they stay solid in both appearances, as iOS keeps its settings rows solid. Put them under a
glass [App bar](appbar.md) and the content scrolls under the bar.
