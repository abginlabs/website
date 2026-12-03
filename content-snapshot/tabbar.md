---
id: "tabbar"
route: "/docs/components/tabbar/"
title: "Tab bar"
description: "The tab bar is the main navigation of a phone app: three to five sections at the bottom of the screen, always in reach of your thumb. It floats over the content as a rounded capsule, and the current tab sits on a soft lens that slides over when people switch tabs. Search can live in its own round button beside it, and a small accessory, such as a mini player or a draft in progress, can sit above it."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 44
sourcePath: "docs/components/tabbar.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
componentId: "tabbar"
optional: true
---
# Tab bar

The tab bar is the main navigation of a phone app: three to five sections at the bottom of the screen, always in
reach of your thumb. It floats over the content as a rounded capsule, and the current tab sits on a soft lens that
slides over when people switch tabs. Search can live in its own round button beside it, and a small accessory, such
as a mini player or a draft in progress, can sit above it.

Import `@abgin/css/components/tabbar.css` or `abgin/components/tabbar.css` alongside the tokens and base stylesheet,
and the [Icon](icon.md) stylesheet for the icons. For Glass, also import `@abgin/css/glass/tabbar.css`.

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
      <span class="tabbar-badge">3</span>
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
- Use a badge for things that need attention, such as unread messages. An empty `.tabbar-badge` shows a dot.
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
| `tabbar-label`, `tabbar-badge` | The name of the tab, and a count or a dot. |
| `tabbar-search` | The round search button beside the bar. |
| `tabbar-accessory` | A small capsule above the bar. |
| `tabbar-fixed` | Pins the dock to the bottom of the screen. |
| `tabbar-minimized` | The minimized state. |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-tabbar-height`, `--ab-tabbar-mini-height` | 62 px, 48 px | Height of the bar, expanded and minimized |
| `--ab-tabbar-icon-size`, `--ab-tabbar-label-size` | 26 px, 10 px | Icons and labels |
| `--ab-tabbar-current` | primary | Color of the current tab |
| `--ab-tabbar-lens` | soft text color | The lens behind the current tab |
| `--ab-tabbar-margin`, `--ab-tabbar-bottom` | 20 px or the safe area | Distance from the screen edges with `tabbar-fixed` |
| `--ab-tabbar-max-width` | `30rem` | Width of the dock on large screens |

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
`data-appearance="glass"`, each is its own glass surface, side by side and never stacked, as on iOS. For the
see-through look of iOS 27, add `data-material="vivid"` to the dock and import `@abgin/css/glass/vivid.css`.
