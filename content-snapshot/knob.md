---
id: "knob"
route: "/docs/components/knob/"
title: "Knob"
description: "Use a knob for a value you turn, like the gain or the mix on studio gear: a round dial with an arc that shows how far it is turned. It takes less room than a range and suits a row of settings that work together. For a value people set once and read at a glance, a range is plainer."
kind: "component"
category: "Components"
group: "Form controls"
order: 33
sourcePath: "docs/components/knob.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "knob"
optional: true
---
# Knob

Use a knob for a value you turn, like the gain or the mix on studio gear: a round dial with an arc that shows how far
it is turned. It takes less room than a [range](range.md) and suits a row of settings that work together. For a value
people set once and read at a glance, a range is plainer.

**Any screen.** A knob is turned by dragging up and down, so it works with a finger as with a mouse.

**Works without JavaScript.** The knob is a range input in a wrapper. Without `@abgin/ui/knob` it is a plain slider
that works with the mouse, touch and the keyboard. With it, it becomes a dial.

```html
<div class="knob">
  <input class="knob-input" type="range" min="0" max="100" value="40" aria-label="Gain" />
  <span class="knob-value" aria-hidden="true">40</span>
  <span class="knob-label" aria-hidden="true">Gain</span>
</div>
```

```js
import { knob } from "@abgin/ui/knob";

for (const element of document.querySelectorAll(".knob")) knob.mount(element);
// or let @abgin/ui/auto mount every knob, now and later
```

[Try it in the playground](../../examples/documentation/playground.html?component=knob), with every color and size.

## Classes

Element: a `<div>` (or a `<label>`) around an `<input type="range">`. JavaScript: optional, `@abgin/ui/knob`.

| Class | Meaning |
|---|---|
| `knob` | Base class, on the wrapper |
| `knob-input` | The range input. Its `min`, `max`, `step` and `value` are the knob's |
| `knob-value` | Optional: the value, written by the script as it changes (the input's `aria-valuetext` if it has one) |
| `knob-label` | Optional: a short name under the knob |
| `knob-primary`, `knob-secondary`, `knob-accent`, `knob-neutral`, `knob-info`, `knob-success`, `knob-warning`, `knob-error` | The color of the arc and the needle; primary by default |
| `knob-xs`, `knob-sm`, `knob-md`, `knob-lg`, `knob-xl` | Size: 2.75rem, 3.25rem, 4.5rem (the default), 6.5rem and 9rem across. The smallest is still a 44 px target |

## How it moves

| Moment | What you see |
|---|---|
| Drag | The needle and the arc follow the finger at once |
| Keyboard, wheel, script | The needle springs to the new value (`snappy` spring) |

With reduced motion it jumps.

## How it turns

The needle goes from -135 degrees at `min` to +135 degrees at `max`, through 270 degrees. Clockwise is always more, also
in right-to-left pages, as on any physical knob.

| Input | What it does |
|---|---|
| Drag up or right | More; down or left is less. 200px of drag turns it all the way |
| Drag with Shift | Five times finer |
| Mouse wheel | One step, while the knob has the focus, so scrolling past a knob never turns it |
| Arrow keys, Page Up/Down, Home, End | The range input's own |

A drag fires `input` as it goes and one `change` when you let go, as a slider does.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-knob-color` | primary | The arc and the needle |
| `--ab-knob-fill` | the color | The arc of the value. A design language may make it brighter than the color |
| `--ab-knob-text` | the color, mixed with the text until it reads | The needle, and the value under the knob |
| `--ab-knob-size` | 4.5rem | The whole dial, arc included |
| `--ab-knob-arc`, `--ab-knob-gap` | 7.5% and 7% of the size | The width of the arc, and the gap between it and the cap |
| `--ab-knob-track` | a light line | The part of the arc above the value |
| `--ab-knob-cap`, `--ab-knob-cap-shadow` | the surface and the first elevation | The cap you turn |
| `--ab-knob-needle`, `--ab-knob-needle-width` | the text color of the knob | The needle on the cap, and its width |
| `--ab-knob-needle-from`, `--ab-knob-needle-length` | 12% and 26% of the cap | Where the needle starts from the centre, and how long it is |
| `--ab-knob-value` | set by the script | How far it is turned, 0 to 1. Set it yourself only to show a knob nobody turns |

The script sets `--ab-knob-value` and `data-abgin-knob` on the wrapper. Design languages draw their own dial
from those: a machined knob in Skeuo, a puffy ball in Clay, a lens in Glass.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-knob-before-depth` | Unset | Its ::before part: its shadow |
| `--ab-knob-input-depth`, `--ab-knob-input-face`, `--ab-knob-input-fill`, `--ab-knob-input-motion`, `--ab-knob-input-scale` | Unset | The input: its shadow, painted face, fill color, motion and scale |
| `--ab-knob-label-ink-shadow`, `--ab-knob-label-tracking`, `--ab-knob-label-weight` | Unset | The label: its letter shadow, letter spacing and font weight |
| `--ab-knob-thumb-filter`, `--ab-knob-thumb-radius` | Unset | The thumb: its filter and corners |
| `--ab-knob-value-depth`, `--ab-knob-value-ink`, `--ab-knob-value-ink-shadow`, `--ab-knob-value-padding`, `--ab-knob-value-radius` | Unset | The value: its shadow, letter color, letter shadow, inner space and corners |

## Do and don't

| Do | Don't |
|---|---|
| Use knobs for a row of settings that work together, like a mixer. | Use a knob for one value on a form. A [range](range.md) is plainer. |
| Show the value under it when the number matters. | Use a knob for an exact number such as an age. A number field fits that. |

## Accessibility

- Give the input a name: `aria-label`, or a `<label class="knob">` around it with the name in `knob-label`.
- Keep `knob-value` and `knob-label` `aria-hidden` when the input already says them, so nothing is read twice.
- For a value with a unit, set `aria-valuetext` on the input ("40 percent"); the script shows it in `knob-value` too.
- The focus ring goes around the cap. In forced colors the arc takes the system's highlight color.

## Direction

Clockwise is always more, in right-to-left pages too, as on any physical knob, and so is a drag up or to the right.
Before the script runs, the slider follows the page's direction, as a range does.

## Standard and glass

In glass appearance the cap is a clear lens over the dial, with a bright rim and a lit top edge, so the page shows
through it. The arc stays opaque, so the value is legible. Held, the lens grows a little, as the thumb of a range does.
