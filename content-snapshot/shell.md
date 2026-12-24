---
id: "shell"
route: "/docs/components/shell/"
title: "Application shell"
description: "The shell is the page layout of an app or a documentation site: a sidebar on the start side, your content in the middle, and an optional column on the end side for an outline or details. It handles the parts that are easy to get wrong. The sidebar and the outline stay in view while the page scrolls, and on a phone the sidebar moves out of the row and slides in from a menu button. You write the markup once, and it works at every width without JavaScript."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 44
sourcePath: "docs/components/shell.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "shell"
optional: true
---
# Application shell

The shell is the page layout of an app or a documentation site: a sidebar on the start side, your content in the
middle, and an optional column on the end side for an outline or details. It handles the parts that are easy to get
wrong. The sidebar and the outline stay in view while the page scrolls, and on a phone the sidebar moves out of the
row and slides in from a menu button. You write the markup once, and it works at every width without JavaScript.

**Any screen.** It changes its layout by itself, from a phone to a wide desktop.

Import `@abgin/css/components/shell.css` or `abgin/components/shell.css` alongside the tokens and base stylesheet,
together with the [Sidebar](sidebar.md).

```html
<div class="shell shell-inset">
  <nav class="sidebar sidebar-floating shell-sidebar" id="docs-sidebar" aria-label="Documentation" popover>
    <ul class="sidebar-menu">
      <li>
        <a class="sidebar-item" href="/docs/" aria-current="page"><span class="sidebar-label">Overview</span></a>
      </li>
      <li>
        <a class="sidebar-item" href="/docs/install/"><span class="sidebar-label">Installation</span></a>
      </li>
    </ul>
  </nav>

  <div class="shell-main">
    <header class="shell-header">
      <button
        class="btn btn-ghost btn-square shell-toggle"
        type="button"
        popovertarget="docs-sidebar"
        aria-label="Menu"
      >
        <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>
      <span>Overview</span>
    </header>
    <main>
      <h1>Overview</h1>
      <p>Your page content.</p>
    </main>
  </div>

  <aside class="shell-aside" aria-label="On this page">
    <a class="link" href="#install">Install</a>
  </aside>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=shell), with every color, size, and
look, and its code for HTML, React, and Vue.

## How it adapts

| Width of the shell  | Sidebar                                      | Outline (`shell-aside`) | Menu button (`shell-toggle`) |
| ------------------- | -------------------------------------------- | ----------------------- | ---------------------------- |
| 72rem and wider     | In the row, sticky                           | In the row, sticky      | Hidden                       |
| 48rem to 72rem      | In the row, sticky                           | Hidden                  | Hidden                       |
| Narrower than 48rem | Slides in over the page from the menu button | Hidden                  | Shown                        |

The widths are measured on the shell itself with a container query, so a shell inside a narrow pane adapts too.
Show the outline somewhere else on narrow screens if you need it, for example in a `<details>` at the top of the page.

The slide-in panel is the same sidebar element, opened with the native `popover` attribute: the browser handles
Escape, clicks outside, and focus return. People who prefer reduced motion get the panel without the slide. A
sidebar without the `popover` attribute is simply hidden on narrow screens, so add the attribute when you use a menu
button. The sidebar's collapse button is hidden in the panel, since the panel closes instead of folding.

## Collapse to a rail

The shell works with the sidebar's rail. Add `sidebar-collapsed` to the sidebar, or let `@abgin/ui/sidebar` toggle it,
and the content column grows into the space.

## Classes

| Class           | Use                                                                                                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shell`         | The layout container. Put it around the whole page, or inside a pane.                                                                                                             |
| `shell-sidebar` | Added to the sidebar. Give it `popover` and an `id` so the menu button can open it on narrow screens.                                                                             |
| `shell-main`    | The content column. Put your `<main>` in it.                                                                                                                                      |
| `shell-header`  | An optional bar at the top of the content column that stays in view, for breadcrumbs, the menu button, or a search field. Put a [Navbar](navbar.md) in it if you want a full bar. |
| `shell-aside`   | An optional end column, for an outline or details. Label it with `aria-label`.                                                                                                    |
| `shell-toggle`  | Added to the menu button with `popovertarget` naming the sidebar. Shown only on narrow screens.                                                                                   |
| `shell-inset`   | Leaves space around the panels, for floating and glass sidebars.                                                                                                                  |

## How it moves

| Moment | What you see |
|---|---|
| Open the sidebar on a narrow screen | It slides in from the start edge on the smooth spring, over a scrim |
| Collapse to a rail | The sidebar narrows, and the page widens with it |

With reduced motion the sidebar appears and changes width at once.

## Customize it

| Token                    | Default                         | What it changes                                                                              |
| ------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------- |
| `--ab-shell-height`      | `100dvb`                        | Height of the layout and of its sticky columns. Use a fixed height to put a shell in a pane. |
| `--ab-shell-gap`         | `0px`, `--ab-gap-group` (16px) with `shell-inset` | Space around the panels                                                                      |
| `--ab-shell-aside-width` | `15rem`                         | Width of the end column                                                                      |
| `--ab-shell-scrim`       | theme scrim                     | The dimmed page behind the slide-in sidebar                                                  |

## Do and don't

| Do | Don't |
|---|---|
| Use one shell as the frame of the whole app: sidebar, content, and outline. | Put a shell inside a card or a section of a page. |
| Put the page's own content in the middle column. | Add a second sidebar of your own next to the shell's. |

## Accessibility

- Keep one `<main>` in `shell-main`, and label the sidebar `<nav>` and the `shell-aside` so the landmarks are easy to
  tell apart.
- Give the menu button an accessible name, such as "Menu" or "Open navigation". The browser reports whether its
  popover is open.
- The order of the markup is the reading and focus order: sidebar, content, aside.

## Direction

The layout uses logical properties: in right-to-left pages the sidebar is on the right, the aside on the left, and
the slide-in panel comes from the right.

## Standard and glass

The shell has no material of its own; it places the panels. With `data-style="glass"`, the sidebar is a glass bar
over your [Background](../BACKGROUND.md), and `shell-inset` gives it the space to float. Keep the content column on the
standard material for long reading, as Apple's guidance recommends.
