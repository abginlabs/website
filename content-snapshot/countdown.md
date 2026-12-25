---
id: "countdown"
route: "/docs/components/countdown/"
title: "Countdown"
description: "Use a countdown to show the time left until a moment: the end of a sale, the start of a live show, or a launch. Each number sits on a tile with its word under it, and its digits roll as they change."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 51
sourcePath: "docs/components/countdown.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "countdown"
optional: true
---
# Countdown

Use a countdown to show the time left until a moment: the end of a sale, the start of a live show, or a launch. Each
number sits on a tile with its word under it, and its digits roll as they change.

**Any screen.** On a narrow screen the units wrap onto a second line.

```html
<div class="countdown" role="timer" aria-label="The sale ends in" data-countdown-to="2027-01-01T00:00:00Z">
  <span class="countdown-unit" data-unit="days">
    <span class="countdown-value"></span><span class="countdown-label">days</span>
  </span>
  <span class="countdown-unit" data-unit="hours">
    <span class="countdown-value"></span><span class="countdown-label">hours</span>
  </span>
  <span class="countdown-unit" data-unit="minutes">
    <span class="countdown-value"></span><span class="countdown-label">minutes</span>
  </span>
  <span class="countdown-unit" data-unit="seconds">
    <span class="countdown-value"></span><span class="countdown-label">seconds</span>
  </span>
</div>
```

`autoInit()` starts every countdown on the page, also one that comes in later:

```ts
import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";

autoInit(createScope());
```

Or start it yourself:

```ts
import { countdown } from "@abgin/ui/countdown";

for (const clock of document.querySelectorAll<HTMLElement>(".countdown")) countdown.mount(clock);
```

[Try it in the playground](../../examples/documentation/playground.html?component=countdown), with one countdown in
English and one in Persian.

## Classes

Element: a `<div role="timer">` with a part for each unit, its number and its word. JavaScript:
`@abgin/ui/countdown`, which `autoInit()` starts by itself, or you start yourself, as above.

| Class | Meaning |
|---|---|
| `countdown` | Base class. The units sit in a row |
| `countdown-unit` | One unit: its number on a tile, and its word below. Give it `data-unit` with `days`, `hours`, `minutes`, or `seconds` |
| `countdown-value` | The tile with the number. The script fills it |
| `countdown-digit` | One digit, a wheel of the ten digits. The script adds two or more, and turns each with `--ab-countdown-digit` |
| `countdown-text` | The number in words, for a screen reader only. The script writes it |
| `countdown-label` | The word under the tile, such as "days" |
| `countdown-xs`, `countdown-sm`, `countdown-md`, `countdown-lg`, `countdown-xl` | Size of the numbers; `md` is the default |

## What the script does

- **It counts every second** to the moment in `data-countdown-to`, or up from the moment in `data-countdown-from`. It
  turns the digits at the start of each second, with the clock.
- **A moment is an ISO 8601 date, or a date and time.** With a zone, such as `2027-01-01T00:00:00Z` or
  `2027-03-21T09:00+03:30`, it is that moment everywhere. Without one it is the time on the reader's own clock:
  `2027-01-01` is their midnight, and `2027-01-01T20:00` their eight in the evening.
- **Days are days of the calendar.** When summer time starts or ends a day has 23 or 25 hours, and a countdown to a
  midnight still shows whole days at midnight.
- **It shows the units you put in.** Leave out days, and the hours count past 24.
- **It writes the numbers for a screen reader** in the language of the page, so a Persian countdown says them in
  Persian. The wheels show Persian or Arabic digits by the `lang` of the page or the countdown.
- **At zero it sets `data-ended`** on the countdown and sends `abgin:countdown-end` from it once, with the moment in
  `detail.to`. Then it stops at zero, or with `data-countdown-after="up"` it goes on counting the time since. A
  moment in the past shows zero at once, or the time since.
- **It catches up after a sleep.** A tab in the background or a computer that slept shows the right time as soon as
  it is seen again.

```ts
clock.addEventListener("abgin:countdown-end", () => {
  clock.hidden = true;
});
```

Set the moment from a script with `countTo` or `countFrom`, with a `Date` or an ISO 8601 text. They start the
countdown, or start it again with the new moment:

```ts
import { countFrom, countTo } from "@abgin/ui/countdown";

countTo(clock, "2027-01-01", { after: "up" });
countFrom(onAir, new Date());
```

Changing `data-countdown-to`, `data-countdown-from` or `data-countdown-after` starts it again too.

Without the script, the countdown shows the numbers the page wrote into it.

## How it moves

| Moment | What you see |
|---|---|
| A digit changes | The new digit rolls down into place, like the wheel of a counter (`--ab-duration-slow`) |
| A number needs another digit | The new wheel shows at once |
| It reaches zero | It stops, all zeros |

With reduced motion a digit changes in place, without rolling.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-countdown-size` | `--ab-text-2xl`, by the size class | How big the numbers are |
| `--ab-countdown-digit` | `0` | Which digit a wheel shows. The script sets it on each `countdown-digit` |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset, and the tiles take the look of a
region; a style sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-countdown-fill`, `--ab-countdown-edge`, `--ab-countdown-depth` | Unset: the region's fill, edge and shadow | The tiles: their fill, outline and shadow |
| `--ab-countdown-motion` | Unset: a roll on `--ab-ease-emphasized` | How a digit turns to the next |

## Do and don't

| Do | Don't |
|---|---|
| Name it for what ends or starts, such as "The sale ends in". | Name it only "Countdown". |
| Write the moment with its zone, such as `Z` or `+03:30`, so it ends at the same time for everyone. | Write a time without a zone. Each visitor's clock reads it differently. |
| Show only the units that matter: minutes and seconds for the last hour. | Count to a moment months away in seconds. |

## Accessibility

- `role="timer"` and a name, such as `aria-label="The sale ends in"`, tell a screen reader what it is. A timer is read
  when asked, never by itself every second: the script sets `aria-live="off"` unless you set it.
- A screen reader reads each number in words from `countdown-text`, with its unit, such as "2 days 5 hours". The
  wheels are hidden from it.
- When it ends, show what happens next in words, such as "The sale has ended". The event is your cue.

## Direction

A number reads from left to right in every language, so `14` is never `41`. The units follow the direction of the
page: from right to left, days are on the right.

## Standard and glass

In both, the tiles take the look of a region, which stays opaque in Glass, since they hold numbers. The countdown has
no glass file.

## Unsupported

Semantic colors. The numbers take the colors of the surface they sit on. Weeks, months, and counting up are not part
of it.

## Limits

It counts with the visitor's clock. A clock that is wrong by a minute ends a minute early or late.
