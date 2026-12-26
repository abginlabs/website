---
id: "spinner-kinds"
route: "/docs/components/spinner-kinds/"
title: "Spinner kinds"
description: "More ways for a spinner to say that something is busy: dots, bars, a pulse, an orbit, and a shape that turns from a square into a circle. Each is a class on the one spinner element, so it keeps the spinner's sizes and colors, and the ring stays the spinner without a kind."
kind: "component"
category: "Components"
group: "Feedback"
order: 90
sourcePath: "docs/components/spinner-kinds.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "spinner-kinds"
optional: true
---
# Spinner kinds

More ways for a [spinner](spinner.md) to say that something is busy: dots, bars, a pulse, an orbit, and a shape that
turns from a square into a circle. Each is a class on the one spinner element, so it keeps the spinner's sizes and
colors, and the ring stays the spinner without a kind.

**Any screen.**

```html
<div aria-busy="true">
  <span class="spinner spinner-dots" aria-hidden="true"></span>
  <span>Sending</span>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=spinner-kinds), with its code for
HTML, React, and Vue.

Import `@abgin/css/components/spinner-kinds.css` next to the spinner.

## Classes

Element: the `<span class="spinner" aria-hidden="true">` of a spinner. JavaScript: none.

| Class | Meaning |
|---|---|
| `spinner-dots` | Three dots in a row, and a bright one that hops along them in the direction of the text |
| `spinner-bars` | Eight bars around a center; the light goes round them one bar at a time, with a tail behind it |
| `spinner-pulse` | Circles that grow out of the middle and fade, one after the other |
| `spinner-orbit` | A faint track, and a dot that goes round on it |
| `spinner-morph` | A square that turns and becomes a circle, and a square again |

The color classes (`spinner-primary`) and the size classes (`spinner-xs` to `spinner-xl`) of the spinner work on every
kind.

## How it moves

| Moment | What you see |
|---|---|
| Dots | The bright dot rests on a dot, hops to the next, and at the end fades and comes back at the first, in 1.2 s |
| Bars | The light moves on by one bar eight times a turn, a turn in 1 s |
| Pulse | A circle grows and fades every 1.6 s, the next one half way through |
| Orbit | The dot goes round once a second, steadily |
| Morph | It turns once in 1.6 s, and the square and the circle take turns, each fading into the other |

Every time is a share of `--ab-duration-loop`. With reduced motion nothing travels or turns: the dot rests on the
middle dot, the bars and the orbit stand still, and each kind only breathes.

## Do and don't

| Do | Don't |
|---|---|
| Pick one kind for a product and use it everywhere. | Mix kinds on one screen: people read a new kind as a new meaning. |
| Use dots in a line of text or a button, where a wide shape fits. | Put a kind in place of a progress bar when you know how far along it is. |

## Accessibility

- A kind is a picture, like the spinner: keep `aria-hidden="true"` on it, and say what is busy in text next to it or
  with `aria-busy` on the region that is changing.
- Each kind is the color of the text by default, so it has the contrast of the text around it.
- In forced colors the moving part is in the color of text and the track in the color of what is off.

## Direction

The dots hop in the direction of the text: from right to left in Arabic, Persian, and Hebrew. The other kinds turn the
same way in both directions, as a clock does.

## Standard and glass

The kinds have no material of their own: they are drawn in the color of the text, so they look the same in Standard,
Glass, Neumorphism, Clay, Jelly, and Skeuo, and in any button.

## Unsupported

Shapes and variants: each kind is its own shape.
