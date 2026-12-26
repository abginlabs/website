---
id: "tabbar"
route: "/docs/components/tabbar/"
title: "Tab bar"
description: "The tab bar is the main navigation of a phone app: three to five sections at the bottom of the screen, always in reach of your thumb. It floats over the content as a rounded capsule, and the current tab sits on a soft lens that slides over when people switch tabs. Search can live in its own round button beside it, and a small accessory, such as a mini player or a draft in progress, can sit above it."
kind: "component"
category: "Components"
group: "Navigation"
order: 79
sourcePath: "docs/components/tabbar.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "tabbar"
optional: true
---
# Tab bar

The tab bar is the main navigation of a phone app: three to five sections at the bottom of the screen, always in
reach of your thumb. It floats over the content as a rounded capsule, and the current tab sits on a soft lens that
slides over when people switch tabs. Search can live in its own round button beside it, and a small accessory, such
as a mini player or a draft in progress, can sit above it.

**Best on phones.** On wide screens, a [sidebar](sidebar.md) usually serves better.

Import `@abgin/css/components/tabbar.css` or `abgin/components/tabbar.css` alongside the tokens and base stylesheet,
and the [Icon](icon.md) stylesheet for the icons. For Glass, also import `@abgin/styles/glass/tabbar.css`.

```html
<div class="tabbar-dock tabbar-fixed" data-minimize="scroll">
  <nav class="tabbar" aria-label="Main">
    <a class="tabbar-item" href="/" aria-current="page">
      <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
      </svg>
      <span class="tabbar-label">Home</span>
    </a>
    <a class="tabbar-item" href="/library">
      <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M5 4h4v16H5zM11 4h4v16h-4zM17 5l3 1-3 14-3-1z" stroke="currentColor" stroke-width="1.5" />
      </svg>
      <span class="tabbar-label">Library</span>
      <span class="indicator-item tabbar-badge">3</span>
    </a>
  </nav>
  <a class="tabbar-search" href="/search" aria-label="Search">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 16l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    </svg>
  </a>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=tabbar), with every color, size, and
look, and its code for HTML, React, and Vue.

The example uses inline SVG so it works anywhere. In a real app, render the icons from your set with
[`@abgin/icons`](icon.md#use-the-icons-from-your-set).

## Shrink it while people read

On iOS the tab bar steps aside when you scroll down into content, and comes back as soon as you scroll up. To get
the same behavior, add `data-minimize="scroll"` to the dock and mount the behavior:

```js
import { tabbar } from "@abgin/ui/tabbar";

tabbar.mount(document.querySelector(".tabbar-dock"));
```

While it is minimized, the bar shows only the current tab as a small round button, and the accessory moves into the
row beside it. Tapping the small bar brings the other tabs back. Near the top of the page the bar always shows in
full. `@abgin/ui/auto` mounts the behavior for you.

The state is the `tabbar-minimized` class on the dock, so you can also set it yourself, for example while a video
plays. Listen for `abgin:tabbar` on the dock to react when it changes; `setMinimized(dock, force)` from the same
module changes it from code.

## Add an accessory

Put a `.tabbar-accessory` in the dock for something people come back to often but that is not a section of its own,
like the song that is playing. It sits above the bar, the full width of the dock, and joins the row when the bar is
minimized. Keep it to one line.

## Choose good tabs

- Use three to five tabs. Each one is a section of the app, not an action: "Library", not "Add book".
- Keep labels to one short word. They are small, and a long one is cut with an ellipsis.
- Use a badge for things that need attention, such as unread messages. The badge is an indicator,
  `<span class="indicator-item tabbar-badge">3</span>`: the tab bar only places it by the icon and sizes it, and the
  indicator draws it in every style. An empty one shows a dot.
- Put search in `.tabbar-search` when it covers the whole app.

## Placement

Without a modifier the dock sits where you put it in the page, centered, up to 30rem wide. Add `tabbar-fixed` to pin
it to the bottom of the screen with room for the home indicator on phones. Give your content enough bottom padding
that the last item can scroll clear of the bar.

On wide screens, a [Sidebar](sidebar.md) usually serves better. The [Application shell](shell.md) can show the
sidebar on large screens and you can show the tab bar only on small ones with a media query.

## Classes

| Class | Use |
|---|---|
| `tabbar-dock` | Holds the bar, the search button, and the accessory. |
| `tabbar` | The capsule. Use it on a `<nav>` with an `aria-label`. |
| `tabbar-item` | A tab: a link with an icon and a `.tabbar-label`. Mark the current one with `aria-current="page"`. |
| `tabbar-label` | The name of the tab. |
| `tabbar-badge` | Places an `indicator-item` by the icon, as a count or a dot. |
| `tabbar-search` | The round search button beside the bar. |
| `tabbar-accessory` | A small capsule above the bar. |
| `tabbar-fixed` | Pins the dock to the bottom of the screen. |
| `tabbar-minimized` | The minimized state. |
| `tabbar-primary`, `tabbar-secondary`, `tabbar-accent`, `tabbar-neutral`, `tabbar-info`, `tabbar-success`, `tabbar-warning`, `tabbar-error` | The tint of the current tab, as on iOS. Put it on the dock or on the bar. `primary` is the default. |

## How it moves

| Moment | What you see |
|---|---|
| Press a tab | It sinks a little and springs back |
| Pick another tab | The lens stretches toward it, leading edge first, and the other edge catches up. In Glass it turns into clear glass on the way and grows out of the bar |
| Hold the current tab | It sinks a little. In Glass its lens also lifts out of the bar as clear glass, and settles when you let go |
| Scroll, with `@abgin/ui/tabbar` | The bar shrinks to the current tab on a smooth spring, and the accessory moves into the row |
| Disabled | Faded to `--ab-state-disabled-opacity`, doesn't sink |

The lens slides when the page stays and only `aria-current` moves, as in an app that switches views itself. After a full
page load it is already in place. With reduced motion the lens and the bar change without moving, and nothing grows.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-tabbar-height`, `--ab-tabbar-mini-height` | `62px`, `48px` | Height of the bar, expanded and minimized |
| `--ab-tabbar-icon-size`, `--ab-tabbar-label-size` | `26px`, `10px` | Icons and labels |
| `--ab-tabbar-current` | primary | Color of the current tab |
| `--ab-tabbar-lens` | soft text color | The lens behind the current tab |
| `--ab-tabbar-lens-scale` | 1.2 | How much taller the lens gets in Glass while it moves or you hold it. Its width grows half as much. |
| `--ab-tabbar-margin`, `--ab-tabbar-bottom` | `20px` or the safe area | Distance from the screen edges with `tabbar-fixed` |
| `--ab-tabbar-max-width` | `30rem` | Width of the dock on large screens |
| `--ab-tabbar-color` | none, so primary | The color. The color classes set it, and the current tab takes it |
| `--ab-tabbar-fg` | the text color | The icons and labels of the other tabs |
| `--ab-tabbar-bg` | the page color | The fill of the bar. Glass makes it see-through |
| `--ab-tabbar-shadow` | `--ab-elevation-2` | The shadow |
| `--ab-tabbar-inset` | `0.25rem` | The space between the edge of the bar and the tabs |
| `--ab-tabbar-gap` | `--ab-gap-related` (8px) | The space between the bar and the button or accessory beside it |

## Disabled

A tab that can't be opened right now takes `aria-disabled="true"`. It fades, doesn't sink when pressed, and doesn't follow
its link. The search button takes `disabled` like any button.

```html
<a class="tabbar-item" href="/library" aria-disabled="true">…<span class="tabbar-label">Library</span></a>
```

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-tabbar-before-depth`, `--ab-tabbar-before-face`, `--ab-tabbar-before-fill`, `--ab-tabbar-before-motion`, `--ab-tabbar-before-translate` | Unset | Its ::before part, the lens: its shadow, painted face, fill color, motion and shift |
| `--ab-tabbar-item-ink-shadow`, `--ab-tabbar-item-scale` | Unset | The item: its letter shadow and scale |
| `--ab-tabbar-label-tracking` | Unset | The label: its letter spacing |
| `--ab-tabbar-search-face`, `--ab-tabbar-search-scale` | Unset | The search: its painted face and scale |

## Do and don't

| Do | Don't |
|---|---|
| Use three to five tabs for the main parts of a phone app. | Use a tab for an action, like "New post". |
| Keep each tab where people left it when they come back. | Hide the tab bar on screens where people need to switch. |
| Use one short word and an icon for each tab. | Use it on a wide desktop page. A [sidebar](sidebar.md) fits there. |

## Accessibility

- Label the `<nav>` with `aria-label`, and mark the current tab with `aria-current="page"`. The current tab also has
  the lens and its color, so the state does not depend on color alone.
- Give `.tabbar-search` an accessible name, such as "Search".
- Each tab is at least 54 px tall, larger than the touch minimum.
- With reduced motion the lens and the bar change without moving. With increased contrast the surfaces get solid
  borders.

## Direction

In right-to-left pages the tabs, the lens, and the search button follow the reading direction: the first tab is on
the right, and search is on the left.

## Standard and glass

In Standard, the bar, the search button, and the accessory are solid rounded surfaces with a soft shadow. With
`data-style="glass"`, each is its own glass surface, side by side and never stacked, as on iOS. The lens of the
current tab turns into clear glass with a bright rim while it moves or while you hold it. For the
see-through look of iOS 27, add `data-material="vivid"` to the dock and import `@abgin/styles/glass/vivid.css`.
