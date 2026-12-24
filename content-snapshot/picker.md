---
id: "picker"
route: "/docs/components/picker/"
title: "Picker"
description: "Turn a wheel to choose a value, like setting an alarm on iPhone. Use it for times, dates, durations, and short lists whose choices follow an order. For a long list with no order, a select is quicker."
kind: "component"
category: "Components"
group: "Form controls"
order: 34
sourcePath: "docs/components/picker.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "picker"
optional: true
---
# Picker

Turn a wheel to choose a value, like setting an alarm on iPhone. Use it for times, dates, durations, and short lists
whose choices follow an order. For a long list with no order, a [select](select.md) is quicker.

**Best on phones.** With a keyboard, typing is quicker, so on a desktop a [date or time input](input.md) often fits
better, or a [calendar](calendar.md) for dates.

Import `@abgin/css/components/picker.css` or `abgin/components/picker.css` alongside the tokens and base stylesheet. It
works without a script. For the full iPhone feel, mount `@abgin/ui/picker`, or use `@abgin/ui/auto`, which loads it
when a page has a picker.

```html
<fieldset class="picker">
  <legend class="visually-hidden">Alarm</legend>
  <div class="picker-wheel" role="radiogroup" aria-label="Hour">
    <label class="picker-item"><input type="radio" name="hour" value="6" /><span>6</span></label>
    <label class="picker-item"><input type="radio" name="hour" value="7" checked /><span>7</span></label>
    <label class="picker-item"><input type="radio" name="hour" value="8" /><span>8</span></label>
  </div>
  <div class="picker-wheel" role="radiogroup" aria-label="Minute">
    <label class="picker-item"><input type="radio" name="minute" value="29" /><span>29</span></label>
    <label class="picker-item"><input type="radio" name="minute" value="30" checked /><span>30</span></label>
    <label class="picker-item"><input type="radio" name="minute" value="31" /><span>31</span></label>
  </div>
  <div class="picker-wheel" role="radiogroup" aria-label="AM or PM">
    <label class="picker-item"><input type="radio" name="half" value="am" checked /><span>AM</span></label>
    <label class="picker-item"><input type="radio" name="half" value="pm" /><span>PM</span></label>
  </div>
</fieldset>
```

[Try it in the playground](../../examples/documentation/playground.html?component=picker), with every color, size, and
look, and its code for HTML, React, and Vue.

```js
import { picker } from "@abgin/ui/picker";

for (const element of document.querySelectorAll(".picker")) picker.mount(element);
```

Each wheel is a group of radio buttons with one name, and the checked one is its value, so a form sends it like any
other field. Check one row in each wheel, so the picker starts with a value. Put the text of a row in a `<span>`: the
text turns on the drum, and the label stays where it is, so the wheel stops exactly on it.

## How you turn it

- **Finger:** flick the wheel. It slows down and stops with a row on the band in the middle.
- **Trackpad or mouse wheel:** scroll over it.
- **Mouse:** click a row, and the wheel turns until it sits on the band. With the script you can also drag a wheel, or
  throw it.
- **Keyboard:** Tab to a wheel, then use the up and down arrow keys. Tab again for the next wheel.

Without the script the wheel still scrolls and snaps, and a click or the arrow keys still choose a row. The browser
can't tell which row stopped in the middle, though, so the band marks the row you chose instead.

## What the script adds

- The row that stops on the band is the value. The picker checks it and fires `input` and `change`, as a click would.
- A click or an arrow key turns the wheel until the row sits on the band.
- A mouse can drag a wheel, and a quick flick carries it on a little.
- A wheel never stops on a row you can't choose. It moves on to the nearest one you can.
- A picker that was hidden, such as one inside a closed popover, shows its value on the band when it opens.

## Read and set the value

Listen for `change` on the form, or read it with `FormData`:

```js
const form = document.querySelector("#alarm");

form.addEventListener("change", () => {
  const data = new FormData(form);
  console.log(`${data.get("hour")}:${data.get("minute")} ${data.get("half")}`);
});
```

To set a value from your own code, call `turnPicker(input)` with the radio to check. The wheel turns to it, and no
events fire, just as when you set `checked` yourself.

```js
import { turnPicker } from "@abgin/ui/picker";

turnPicker(form.querySelector("input[name=hour][value='9']"));
```

## Rows you can't choose

Disable a row's radio and it turns gray, and the wheel moves past it. A date picker uses this for the days a month
doesn't have. When the checked row becomes disabled, the wheel rolls back to the nearest row you can choose and fires
`change`, so picking February after the 31st lands on the 28th, as on iPhone.

```js
const daysIn = (year, month) => new Date(year, month, 0).getDate();

form.addEventListener("change", () => {
  const last = daysIn(Number(form.elements.year.value), Number(form.elements.month.value));
  for (const day of form.querySelectorAll("input[name=day]")) day.disabled = Number(day.value) > last;
});
```

## A word beside a wheel

A `picker-label` stays on the band next to a wheel, like the words of the timer on iPhone.

```html
<fieldset class="picker">
  <legend class="visually-hidden">Timer</legend>
  <div class="picker-wheel" role="radiogroup" aria-label="Hours">
    <label class="picker-item"><input type="radio" name="hours" value="0" checked /><span>0</span></label>
    <label class="picker-item"><input type="radio" name="hours" value="1" /><span>1</span></label>
  </div>
  <span class="picker-label" aria-hidden="true">hours</span>
  <div class="picker-wheel" role="radiogroup" aria-label="Minutes">
    <label class="picker-item"><input type="radio" name="minutes" value="15" checked /><span>15</span></label>
    <label class="picker-item"><input type="radio" name="minutes" value="16" /><span>16</span></label>
  </div>
  <span class="picker-label" aria-hidden="true">min</span>
</fieldset>
```

## Classes

| Class | Use |
|---|---|
| `picker` | The `<fieldset>` around the wheels, with the band in the middle. |
| `picker-wheel` | One wheel: a group of rows that share a radio name. |
| `picker-item` | A row: a `<label>` with a radio and its text in a `<span>`. |
| `picker-label` | A word that stays on the band beside a wheel, such as "hours". |

## How it moves

| Moment | What you see |
|---|---|
| You flick a wheel | It turns with the browser's own scroll physics and stops with a row on the band |
| Rows pass the middle | They lean back as they turn away, like the face of a drum, and fade toward the edges |
| You click a row or press an arrow key | The wheel turns smoothly until that row sits on the band |
| You let go of a mouse drag | The wheel carries on with the speed you let go at, then settles on a row |
| You pick a shorter month | The day wheel rolls back to the last day you can choose |

The drum follows the wheel, not the clock, so it stays with reduced motion; the script then turns a wheel at once
instead of smoothly. In a browser that can't link an animation to scrolling yet, such as Firefox today, the wheel is
flat and fades out at the top and bottom.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-picker-row` | `2rem` | The height of a row |
| `--ab-picker-rows` | `7` | How many rows tall the picker is |
| `--ab-picker-text` | title 3 size | The size of the text |
| `--ab-picker-gap` | `--ab-gap-related` (8px) | The space between wheels |
| `--ab-picker-inset` | `8px` | The space between the band and the sides of the picker |
| `--ab-picker-band` | the text color at 9% | The color of the band |
| `--ab-picker-band-radius` | control radius | The corners of the band |
| `--ab-picker-fade` | `0.35` | How faint the rows get at the top and bottom |
| `--ab-picker-max` | `24rem` | The widest the picker gets in a wide form, about the width of a phone |

A wheel centers its text. For a wheel of words, such as months, set `text-align: start` on it so they line up.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-picker-before-depth` | Unset | Its ::before part: its shadow |
| `--ab-picker-depth`, `--ab-picker-face`, `--ab-picker-fill`, `--ab-picker-radius` | Unset | The picker: its shadow, painted face, fill color and corners |

## Do and don't

| Do | Don't |
|---|---|
| Use it on phones for a few short values, like a time or a duration. | Use wheels for long lists like countries. A list with a search is quicker. |
| Start on a likely value, such as the current time. | Use it on a desktop where typing the value would be quicker. |

## Accessibility

- Each wheel is a radio group. Name it with `aria-label`, such as "Hour", and name the whole picker with a `<legend>`.
  Screen readers then say the wheel, the row, and where it is, such as "Hour, 7, 7 of 12".
- The arrow keys move one row at a time and skip rows you can't choose. Tab moves to the next wheel.
- The text keeps its full contrast on the band. Leaning and fading are only for the rows around it.
- Hide a `picker-label` from screen readers with `aria-hidden="true"` when the wheel's name already says it.

## Direction

In right-to-left text the first wheel is on the right, so a date reads in the order of the language. A wheel with
`text-align: start` lines its words up on the right.

## Standard and glass

The picker has no surface of its own. Put it on a card, a [sheet](sheet.md), or a [popover](popover.md), and it takes
their look in each appearance. The band is a light tint of the text color, so it reads on solid and glass alike.

## Disabled

Disable the fieldset to stop the whole picker. It fades and the wheels stop turning.

```html
<fieldset class="picker" disabled>…</fieldset>
```

To stop a single row, disable its radio, as in [rows you can't choose](#rows-you-cant-choose).
