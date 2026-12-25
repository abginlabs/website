---
id: "stepper"
route: "/docs/components/stepper/"
title: "Stepper"
description: "A stepper changes a number one step at a time, with a − and a + button. Use it for small counts that people nudge rather than type: tickets in a cart, guests at a table, copies to print."
kind: "component"
category: "Components"
group: "Form controls"
order: 40
sourcePath: "docs/components/stepper.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "stepper"
optional: true
---
# Stepper

A stepper changes a number one step at a time, with a − and a + button. Use it for small counts that people nudge
rather than type: tickets in a cart, guests at a table, copies to print.

**Any screen.**

Import `@abgin/css/components/stepper.css` or `abgin/components/stepper.css` alongside the tokens and base stylesheet.
For the glass look, also import `@abgin/styles/glass/stepper.css`. The buttons need `@abgin/ui/stepper`, or
`@abgin/ui/auto`, which loads it when a page has a stepper.

```html
<div class="stepper">
  <button type="button" class="stepper-button" tabindex="-1" aria-label="Fewer tickets">−</button>
  <input class="stepper-input" type="number" name="tickets" value="2" min="1" max="10" aria-label="Tickets">
  <button type="button" class="stepper-button" tabindex="-1" aria-label="More tickets">+</button>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=stepper), with every color, size, and
look, and its code for HTML, React, and Vue.

```js
import { stepper } from "@abgin/ui/stepper";

for (const element of document.querySelectorAll(".stepper")) stepper.mount(element);
```

The value lives in the input, so the stepper is part of the form like any other field, and `min`, `max`, and `step`
work as usual. People can also type a number, or use the arrow keys in the input. The first button always counts down
and the second one counts up.

## When to use it

- For small ranges, up to a few dozen steps. For a wide range, use a [range](range.md) or a plain number
  [input](input.md).
- When each step matters, like one more guest. For a rough amount, like volume, a slider is quicker.
- Next to a clear label. The − and + say nothing about what they count.

## The value somewhere else

On iOS the stepper often sits at the end of a row, and the number shows in the row's text. Leave the input out of
the stepper, keep it where the number should be, and point both buttons at it with `aria-controls`. A thin line parts
the two buttons, and they keep their place in the tab order, because nothing else in the stepper takes the focus.

```html
<label for="font-size">Text size</label>
<input class="input" id="font-size" type="number" value="17" min="12" max="28">
<div class="stepper stepper-sm" role="group" aria-label="Text size">
  <button type="button" class="stepper-button" aria-controls="font-size" aria-label="Smaller">−</button>
  <button type="button" class="stepper-button" aria-controls="font-size" aria-label="Larger">+</button>
</div>
```

## Color

Without a color class the − and + have the text color, as on iOS. A color class, such as `stepper-primary`, tints
them, kept dark enough (or light enough in dark mode) to read as text.

## Classes

| Class | Use |
|---|---|
| `stepper` | The capsule around the buttons and the input. |
| `stepper-button` | A `<button type="button">`. The first one counts down, the second one up. A button that holds only text draws its − or + as a shape, centered in the button whatever the font; the text stays for copying, unseen. An icon in it is shown as it is. |
| `stepper-input` | The `<input type="number">` that keeps the value. |
| `stepper-unit` | A `<span>` right after the input for its unit, such as kg, inside the capsule. It is text, so screen readers read it after the value. |
| `stepper-primary`, `stepper-secondary`, `stepper-accent`, `stepper-neutral`, `stepper-info`, `stepper-success`, `stepper-warning`, `stepper-error` | The color of the − and +. |
| `stepper-xs`, `stepper-sm`, `stepper-md`, `stepper-lg`, `stepper-xl` | The height and text size, as for buttons and fields. `md` is the default. |

## How it moves

| Moment | What you see |
|---|---|
| You press a button | Its half of the capsule lights up and sinks a little, with a quick spring |
| You hold a button | The number keeps going, slowly at first and faster after a second or two, as on a phone |
| The number reaches `min` or `max` | That button fades and stops. Holding it does nothing more |
| You let go | The light fades out and the button springs back |

With reduced motion the light stays and nothing sinks.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-stepper-height` | `40px` | The height. The size classes set it. |
| `--ab-stepper-font-size` | `14px` | The size of the number. The − and + are a little larger. |
| `--ab-stepper-color` | text color | The color of the − and +. The color classes set it. |
| `--ab-stepper-bg` | `base-200` | The fill of the capsule. |
| `--ab-stepper-radius` | pill | The corners. |
| `--ab-stepper-border` | none, or the edge of the look | The line around the capsule. |
| `--ab-stepper-shadow` | none | A shadow or a ring around the capsule. |
| `--ab-stepper-button-width` | 1.25 × the height | The width of each button. |
| `--ab-stepper-input-width` | `3ch` | Room for the number. Set `5ch` for five digits. |

## Events

Each step fires `input` on the input, as typing does. When you let go of a button, the input fires one `change`, the
way a slider does at the end of a drag. A click with the keyboard fires both at once.

If a script sets `input.value` itself, fire an `input` event after it, so the buttons know when they reach an end.
Changes to `min`, `max`, `step`, `disabled`, and `readonly` are noticed by themselves.

To step from a script, use `step(input, up)`. It steps like a button would and fires `input`.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-stepper-button-before-display` | Unset | The ::before part of the button: its whether it shows |
| `--ab-stepper-button-depth`, `--ab-stepper-button-face`, `--ab-stepper-button-fill`, `--ab-stepper-button-ink`, `--ab-stepper-button-motion`, `--ab-stepper-button-origin`, `--ab-stepper-button-scale`, `--ab-stepper-button-translate` | Unset | The button: its shadow, painted face, fill color, letter color, motion, transform origin, scale and shift |
| `--ab-stepper-focus-motion`, `--ab-stepper-gap` | Unset | The stepper: its motion when focused and gap between items |

## Do and don't

| Do | Don't |
|---|---|
| Use it for small numbers people change by one, like guests or tickets. | Use it for a big range like a price. People would press a hundred times. |
| Set `min` and `max`, so the buttons fade at the ends. | Leave it without a visible label. |

## Accessibility

- The input is a spin button for screen readers, with its own label. Give it one with `aria-label` or a `<label>`.
- Give each button a label that says what it does, such as "Fewer tickets". The − and + alone read as "minus" and
  "plus".
- With an input inside, give the buttons `tabindex="-1"`. The input is the one tab stop, and the arrow keys step it.
  Screen readers can still reach the buttons.
- When a button changes the number, screen readers hear the new value, because their focus stays on the button.
  If the number needs words, such as "2 tickets", keep `aria-valuetext` on the input up to date and that is read
  instead.
- At `min` or `max` the button gets `aria-disabled="true"`, so it stays focusable and screen readers say it is dimmed.
  The stepper manages that attribute on its buttons. To turn the whole stepper off, disable the input.
- On touch screens each button is a 44 px target, even when the capsule looks smaller.

## Direction

The buttons follow the reading direction: in right-to-left text the − is on the right and the + on the left, and the
number reads the same in both.

## Standard and glass

In Standard the capsule is a soft gray fill. With `data-style="glass"` it is a glass bar, like the track of a
[segmented control](segmented.md), and a press lights the half under your finger. With reduced transparency it turns
back into a solid fill.

A disabled input fades the whole stepper. A read-only one keeps the number at full color, and the buttons fade and stop.
