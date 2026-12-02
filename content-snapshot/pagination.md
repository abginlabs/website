---
id: "pagination"
route: "/docs/components/pagination/"
title: "Pagination"
description: "Use pagination to navigate result pages. Your server or application generates the page links and marks the current page."
kind: "component"
category: "Components"
group: "Navigation"
order: 23
sourcePath: "docs/components/pagination.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "pagination"
optional: false
---
# Pagination

Use pagination to navigate result pages. Your server or application generates the page links and marks the current page.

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

Follow **Next** in the [release updates example](../../examples/documentation/navigation.html#pagination). Page 2 marks itself current and disables Next at the boundary.

## Classes

Element: `<nav> with <ul>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `pagination` | Base class |
| `pagination-xs`, `pagination-sm`, `pagination-md`, `pagination-lg`, `pagination-xl` | Size; `md` is the default |

Use `<button type="button">` when changing pages in place. Use a `<span>` for non-interactive text such as an ellipsis.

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
