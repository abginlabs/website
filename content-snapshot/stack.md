---
id: "stack"
route: "/docs/components/stack/"
title: "Stack"
description: "Use a stack to put things in a column or a row with even space between them, without writing your own CSS. It works like the stacks of SwiftUI: one under the other, side by side, or on top of each other."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 61
sourcePath: "docs/components/stack.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "stack"
optional: true
---
# Stack

Use a stack to put things in a column or a row with even space between them, without writing your own CSS. It works
like the stacks of SwiftUI: one under the other, side by side, or on top of each other.

**Any screen.** A row wraps onto a new line when there isn't room, so it never runs off a phone screen.

```html
<div class="stack stack-horizontal">
  <button type="button" class="btn">Cancel</button>
  <span class="stack-spacer"></span>
  <button type="button" class="btn">Save draft</button>
  <button type="button" class="btn btn-primary">Save</button>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=stack), with every size and option,
and its code for HTML, React, and Vue.

The [landing starter](../../examples/documentation/landing.html#stack) lines up its buttons with a stack, and puts the
"Most popular" badge at the far end of a plan's name with a spacer.

## Classes

Element: a `<div>`, or any element that holds other things. JavaScript: none.

| Class | Meaning |
|---|---|
| `stack` | Base class. Things go one under the other, each as wide as the stack |
| `stack-horizontal` | Things go side by side, centered on one line, and wrap onto the next line when there isn't room |
| `stack-layered` | Things go on top of each other in the same place, the last one on top, such as text over a picture |
| `stack-spacer` | A part: an empty `<span>` that takes all the room that is left, so what comes after it goes to the far end |
| `stack-start`, `stack-center`, `stack-end` | Line things up across the stack: at the start, in the middle, or at the end. In a layered stack, both ways |
| `stack-xs`, `stack-sm`, `stack-md`, `stack-lg`, `stack-xl` | The space between things, by the names of the [gaps](../spec/DESIGN_TOKENS.md#gaps): tight (6 px), related (8 px), group (16 px), section (32 px), and page (64 px). `md` is the default |

## Three kinds of stack

- **A column**, `stack`: a form, a card's content, or a list of settings. Things stretch to the width of the stack;
  `stack-start` keeps each one as wide as its content.
- **A row**, `stack stack-horizontal`: buttons, a title with a badge, an icon and its label. Things are centered on the
  line, so a button and a smaller badge sit level.
- **Layers**, `stack stack-layered`: a caption over a photo, or a badge in the corner of a picture. Every child takes
  the whole stack, so give the one on top its place with `stack-end` or an `align-self` of its own.

## How it moves

| Moment | What you see |
|---|---|
| Anything | A stack doesn't move. What is inside it moves as it always does |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-stack-gap` | `--ab-gap-group` (16px) | The space between things |

## Do and don't

| Do | Don't |
|---|---|
| Use a stack for the space between things, and let each thing keep its own margin at zero. | Add margins to the things inside to space them out. |
| Use a spacer to push the last buttons of a row to the far end. | Push them with a margin of a fixed size. |
| Use [join](join.md) for buttons that touch and share their edges. | Use a stack with no space to fake a button group. |

## Accessibility

- A stack changes only where things are drawn, never their order. Screen readers and the Tab key follow the order of
  the markup, so write it in the order people should read it.
- A spacer is empty, so screen readers skip it.
- In a layered stack, make sure text on top of a picture keeps enough contrast, for example with a dark scrim under it.

## Direction

Right to left, a row starts on the right, and a spacer pushes things to the left end. Columns and layers follow the
direction for `stack-start` and `stack-end`.

## Standard and glass

A stack looks the same in both appearances. It draws nothing of its own.

## Disabled

A stack has no disabled look. It only places what is inside it, and each thing keeps its own disabled look.

## Unsupported

Colors, variants, and shapes.

## Limits

A row wraps as a whole line at a time; it doesn't switch to a column on small screens. For that, change the class with
a container query or at a breakpoint of your own.
