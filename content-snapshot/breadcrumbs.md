---
id: "breadcrumbs"
route: "/docs/components/breadcrumbs/"
title: "Breadcrumbs"
description: "Use breadcrumbs to show the path from a parent section to the current page."
kind: "component"
category: "Components"
group: "Navigation"
order: 20
sourcePath: "docs/components/breadcrumbs.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "breadcrumbs"
optional: false
---
# Breadcrumbs

Use breadcrumbs to show the path from a parent section to the current page.

```html
<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/docs">Documentation</a></li>
    <li><a href="/docs/breadcrumbs" aria-current="page">Breadcrumbs</a></li>
  </ol>
</nav>
```

The [release navigation example](../../examples/documentation/navigation.html#breadcrumbs) marks its current destination with `aria-current="page"` and keeps the parent link reachable.

## Classes

Element: `<nav> with <ol>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `breadcrumbs` | Base class |
| `breadcrumbs-xs`, `breadcrumbs-sm`, `breadcrumbs-md`, `breadcrumbs-lg`, `breadcrumbs-xl` | Size; `md` is the default |

A [dropdown](dropdown.md) may stand in for the middle of a long path: put its button into an `<li>`.

## Accessibility

- Give the `<nav>` a distinct name and use an ordered list. Set `aria-current="page"` on the current page link.
- CSS draws decorative separators outside the link text.
- Links have a minimum height of 24 px, which increases to 44 px for coarse pointers.

## Keyboard

Tab and Enter. No script.

## Responsive

The path wraps, and long words break. Nothing is hidden: which entries may be left out is the application's decision.

## Direction

The path order and separators follow the navigation’s direction. Set `dir` on an entry when its mixed-direction text
needs a different reading order.

## Standard and glass

Breadcrumbs render without their own material in both appearances. On glass they use the surrounding surface’s text
colors.
