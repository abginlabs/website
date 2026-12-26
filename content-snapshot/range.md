---
id: "range"
route: "/docs/components/range/"
title: "Range"
description: "Use a range input to adjust a bounded value along a track."
kind: "component"
category: "Components"
group: "Form controls"
order: 36
sourcePath: "docs/components/range.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "range"
optional: false
---
# Range

Use a range input to adjust a bounded value along a track.

**Any screen.**

```html
<label for="volume">Volume</label>
<input class="range" type="range" id="volume" min="0" max="100" value="60" />
```

[Try it in the playground](../../examples/documentation/playground.html?component=range), with every color, size, and
look, and its code for HTML, React, and Vue.

Try the [range in the form example](../../examples/documentation/data-entry.html#range) with the pointer and arrow keys. The input's label identifies the value it adjusts.

## Classes

Element: `<input type="range">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `range` | Base class |
| `range-primary`, `range-secondary`, `range-accent`, `range-neutral`, `range-info`, `range-success`, `range-warning`, `range-error` | Semantic color |
| `range-xs`, `range-sm`, `range-md`, `range-lg`, `range-xl` | Size; `md` is the default |
| `range-vertical` | Stands up, its start at the bottom, as a fader; 10rem long unless you give it a height |
| `range-pair` | On a `<div>` around two ranges: a lowest and a highest value on one track. See [from and to](#from-and-to) |
| `range-bubble` | The value over a handle of a pair. The script writes it; you don't add it |

The default color is primary.

## From and to

Two ranges in a `range-pair` share one track, for a price from and to, or the hours of a day. Each stays an ordinary
range, with its own name in the form, its own label, and its own keys:

```html
<p id="price">Price</p>
<div class="range-pair" role="group" aria-labelledby="price" data-label="{value} €">
  <input class="range" type="range" name="from" min="0" max="500" step="10" value="80" aria-label="Lowest price" />
  <input class="range" type="range" name="to" min="0" max="500" step="10" value="320" aria-label="Highest price" />
</div>
```

`@abgin/ui/range-pair` (or `@abgin/ui/auto`) does the rest:

- It fills the band between the handles, and keeps the first at or below the second: a handle stops at the other one.
- A press on the track moves the handle nearer to it.
- It writes each value over its handle, and one label for both when they come close. `data-label` gives the values a
  unit, such as `{value} €`, and screen readers hear the same; the numbers take the digits of the page's language.

Without the script both handles work and the form gets both values, but the band between them isn't drawn.

## How it moves

| Moment | What you see |
|---|---|
| Drag | The thumb follows the browser's own slider. In Glass it turns into a clear lens and grows, so the track shows through it, and settles back when you let go |
| Hover and press | The thumb takes on some of the range color |
| Keyboard focus | The focus ring fades in and grows out from the edge |
| Disabled | Faded to `--ab-state-disabled-opacity`, nothing moves |

With reduced motion the lens still shows in Glass, but the thumb doesn't grow.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-range-color` | `--ab-color-primary` | The filled part and the thumb's ring |
| `--ab-range-size` | from the size class | The thumb |
| `--ab-range-lens-scale` | `1.4` | How much the glass lens grows while you drag. It never grows past the input's height (24 px, or 44 px on touch screens) |
| `--ab-range-fill` | the color | The filled part of the track |
| `--ab-range-track` | a soft gray from the text color | The empty part of the track |
| `--ab-range-track-size` | 30% of the thumb | How thick the track is |
| `--ab-range-thumb` | base 100 | The fill of the thumb |
| `--ab-range-text` | the color, deep enough to see | The ring around the thumb |
| `--ab-range-target` | `24px`, `44px` for a finger | The height that reacts to a press |
| `--ab-range-band` | the color | The band between the handles of a pair |
| `--ab-range-band-size` | 30% of the thumb | How thick that band is |
| `--ab-range-low`, `--ab-range-high` | `0` | Where the band starts and ends, from 0 to 1. The script sets them |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-range-face` | Unset | The range: its painted face |
| `--ab-range-progress-depth`, `--ab-range-progress-face` | Unset | The progress: its shadow and painted face |
| `--ab-range-thumb-depth`, `--ab-range-thumb-face`, `--ab-range-thumb-fill`, `--ab-range-thumb-filter`, `--ab-range-thumb-inline-size`, `--ab-range-thumb-radius`, `--ab-range-thumb-scale` | Unset | The thumb: its shadow, painted face, fill color, filter, width, corners and scale |
| `--ab-range-track-depth` | Unset | The track: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Use it when the feel matters more than the exact number, like volume. | Use it for an exact number such as an age. A number field or a [stepper](stepper.md) fits that. |
| Show the value next to it when the number matters. | Make the steps so small that a finger can't land on one. |

## Accessibility

- The browser handles native arrow, Page Up, Page Down, Home, and End keys where supported.
- Give the input a label. When the exact value matters, display it as text and update it on input, for example in
  `<output for="volume">60</output>`.
- The built-in thumb ring targets 3:1 against the page. The control is at least 24 px high, or 44 px for coarse
  pointers.
- In forced colors, the browser draws the native control.

## Direction

The value increases from the inline start. Native keyboard handling follows the control’s direction. `range-vertical`
turns the control with the writing mode: the value increases upward whatever the page’s direction, and the up arrow
raises it.

## Standard and glass

In glass appearance, the thumb uses CSS material. The track stays opaque so the selected value remains visible. While
you drag, the thumb becomes the same clear lens as the toggle's knob. On iPhone, Safari shows the press only when the page
listens for touches; `@abgin/ui/auto` does that for you.

## Unsupported

Variants, shapes, and tick marks.

## Limits

The fill uses Firefox’s native range progress pseudo-element. In browsers with the WebKit range styling hooks, the thumb
draws the fill. Genuine Safari verification remains open. The fill’s start is square in those browsers: CSS cannot know
the value, and any fixed rounding of the start would also cut into the thumb when it sits there. Firefox rounds it. A
vertical range needs a browser with vertical form controls (Chrome 124, Safari 17.4, Firefox 120); an older one shows it
lying down.
