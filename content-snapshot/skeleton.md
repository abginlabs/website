---
id: "skeleton"
route: "/docs/components/skeleton/"
title: "Skeleton"
description: "Use a skeleton to hold the place of content that is still loading, so the page keeps its shape and nothing jumps when the content arrives. iPhone apps do the same before a list fills in."
kind: "component"
category: "Components"
group: "Feedback"
order: 87
sourcePath: "docs/components/skeleton.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "skeleton"
optional: true
---
# Skeleton

Use a skeleton to hold the place of content that is still loading, so the page keeps its shape and nothing jumps when
the content arrives. iPhone apps do the same before a list fills in.

**Any screen.**

```html
<ul aria-busy="true" aria-label="Reviewers">
  <li aria-hidden="true">
    <span class="skeleton skeleton-circle"></span>
    <span class="skeleton">A reviewer's full name</span>
  </li>
</ul>

<div class="skeleton" aria-hidden="true" style="block-size: 10rem"></div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=skeleton), with every color, size, and
look, and its code for HTML, React, and Vue.

The [task feedback example](../../examples/documentation/feedback.html#skeleton) shows a list of reviewers as gray shapes
for a moment, then fills it in. Press **Load again** to see it once more.

## Classes

Element: a `<div>` or `<span>` with `aria-hidden="true"`, or around placeholder text. JavaScript: none.

| Class | Meaning |
|---|---|
| `skeleton` | Base class. A gray shape that pulses slowly |
| `skeleton-circle` | A circle, for an avatar that hasn't loaded. It is as big as a medium [avatar](avatar.md) |

## Three ways to use it

- **A box.** An empty `<div class="skeleton">` is one line tall and as wide as it can be. Give it a size for anything
  else, such as the height of a picture.
- **Text.** Put placeholder text in a `<span class="skeleton">`. Each line of it turns into a gray bar as long as the
  line, and the letters don't show. Write text about as long as what will replace it, such as a typical name.
- **Around something.** A `<div class="skeleton">` around a picture or a card keeps its size and hides what is inside.

## How it moves

| Moment | What you see |
|---|---|
| Loading | It fades to half and back, once every 1.6 seconds (twice `--ab-duration-loop`) |
| Content arrives | Swap the skeleton for the content. The skeleton doesn't fade out by itself |

With reduced motion it stays still. Its shape already says that something is on the way.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-skeleton-fill` | the text color at 12% | The gray. It is see-through, so it works on any surface |
| `--ab-skeleton-radius` | `--ab-radius-indicator` | The corners |
| `--ab-skeleton-dim` | `0.5` | How far it fades as it pulses |
| `--ab-skeleton-size` | `--ab-control-height-md` | The size of `skeleton-circle` |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-skeleton-depth` | Unset | The skeleton: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Match the shape of what is coming, so the page doesn't jump when it arrives. | Flash a skeleton for a moment. Show it only when loading takes a while. |
| Use it for content that loads in parts, like lists and cards. | Draw skeletons for buttons and fields people need to use right away. |

## Accessibility

- A skeleton is a picture of loading, not content. Hide it with `aria-hidden="true"` on it or on the row around it, so
  screen readers don't read the placeholder text.
- Set `aria-busy="true"` on the region that is loading, and `false` when it is done. Where people need to hear about it,
  add a `role="status"` message such as "Loading reviewers", then "Three reviewers loaded".
- It can't be clicked or selected, so nobody presses a placeholder by mistake.
- With more contrast the gray is darker. In forced colors it is drawn in the gray text color, so it still shows.

## Direction

Right to left, text bars start on the right, as the text would. The pulse has no direction.

## Standard and glass

A skeleton has no surface of its own. Its gray is see-through, so on glass, such as a [sheet](sheet.md), the glass shows
through it in both appearances.

## Disabled

A skeleton has no disabled state: there is nothing to press until the content arrives.

## Unsupported

Colors, sizes, and variants: a placeholder stays a quiet gray, and takes the size of what it stands in for. A shimmer
that sweeps across is not built in, because a slow fade is calmer and costs less on a phone.

## Limits

An inline `<span>` with no text has no width, so it draws nothing. Use a `<div>`, or give it `display: inline-block`
and a size.
