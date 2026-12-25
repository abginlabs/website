---
id: "breadcrumbs"
route: "/docs/components/breadcrumbs/"
title: "Breadcrumbs"
description: "Use breadcrumbs to show the path from a parent section to the current page."
kind: "component"
category: "Components"
group: "Navigation"
order: 69
sourcePath: "docs/components/breadcrumbs.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "breadcrumbs"
optional: false
---
# Breadcrumbs

Use breadcrumbs to show the path from a parent section to the current page.

**Any screen.**

```html
<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/docs">Documentation</a></li>
    <li><a href="/docs/breadcrumbs" aria-current="page">Breadcrumbs</a></li>
  </ol>
</nav>
```

[Try it in the playground](../../examples/documentation/playground.html?component=breadcrumbs), with every color, size,
and look, and its code for HTML, React, and Vue.

The [release navigation example](../../examples/documentation/navigation.html#breadcrumbs) marks its current destination with `aria-current="page"` and keeps the parent link reachable.

## Classes

Element: `<nav> with <ol>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `breadcrumbs` | Base class |
| `breadcrumbs-xs`, `breadcrumbs-sm`, `breadcrumbs-md`, `breadcrumbs-lg`, `breadcrumbs-xl` | Size; `md` is the default |
| `breadcrumbs-slash`, `breadcrumbs-dot` | Another separator: a slash or a dot instead of the chevron |
| `breadcrumbs-separator` | An icon of your own set as the separator, at the start of each item after the first; it takes the place of the drawn one |
| `breadcrumbs-end` | Lines the trail up on the end side, the right in a left-to-right page |

A [dropdown](dropdown.md) may stand in for the middle of a long path: put its button into an `<li>`.

### Icons and separators

An icon before the words reads as one with them, a little taller than the letters. Put the words in a `<span>` of
their own. An icon alone names its link with `aria-label`, and the link keeps a square target.

```html
<li><a href="/"><svg class="icon" aria-hidden="true">…</svg><span>Home</span></a></li>
<li><a href="/" aria-label="Home"><svg class="icon" aria-hidden="true">…</svg></a></li>
```

`breadcrumbs-slash` and `breadcrumbs-dot` draw another separator, and `--ab-breadcrumbs-separator` takes any SVG as a
`url()`, drawn in the color of the text. To use an icon of your own set, put it at the start of each item after the
first; it takes the place of the drawn one and is never read:

```html
<li>
  <span class="breadcrumbs-separator" aria-hidden="true"><svg class="icon">…</svg></span>
  <a href="/docs">Documentation</a>
</li>
```

## How it moves

| Moment | What you see |
|---|---|
| Hover a link | It darkens and is underlined |
| Keyboard focus | A focus ring fades in |

Breadcrumbs don't move. The trail is the same on every visit.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-breadcrumbs-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it |
| `--ab-breadcrumbs-gap` | `--ab-gap-related` (8px) | The space around each separator |
| `--ab-breadcrumbs-separator` | Unset: the shared chevron | The picture of the separator, an SVG as a `url()`, drawn in the color of the text and turned in a right-to-left page |

## Do and don't

| Do | Don't |
|---|---|
| Show the path from the home page to this page, ending with this page. | Use breadcrumbs for the steps of a checkout. They show where a page lives, not what comes next. |
| Mark the last item with `aria-current="page"`. | Add them to a site that is only one or two levels deep. |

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
