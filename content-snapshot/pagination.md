---
id: "pagination"
route: "/docs/components/pagination/"
title: "Pagination"
description: "Use pagination to navigate result pages. Your server or application generates the page links and marks the current page."
kind: "component"
category: "Components"
group: "Navigation"
order: 75
sourcePath: "docs/components/pagination.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "pagination"
optional: false
---
# Pagination

Use pagination to navigate result pages. Your server or application generates the page links and marks the current page.

**Any screen.**

```html
<nav class="pagination" aria-label="Results pages">
  <ul>
    <li><a role="link" aria-disabled="true">Previous</a></li>
    <li><a href="?page=1" aria-label="Page 1" aria-current="page">1</a></li>
    <li><a href="?page=2" aria-label="Page 2">2</a></li>
    <li><span>…</span></li>
    <li><a href="?page=9" aria-label="Page 9">9</a></li>
    <li><a href="?page=2">Next</a></li>
  </ul>
</nav>
```

[Try it in the playground](../../examples/documentation/playground.html?component=pagination), with every color, size,
and look, and its code for HTML, React, and Vue.

Follow **Next** in the [release updates example](../../examples/documentation/navigation.html#pagination). Page 2 marks itself current and disables Next at the boundary.

## Classes

Element: `<nav> with <ul>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `pagination` | Base class |
| `pagination-xs`, `pagination-sm`, `pagination-md`, `pagination-lg`, `pagination-xl` | Size; `md` is the default |
| `pagination-primary`, `pagination-secondary`, `pagination-accent`, `pagination-neutral`, `pagination-info`, `pagination-success`, `pagination-warning`, `pagination-error` | Color of the current page; `primary` is the default |

Use `<button type="button">` when changing pages in place. Use a `<span>` for non-interactive text such as an ellipsis.

## How it moves

| Moment | What you see |
|---|---|
| Hover a page | It tints |
| Press a page | It tints a little more |
| Keyboard focus | A focus ring fades in |
| Disabled | Faded, no press |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-pagination-color` | primary | The fill and line of the current page. The color classes set it |
| `--ab-pagination-content` | primary content | The number on the current page |
| `--ab-pagination-height` | `--ab-control-height-md` | The size of each button. The size classes set it |
| `--ab-pagination-font-size` | `--ab-control-text-md` | The size of the numbers. The size classes set it |
| `--ab-pagination-target` | `24px`, `44px` for a finger | The least size that reacts to a press |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-pagination-current-fill`, `--ab-pagination-current-ink`, `--ab-pagination-current-ink-shadow`, `--ab-pagination-current-weight` | Unset | The current: its fill color, letter color, letter shadow and font weight |
| `--ab-pagination-item-depth`, `--ab-pagination-item-edge`, `--ab-pagination-item-face`, `--ab-pagination-item-fill`, `--ab-pagination-item-ink-shadow`, `--ab-pagination-item-motion`, `--ab-pagination-item-origin`, `--ab-pagination-item-scale`, `--ab-pagination-item-translate` | Unset | The item: its shadow, outline, painted face, fill color, letter shadow, motion, transform origin, scale and shift |

## Do and don't

| Do | Don't |
|---|---|
| Show where people are, and keep Previous and Next in the same place on every page. | Show every page number of a long list. Show the first, the last, and a few around this one. |
| Keep the page in the address, so a link and the Back button work. | Split a short list into pages. |

## Accessibility

- Name the `<nav>` after the content it pages. Give numbered links names such as `aria-label="Page 2"`.
- Mark the current page with `aria-current="page"`. The style adds a fill and a heavier font weight.
- At a boundary, use a `disabled` button or an anchor with `role="link"` and `aria-disabled="true"` without `href`. It
  stays out of the Tab order.
- After an in-place change, move focus to the results heading or announce the update with `@abgin/ui/announce`.

## Keyboard

Tab and Enter. No script.

## Responsive

Pages wrap. Every target is at least 24 by 24 px in every size, 44 px for coarse pointers.

## Direction

Order follows the direction. Icons for previous and next need `mirror-rtl`.

## Standard and glass

Pagination uses the same styles and markup in both appearances.
