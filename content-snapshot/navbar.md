---
id: "navbar"
route: "/docs/components/navbar/"
title: "Navbar"
description: "Use a navbar for a site’s brand, main links, and actions. Mark the current page from your application."
kind: "component"
category: "Components"
group: "Navigation"
order: 72
sourcePath: "docs/components/navbar.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "navbar"
optional: false
---
# Navbar

Use a navbar for a site’s brand, main links, and actions. Mark the current page from your application.

**Any screen.**

```html
<nav class="navbar" aria-label="Main">
  <a class="navbar-brand" href="/">Abgin</a>
  <button type="button" class="btn btn-ghost navbar-toggle" popovertarget="main-links">Menu</button>
  <ul class="navbar-items" id="main-links" popover>
    <li><a class="navbar-link" href="/docs" aria-current="page">Docs</a></li>
    <li><a class="navbar-link" href="/blog">Blog</a></li>
  </ul>
  <div class="navbar-end">
    <button type="button" class="btn btn-primary">Sign up</button>
  </div>
</nav>
```

[Try it in the playground](../../examples/documentation/playground.html?component=navbar), with every color, size, and
look, and its code for HTML, React, and Vue.

The [Background and Navbar example](../../examples/documentation/optical.html#navbar) shows a Standard bar, CSS Glass, and explicit optical rendering over a declared image.

## Classes

Element: `<nav>`, `<header>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `navbar` | Base class |
| `navbar-brand` | The name of the site or application |
| `navbar-items` | The list of links |
| `navbar-link` | A link of the bar |
| `navbar-end` | Actions, at the end of the bar |
| `navbar-toggle` | The button that opens the list in a narrow bar (with `btn`) |
| `navbar-xs`, `navbar-sm`, `navbar-md`, `navbar-lg`, `navbar-xl` | Size; `md` is the default |
| `navbar-floating` | Distance to the edges, rounded corners, a border |
| `navbar-sticky` | Stays at the top while its container scrolls |

Children wrap when there is no room. `navbar-end` is pushed to the end; everything else keeps its order.

## A mega menu

A big site can show its pages in groups, in a wide panel that opens under the bar: see the [mega menu](navbar-mega.md),
a stylesheet of its own, so a plain bar doesn't carry it.

## How it moves

| Moment | What you see |
|---|---|
| Hover a link | It tints |
| Press a link | It tints a little more |
| Keyboard focus | A focus ring fades in |

The bar itself stays where it is. On narrow screens the list that opens from the button shows at once.

## Responsive

The bar is a size container. Below 40rem of its own width:

- A list with `popover` collapses into a panel below the bar. The `navbar-toggle` button opens it. The browser handles
  Escape, outside presses, and focus return. Resizing to a wide bar while the panel is open leaves it usable until
  dismissal.
- A list without `popover` wraps onto its own line.

`navbar-sticky` sticks to the top of its scroll container. To pin a bar to the viewport, set `position: fixed` and
reserve space for it in your layout.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-navbar-height` | a control height plus `16px` | The least height. The size classes set it |
| `--ab-navbar-gap` | `--ab-gap-group` (16px) | The space between the groups |
| `--ab-navbar-bg` | the page color | The fill. Glass makes it see-through |
| `--ab-navbar-border` | the border color | The line under it |
| `--ab-navbar-shadow` | `--ab-elevation-2` | The shadow |
| `--ab-navbar-radius` | `0` | The corners. `navbar-floating` rounds them |
| `--ab-navbar-current` | primary, deep enough to read | The link of the current page and its line |

## Do and don't

| Do | Don't |
|---|---|
| Keep it to about five main links. | Put every page of the site in the bar. |
| Show where people are with `aria-current="page"`. | Show a row of links that runs off a phone screen. Move them into a [drawer](drawer.md), or use a [tab bar](tabbar.md). |

## Accessibility

- Give the `<nav>` a distinct name with `aria-label`. A page-level `<header>` can surround it as the banner.
- Set `aria-current="page"` on the current link. The style distinguishes it with a line and a heavier font weight besides the color.
- Use a native list of links for site navigation. `role="menubar"` is reserved for application commands.
- Links have a minimum height of 24 px, which increases to 44 px for coarse pointers. Add a skip link before the bar at
  the page level.

## Keyboard

Tab and Shift+Tab, Enter; Escape closes the opened list and returns focus to its button.

## Direction

Brand, links, and actions follow the inline axis of the bar. The opened list spans the viewport in both directions.

## Standard and glass

The navbar uses the `bar` surface role. In glass appearance the built-in material targets 4.5:1 for text, and buttons
inside share the bar material. The opened link list remains an opaque panel above the bar.

- `navbar-floating` has a distance to the edges, rounded corners, and a border; it is the usual shape of a glass bar.
- Over a declared source (`data-backdrop-source`) that scrolls with the bar, the engine draws the bar. A sticky or fixed bar moves
  against its backdrop and keeps the CSS material.
- `data-glass-group` on a part of the bar with `data-surface="container"` merges the buttons in it (see [toolbar](toolbar.md)).

## Fallbacks

The list remains in the page when the Popover API is unavailable. A popover opens at the top of the viewport if CSS
anchor positioning is unavailable.

## Limits

One list becomes a panel. A second level of navigation is a [dropdown](dropdown.md) in the bar.
