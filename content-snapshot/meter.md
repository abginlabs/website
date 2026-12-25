---
id: "meter"
route: "/docs/components/meter/"
title: "Meter"
description: "Use a meter to show how much of something there is: the storage left on a phone, the charge of a battery, a share of sales. It is a bar by default, or a ring like the rings of Apple Watch and the download ring on iPhone. For a task that is under way, a progress bar says how far along it is; the ring works for that too."
kind: "component"
category: "Components"
group: "Feedback"
order: 84
sourcePath: "docs/components/meter.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "meter"
optional: true
---
# Meter

Use a meter to show how much of something there is: the storage left on a phone, the charge of a battery, a share of
sales. It is a bar by default, or a ring like the rings of Apple Watch and the download ring on iPhone. For a task that
is under way, a [progress bar](progress.md) says how far along it is; the ring works for that too.

**Any screen.** A bar stretches to the width it has; a ring keeps its size.

```html
<label for="storage">7.8 GB of 10 GB used</label>
<meter class="meter" id="storage" value="7.8" min="0" max="10" low="6" high="9" optimum="2"></meter>

<meter class="meter meter-circle" value="0.72" aria-label="Move goal"></meter>
<progress class="meter meter-circle" value="40" max="100" aria-label="Downloading"></progress>
```

[Try it in the playground](../../examples/documentation/playground.html?component=meter), with every color and size,
and its code for HTML, React, and Vue.

The [feedback example](../../examples/documentation/feedback.html#meter) shows the storage of a release as a bar and a
ring, which turn amber as the space runs low. The [dashboard starter](../../examples/documentation/dashboard.html) shows
the share of each best seller.

## Classes

Element: a `<meter>`, or a `<progress>` for the ring of a task under way. JavaScript: optional, for the ring
(`@abgin/ui/meter`).

| Class | Meaning |
|---|---|
| `meter` | Base class. A bar that fills with the value |
| `meter-primary`, `meter-secondary`, `meter-accent`, `meter-neutral`, `meter-info`, `meter-success`, `meter-warning`, `meter-error` | The color of a good value; `primary` is the default |
| `meter-xs`, `meter-sm`, `meter-md`, `meter-lg`, `meter-xl` | Size: how thick the bar is, or how big the ring; `md` is the default, an 8 px bar or a 40 px ring |
| `meter-circle` | A ring that fills clockwise from the top, with round ends |

## Good, fair, and poor

Give the meter `low`, `high`, and `optimum`, and the browser sorts the value into a region. The bar keeps its color in
the good region, turns amber with stripes in the fair one, and red with stripes twice as close in the poor one, so the
color is never the only sign. For storage, where less is better, set `optimum`
below `low`: 7.8 GB of 10 with `low="6"` and `high="9"` is fair, and 9.5 GB is poor.

A ring keeps one color, because browsers tell CSS the region of a bar only. To turn a ring amber or red, change its
color class as the value changes, `meter-warning` and then `meter-error`, as the feedback example does, and say it in
words beside the ring too, such as "Almost full": a color alone is not enough.

## The ring

`meter-circle` turns a `<meter>` or a `<progress>` into a ring. A `<progress>` without a value has no end in sight: a
quarter of the ring goes round instead.

The ring needs the value as a number in CSS. Chrome and Edge read it from the attributes. Firefox and Safari can't yet,
so mount `@abgin/ui/meter` on the ring, or let `@abgin/ui/auto` do it. It passes the value on as `--ab-meter-value`,
from 0 to 1, and keeps it up to date. You can also set that property yourself, for example in React:
`style={{ "--ab-meter-value": 0.72 }}`. Without either, the ring stays empty in those browsers.

```ts
import { meter } from "@abgin/ui/meter";

for (const ring of document.querySelectorAll<HTMLElement>(".meter-circle")) meter.mount(ring);
```

## How it moves

| Moment | What you see |
|---|---|
| Change | The bar or the ring slides to the new value (`--ab-duration-normal`), and the color fades into its region |
| Loading | A `<progress>` ring without a value turns once every `--ab-duration-loop` |

With reduced motion the value jumps, and the loading ring holds still.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-meter-color` | primary | The color of a good value, and of a ring |
| `--ab-meter-fair` | warning | The color of a fair value |
| `--ab-meter-poor` | error | The color of a poor value |
| `--ab-meter-track` | the text color at 16% | The empty part |
| `--ab-meter-size` | `0.5rem` | How thick the bar is |
| `--ab-meter-radius` | `--ab-radius-pill` | The corners of the bar |
| `--ab-meter-ring` | `2.5rem` | How big the ring is |
| `--ab-meter-thickness` | 14% of the ring | How thick the band of the ring is |
| `--ab-meter-value` | read from the attributes | How full the ring is, from 0 to 1 |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-meter-circle-depth` | Unset | The circle: its shadow |
| `--ab-meter-depth` | Unset | The meter: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Say the number in words next to the meter: "7.8 GB of 10 GB". | Let the bar be the only place the value shows. |
| Use a meter for an amount, and a [progress bar](progress.md) for a task that finishes. | Use a meter to show that a page is loading. |
| Set `low`, `high`, and `optimum` when some values are a problem. | Color a meter red with a class to warn. Let the regions do it, so it changes with the value. |

## Accessibility

- A `<meter>` is read with its name and value, such as "Storage, 7.8". Name it with a `<label>`, `aria-label`, or
  `aria-labelledby`, and put the value in words close by, since a screen reader may not say the unit.
- A `<progress>` ring is read like any progress bar. Without a value it is read as busy.
- The end of the bar has a thin, deeper edge, so a light color such as amber keeps 3:1 against the track.
- The fair and the poor part of a bar carry stripes, so they are told apart without color, also in forced colors.
- In forced colors the bar and the ring use the highlight color on the canvas, with an outline.

## Direction

Right to left, a bar fills from the right. A ring always fills clockwise from the top, like a clock.

## Standard and glass

A meter looks the same in both appearances. It is content, not glass.

## Disabled

A meter has no disabled look: it shows a value, and there is nothing to press.

## Unsupported

Variants. The `pill` and `square` shapes: use `--ab-meter-radius` for square corners on a bar.

## Limits

A ring keeps its color in every region, because a browser doesn't tell CSS which region a value is in; only the bar
draws the regions. Text inside a `<meter>` is only shown where meters aren't supported, so put a number in the middle
of a ring with your own layout.
