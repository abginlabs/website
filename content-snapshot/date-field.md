---
id: "date-field"
route: "/docs/components/date-field/"
title: "Date field"
description: "A date, a range of dates, or a time in a field you can type in, with a button that opens a calendar or a list of times beside it. It is the compact date picker of iOS: the field shows the value, and the calendar comes only when you ask for it. Use it in forms, where a date is one field among others. To keep a month on the page, use a calendar."
kind: "component"
category: "Components"
group: "Form controls"
order: 28
sourcePath: "docs/components/date-field.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "date-field"
optional: true
---
# Date field

A date, a range of dates, or a time in a field you can type in, with a button that opens a calendar or a list of times
beside it. It is the compact date picker of iOS: the field shows the value, and the calendar comes only when you ask for
it. Use it in forms, where a date is one field among others. To keep a month on the page, use a [calendar](calendar.md).

**Any screen.** Beside the field on a wide screen, and as a sheet at the bottom of a phone.

Import `@abgin/css/components/date-field.css` or `abgin/components/date-field.css` with the tokens and base stylesheet,
and the stylesheets it uses: [input](input.md), [button](button.md), and [calendar](calendar.md). Mount
`@abgin/ui/date-field`, or use `@abgin/ui/auto`, which loads it when a page has a date field. For the glass look, also
import `@abgin/styles/glass/date-field.css`.

```html
<div class="field">
  <label class="field-label" for="due">Due date</label>
  <div class="date-field" data-presets="today tomorrow next-week">
    <input class="input" type="date" id="due" name="due" value="2026-12-24" />
  </div>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=date-field), with a range, a time,
days you cannot pick, and Persian.

```js
import { dateField } from "@abgin/ui/date-field";

for (const element of document.querySelectorAll(".date-field")) dateField.mount(element);
```

The inputs keep the values, so a form sends `2026-12-24`, or `14:30` for a time, whatever the field shows. Without the
script, people get the browser's own date and time inputs, which send the same.

## What the script adds

- **Typing in your language.** The date is typed in the order of the page's language, `12/24/2026` in the United States
  and `24.12.2026` in Germany, and the slashes or dots come by themselves. It uses the date format of
  [`@abgin/ui/input-format`](input-group.md#typing-with-a-format). A time is typed the same way.
- **A button at the end** with a calendar, or a clock for a time. It opens a panel beside the field, and Alt+Down opens it
  from the keyboard.
- **The panel**: the [calendar](calendar.md) for a date, two months side by side for a range, and the times of a day for
  a time. On a screen narrower than 40rem it is a sheet at the bottom, over a dimmed page.
- **A foot**: Today and Clear, as quiet buttons. For a range, it says the days you chose and how many there are.

## A range

Two date inputs in one date field make a range. They share one box, with a dash between them, and the calendar shows
two months. Pick the start, then the end: while you point at a day, the band shows where the range would end. The first
input is the start, the second the end, and the form sends both.

```html
<div class="field">
  <label class="field-label" for="from">Stay</label>
  <div class="date-field" data-presets="this-week last-7 last-30">
    <input class="input" type="date" id="from" name="from" aria-label="Arrival" />
    <input type="date" id="to" name="to" aria-label="Departure" />
  </div>
</div>
```

Name each end with `aria-label`: while an end is empty, the box shows the name, so people know which is which. The box
takes the classes of the first input, so `input-sm` or a field look styles the whole box.

## A time

An `<input type="time">` in a date field opens the times of the day, a `step` apart: every 30 minutes when there is no
step, or every 15 with `step="900"`. They are written as the language writes them, `2:30 PM` in English and `14:30` in
German. Times before `min` or after `max` show, but you can't choose them.

```html
<div class="date-field">
  <input class="input" type="time" name="meeting" step="900" min="08:00" max="19:00" aria-label="Meeting" />
</div>
```

## Quick choices

`data-presets` puts a row of buttons over the calendar, in the order you write them. One of them sets the field and
closes the panel.

| Name | For | What it sets |
|---|---|---|
| `today`, `tomorrow`, `yesterday` | a date | That day |
| `next-week` | a date | A week from today |
| `this-week`, `this-month`, `last-month` | a range | The first and last day of that week or month |
| `last-7`, `last-30` | a range | The last 7 or 30 days, up to today |

Today, tomorrow and yesterday come in the language of the page. The others are English until you name them.

## Days you cannot pick

`min` and `max` work as on the input. `data-disabled-days="weekend"` takes away the weekend where the language is spoken:
Saturday and Sunday in most places, Friday in Iran. Weekday numbers work too, from `0` for Sunday to `6` for Saturday.
`data-disabled-dates` lists single days, such as holidays.

```html
<div class="date-field" data-disabled-days="weekend" data-disabled-dates="2026-12-25 2026-12-26 2027-01-01">
  <input class="input" type="date" name="delivery" min="2026-12-21" max="2027-02-28" aria-label="Delivery" />
</div>
```

The calendar shows these days in gray. A day like that typed into the field is wrong, with the message in
`data-blocked`, so a [field](field.md) with `field-validate` shows it under the field.

## Words

Every word the field writes can be set on the `date-field`, for pages in other languages.

| Attribute | English |
|---|---|
| `data-choose-date`, `data-choose-time` | Choose a date, Choose a time (the name of the button) |
| `data-today`, `data-clear` | Today, Clear. `false` leaves the button out |
| `data-days` | {count} days |
| `data-pick-end` | Now pick the end |
| `data-blocked` | This day can't be chosen. |
| `data-` and a preset's name, such as `data-last-7` | Last 7 days |

## Languages and calendars

The field speaks the language of the page, from the nearest `lang`. A Persian page types and shows the Persian calendar
with Persian digits, and the week starts on Saturday. The values stay ordinary `yyyy-mm-dd` dates.

```html
<div class="field" dir="rtl" lang="fa">
  <label class="field-label" for="az">تاریخ</label>
  <div class="date-field" data-presets="last-7 this-month" data-last-7="۷ روز گذشته" data-this-month="این ماه" data-clear="پاک کردن" data-days="{count} روز">
    <input class="input" type="date" id="az" name="from" aria-label="از" />
    <input type="date" name="to" aria-label="تا" />
  </div>
</div>
```

## Read and set the value

Read it from the inputs or the form, as with any field. Choosing in the panel fires `input` and `change` on the input it
sets, as typing would. To set it from your code, set the input's value and fire `change`.

## Classes

The script draws everything but the `date-field` and its inputs. The classes are here so you can style the parts.

| Class | Use |
|---|---|
| `date-field` | The `<div>` around the input, or the two inputs of a range. |
| `date-field-button` | The button at the end that opens the panel: a calendar, or a clock for a time. |
| `date-field-box` | For a range, the box the two inputs share, in the look of an input. |
| `date-field-part` | One of the two inputs of a range, without a box of its own. |
| `date-field-dash` | The dash between the start and the end. |
| `date-field-panel` | The panel with the calendar or the times, beside the field or as a sheet. |
| `date-field-presets` | The row of quick choices. |
| `date-field-foot` | The row at the bottom, with Today and Clear. |
| `date-field-summary` | The days a range covers, in the foot. |
| `date-field-times` | The list of times. |
| `date-field-time` | One time in the list. |

## How it moves

| Moment | What you see |
|---|---|
| You press the button | It shrinks a little, then springs back |
| The panel opens | It fades in and grows from the field, as a menu does; it fades out the same way |
| The sheet opens on a phone | It slides up from the bottom, and the page dims |
| You point at a day of a range | The band reaches to that day, in a lighter tint, and the day gets a dashed ring |
| You point at a time | A faint wash fades in behind it |

With reduced motion the panel and the sheet appear at once, and nothing grows or slides.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-date-field-max-size` | `46rem` | The widest the panel gets |
| `--ab-date-field-inset` | `--ab-gap-group` (12px) | The space inside the panel |
| `--ab-date-field-offset` | `--ab-gap-tight` (6px) | The gap between the field and the panel |
| `--ab-date-field-radius` | `--ab-radius-container` | The corners of the panel |
| `--ab-date-field-bg`, `--ab-date-field-fg`, `--ab-date-field-border`, `--ab-date-field-shadow` | the overlay surface | The colors and shadow of the panel |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-date-field-face` | Unset | The date field: its painted face |

## Do and don't

| Do | Don't |
|---|---|
| Keep the `<input type="date">` or `<input type="time">` inside, so the form sends the value without a script. | Put a text input in it and read the date yourself. |
| Name each end of a range with `aria-label`, such as Arrival and Departure. | Leave the two ends unnamed. Nobody can tell the start from the end. |
| Set `min`, `max`, and the days you cannot pick on the field. | Check the days only on the server. People find out too late. |
| Offer quick choices people pick often, three to five. | Add a quick choice for every case. The calendar is there for the rest. |

## Accessibility

- The button is named "Choose a date" and the field's label, says that it opens a dialog, and whether it is open.
- The panel is a dialog named by the label. The calendar inside is a grid where the arrow keys move, and Enter chooses.
  The times are a list box: the arrow keys, Home, End, Page Up and Page Down move, and Enter chooses.
- Escape closes the panel and brings the focus back to the field. So does choosing, except the start of a range.
- The summary of a range is read out when it changes.
- A day you cannot pick says so, and typed in the field it is wrong, with a message a screen reader hears.

## Direction

Right to left, the button sits at the left end of the field, the start of a range is on the right, and the calendar runs
from right to left with its arrows trading places.

## Standard and glass

The panel is an overlay surface, like a [popover](popover.md): in Standard it floats over the page with a shadow. In
Glass it is frosted: also import `@abgin/styles/glass/date-field.css`. The calendar inside takes the look of the panel.

## Disabled

Disable the input to stop the whole field: the button is disabled too. A `readonly` input hides the button, since the
value can't change.

```html
<div class="date-field">
  <input class="input" type="date" name="day" value="2026-12-21" aria-label="Day" disabled />
</div>
```
