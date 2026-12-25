---
id: "navbar-mega"
route: "/docs/components/navbar-mega/"
title: "Mega menu"
description: "A big site can show its pages in groups, in a wide panel that opens under a navbar. Make an item of the bar a button with navbar-mega and put a navbar-mega-panel popover right after it."
kind: "component"
category: "Components"
group: "Navigation"
order: 71
sourcePath: "docs/components/navbar-mega.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "navbar-mega"
optional: true
---
# Mega menu

A big site can show its pages in groups, in a wide panel that opens under a [navbar](navbar.md). Make an item of the bar
a button with `navbar-mega` and put a `navbar-mega-panel` popover right after it.

**Any screen.** In a narrow bar it opens over the opened list, as one column.

```html
<nav class="navbar" aria-label="Main">
  <a class="navbar-brand" href="/">Abgin</a>
  <ul class="navbar-items">
    <li>
      <button type="button" class="navbar-link navbar-mega" popovertarget="products">Products</button>
      <div class="navbar-mega-panel" popover id="products">
        <section class="navbar-mega-group" aria-labelledby="build">
          <h2 class="navbar-mega-title" id="build">Build</h2>
          <ul class="navbar-mega-list">
            <li>
              <a class="navbar-mega-link" href="/components">
                Components <span class="navbar-mega-note">Parts ready to use</span>
              </a>
            </li>
            <li>
              <a class="navbar-mega-link" href="/styles">
                Styles <span class="navbar-mega-note">Six looks for one page</span>
              </a>
            </li>
          </ul>
        </section>
        <section class="navbar-mega-group" aria-labelledby="learn">
          <h2 class="navbar-mega-title" id="learn">Learn</h2>
          <ul class="navbar-mega-list">
            <li><a class="navbar-mega-link" href="/docs">Documentation</a></li>
          </ul>
        </section>
      </div>
    </li>
    <li><a class="navbar-link" href="/pricing">Pricing</a></li>
  </ul>
</nav>
```

[Try it in the playground](../../examples/documentation/playground.html?component=navbar-mega), with every look, and
its code for HTML, React, and Vue.

The browser opens and closes it, one panel at a time; Escape and a tap outside close it, with no script. The panel is
as wide as the bar, a gap below it, and its groups sit side by side, as many as fit. In a narrow bar it opens over the
opened list, as one column. Where the browser can't place it by the bar, it opens under the top of the screen, as wide
as the screen less a gap.

Import `@abgin/css/components/navbar-mega.css` after the navbar. A plain bar doesn't need it.

## Classes

Element: a `<button popovertarget>` in an item of a navbar, and the `<div popover>` after it. JavaScript: none.

| Class | Meaning |
|---|---|
| `navbar-mega` | An item of the bar that opens a mega menu: a `<button>` with `navbar-link` and `popovertarget`. A chevron turns while it is open |
| `navbar-mega-panel` | The wide panel, a popover right after its button, under the whole bar |
| `navbar-mega-group` | One group of pages in the panel, a `<section>` named by its title. The groups sit side by side |
| `navbar-mega-title` | The title of a group, a heading |
| `navbar-mega-list` | The list of links of a group |
| `navbar-mega-link` | A page in a group: its name, and a note under it |
| `navbar-mega-note` | A short line under a link that says what the page is |

## How it moves

| Moment | What you see |
|---|---|
| It opens | The panel fades in and drops a little into place; the chevron turns over |
| It closes | The panel is gone at once, and the chevron turns back |

With reduced motion it opens at once.

## Customize it

It takes the bar's tokens: `--ab-navbar-height` places the panel where the browser can't place it by the bar, and
`--ab-navbar-current` colors the current page in it. The panel is an overlay, so a style gives it its surface.

## Do and don't

| Do | Don't |
|---|---|
| Group the pages by what people want to do, a few groups of a few links. | Put every page of the site in one panel. |
| Give a link a short note when its name alone doesn't say what the page is. | Write a note under every link. |

## Accessibility

- Its button says "Products, collapsed" and "expanded" by itself, from `popovertarget`.
- Name each group by its title with `aria-labelledby`, so a screen reader says the group before its links. Use the
  heading level that fits the page.
- The current page in the panel takes `aria-current="page"` too.

## Keyboard

Enter opens it. Tab goes from its button into the panel, through the groups in order, and on to the next item of the
bar; Escape closes it and returns focus to its button. Safari reaches links with Tab only with its setting, or with
Option.

## Direction

The groups start on the right from right to left, and the panel lines up with a right-to-left bar in a left-to-right
page too.

## Standard and glass

The panel takes the overlay surface of the style: in glass, the overlay material.

## Fallbacks

Where the browser can't place it by the bar, it opens under the top of the screen, as wide as the screen less a gap.

## Limits

One level: a link in the panel opens a page, not another panel.
