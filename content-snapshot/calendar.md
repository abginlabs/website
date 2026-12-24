---
id: "calendar"
route: "/docs/components/calendar/"
title: "Calendar"
description: "A month of days to pick a date from, like the date picker in Calendar on iPhone. Use it when the date matters more than typing speed: booking a stay, picking a delivery day, setting a reminder. For a birthday, or another date far from today, a plain date input or a picker gets there faster."
kind: "component"
category: "Components"
group: "Form controls"
order: 22
sourcePath: "docs/components/calendar.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "calendar"
optional: true
---
# Calendar

A month of days to pick a date from, like the date picker in Calendar on iPhone. Use it when the date matters more
than typing speed: booking a stay, picking a delivery day, setting a reminder. For a birthday, or another date far from
today, a plain [date input](input.md) or a [picker](picker.md) gets there faster.

**Any screen.** It works the same with a finger, a mouse, and the keyboard.

Import `@abgin/css/components/calendar.css` or `abgin/components/calendar.css` alongside the tokens and base
stylesheet, and mount `@abgin/ui/calendar`, or use `@abgin/ui/auto`, which loads it when a page has a calendar.

```html
<div class="calendar">
  <input type="date" name="check-in" value="2026-12-18" min="2026-12-01" aria-label="Check-in" />
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=calendar), with every color, size, and
look, and its code for HTML, React, and Vue.

```js
import { calendar } from "@abgin/ui/calendar";

for (const element of document.querySelectorAll(".calendar")) calendar.mount(element);
```

The input keeps the value, so a form sends it as `yyyy-mm-dd`, whatever the calendar shows. `min` and `max` work as
usual. Without the script, people get the browser's own date input instead, so nobody is left without a way to pick a
date.

## What the script draws

- The month of the input's value, or of today when it is empty, with arrows to the months before and after.
- The days of the week across the top, starting on the day the region starts its week: Sunday in the United States,
  Monday in most of Europe, Saturday in Iran.
- Today in the color, and the chosen day in a solid circle of it.
- Days before `min` or after `max` in gray. You can see them, but not choose them, and the arrows stop there.
- Days the page takes away, in gray as well: see [Days you cannot pick](#days-you-cannot-pick).

## Languages and calendars

The calendar speaks the language of the page, from the nearest `lang`. A Persian page gets the Persian calendar with
Persian digits, a Thai page the Buddhist calendar, and the month names, the days of the week, and what screen readers
hear all follow. The value in the input stays an ordinary `yyyy-mm-dd` date, so your server needs nothing new.

```html
<!-- 14 December 2026 shows as 23 Azar 1405, and the week starts on Saturday. -->
<div class="calendar" lang="fa-IR" dir="rtl">
  <input type="date" name="day" value="2026-12-14" aria-label="تاریخ" />
</div>
```

To pick a calendar or a first day yourself, add it to the language tag: `lang="en-u-ca-persian"` shows the Persian
calendar in English, and `lang="en-US-u-fw-mon"` starts an American week on Monday where the browser supports it.

## A range

Two date inputs in one calendar make a range: the first is the start, the second the end. The first tap picks the
start, the second the end, and the days between show as one band with the ends in solid circles. While you point at a
day after the start, the band shows where the range would end. A day before the start begins a new range.

```html
<div class="calendar" data-months="2">
  <input type="date" name="from" value="2026-12-18" aria-label="Arrival" />
  <input type="date" name="to" value="2026-12-23" aria-label="Departure" />
</div>
```

`data-months` shows two or three months side by side, which suits a range. The first month has the arrow back and the
last the arrow on. For a range in a form field, with a box for each end, use a [date field](date-field.md).

## Days you cannot pick

`data-disabled-days="weekend"` takes away the weekend where the language is spoken: Saturday and Sunday in most places,
Friday in Iran. Weekday numbers work too, from `0` for Sunday to `6` for Saturday. `data-disabled-dates` lists single
days, such as holidays. They show in gray and say they are unavailable: the keys can land on them, but they cannot be chosen. A range can still run across them.

```html
<div class="calendar" data-disabled-days="weekend" data-disabled-dates="2026-12-25 2026-12-26">
  <input type="date" name="delivery" aria-label="Delivery" />
</div>
```

Changing these attributes, or `data-months`, redraws the calendar.

## How you choose

- **Finger or mouse:** tap a day. The arrows go a month back or on.
- **Keyboard:** Tab to the grid, which lands on the chosen day. The arrow keys move a day or a week, Home and End go to
  the start and end of the week, Page Up and Page Down go a month, and with Shift a year. Enter or Space chooses the
  day. Moving past the edge of the month turns it.

Choosing a day sets the input and fires `input` and `change`, as typing a date would.

## Read and set the value

Read it from the input or the form, as with any field:

```js
const input = document.querySelector(".calendar input");

input.addEventListener("change", () => console.log(input.value)); // "2026-12-24"
```

To set it from your own code, set the input's value and fire `change`; the calendar turns to its month. Changing `min`,
`max`, or `disabled` updates the calendar by itself, and so does resetting the form.

```js
input.value = "2027-03-05";
input.dispatchEvent(new Event("change", { bubbles: true }));
```

## A compact date field

The calendar fits in a [popover](popover.md) under a button that shows the date, which is how iOS shows a compact date
picker:

```html
<button type="button" class="btn" popovertarget="when">Dec 18, 2026</button>
<div class="popover" id="when" popover>
  <div class="calendar">
    <input type="date" name="when" value="2026-12-18" aria-label="Delivery day" />
  </div>
</div>
```

Update the button's text on `change`, and close the popover with `hidePopover()` if a choice should end it.

## Classes

The script draws everything but the `calendar` itself. The classes are here so you can style the parts.

| Class | Use |
|---|---|
| `calendar` | The `<div>` around the date input. |
| `calendar-primary`, `calendar-secondary`, `calendar-accent`, `calendar-neutral`, `calendar-info`, `calendar-success`, `calendar-warning`, `calendar-error` | The color of today, the chosen day, and the arrows. Primary when you add none. |
| `calendar-header` | The row with the month and the arrows. |
| `calendar-title` | The month and year. |
| `calendar-button` | An arrow: the first goes back a month, the last goes on. A quiet round [button](button.md), `btn btn-ghost btn-circle`, as tall as a day |
| `calendar-grid` | The grid of days, with the days of the week on top. |
| `calendar-week` | One row: the days of the week, or a week of the month. |
| `calendar-weekday` | The short name of a day of the week. |
| `calendar-weeks` | The weeks of the month, which slide when the month turns. |
| `calendar-day` | A day, as a button. |

## How it moves

| Moment | What you see |
|---|---|
| You point at a day or an arrow | A faint circle fades in behind it |
| You press a day or an arrow | It shrinks a little, then springs back |
| You choose a day | The circle fades out of the old day and into the new one |
| The month turns | The new month slides in from the side it comes from, and fades in |
| You point at a day after the start of a range | The band reaches to it in a lighter tint, and the day gets a dashed ring |

With reduced motion the month changes at once and nothing shrinks.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-calendar-day` | `2.75rem` | The size of a day, and so of the whole calendar |
| `--ab-calendar-max` | `28rem` | The widest it gets when its box stretches, as in a form; the days spread out up to there |
| `--ab-calendar-gap` | `--ab-gap-related` (8px) | The space between the header and the grid |
| `--ab-calendar-chevron` | `1.25rem` | The size of the arrows |
| `--ab-calendar-color` | primary | The color of today, the chosen day, and the arrows |
| `--ab-calendar-content` | primary content | The text on the solid circle |
| `--ab-calendar-text` | the color, deep enough to read | Today and the arrows |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-calendar-day-depth`, `--ab-calendar-day-face`, `--ab-calendar-day-fill`, `--ab-calendar-day-ink`, `--ab-calendar-day-ink-shadow`, `--ab-calendar-day-weight` | Unset | The day: its shadow, painted face, fill color, letter color, letter shadow and font weight |
| `--ab-calendar-depth`, `--ab-calendar-face`, `--ab-calendar-fill`, `--ab-calendar-padding`, `--ab-calendar-padding-inline`, `--ab-calendar-radius` | Unset | The calendar: its shadow, painted face, fill color, inner space, inner space at the sides and corners |

## Do and don't

| Do | Don't |
|---|---|
| Set `min` and `max` on the input when only some dates make sense. | Use it for a birth date. Typing a date far in the past is quicker. |
| Keep the `<input type="date">` inside. The form sends it, and it works without JavaScript. | Build your own grid of day buttons. The calendar already handles keys, languages, and calendars such as Persian. |
| Set `lang` on the page, so months and weekdays come in the reader's language. | Translate the month names yourself. The calendar takes them from the browser. |

## Accessibility

- The calendar is a grid, named by the month, and the month is read out when it changes. The calendar as a whole is
  named after the input, so give the input an `aria-label` or a `<label>`.
- Each day is a button that says its full date, such as "Friday, December 18, 2026". Screen readers also hear which
  day is chosen and which one is today.
- Only one day is a Tab stop, so Tab moves past the grid in one step. The arrow keys move inside it.
- Days you can't choose say so, and the keys don't stop on them.
- The arrows are named "last month" and "next month" in the language of the page.

## Direction

Right to left, the week runs from right to left, the arrows trade places and point the other way, and the left arrow
key moves to the next day. The new month slides in from the left.

## Standard and glass

The calendar has no surface of its own. In Glass, one that lies on the page itself gets the fill of a region, so its days
can be read over artwork: also import `@abgin/styles/glass/calendar.css`. Put it on a card, a [sheet](sheet.md), or a [popover](popover.md), and it takes
their look in each appearance. Its circles are tints of the color, so they read on solid and glass alike.

## Disabled

Disable the input to stop the whole calendar. It fades, and the days and arrows stop answering. The script also marks
the calendar `aria-disabled="true"`, so a screen reader says the month and the days are unavailable. A `readonly` input
keeps its month browsable but its value fixed.

```html
<div class="calendar">
  <input type="date" value="2026-12-18" aria-label="Check-in" disabled />
</div>
```
