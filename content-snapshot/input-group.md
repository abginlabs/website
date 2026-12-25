---
id: "input-group"
route: "/docs/components/input-group/"
title: "Input group"
description: "Use an input group when something belongs inside a field: an icon, https://, a currency, a unit, a button, or a counter. Everything in it shares one border and one focus ring, so people see one field."
kind: "component"
category: "Components"
group: "Form controls"
order: 32
sourcePath: "docs/components/input-group.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "input-group"
optional: true
---
# Input group

Use an input group when something belongs inside a field: an icon, `https://`, a currency, a unit, a button, or a counter.
Everything in it shares one border and one focus ring, so people see one field.

**Any screen.** On a touch screen the small buttons grow to 44 px, and the text to 16 px.

**Works without JavaScript.** The control inside is a plain input, textarea or select, and a form sends its value as
always. Icons, units, your own buttons, a label inside and the states need no script. The buttons that show, clear and
copy appear once `@abgin/ui/input-group` runs, since they would do nothing without it.

```html
<div class="field">
  <label class="field-label" for="site">Website</label>
  <div class="input input-group">
    <span class="input-addon">https://</span>
    <input id="site" name="site" />
  </div>
</div>
```

The box is an [input](input.md): it takes the colors, sizes and looks of one, such as `input-primary` and `input-sm`, and
every [field look](field.md#looks). Leave the control inside without a class.

[Try it in the playground](../../examples/documentation/playground.html?component=input-group), with every state, and
its code for HTML, React, and Vue. The [form example](../../examples/documentation/data-entry.html#input-group) has one
in a form.

## Icons and units

An icon or a `<span>` beside the text is quiet. An `input-addon` is a cell of its own behind a line. What stands before
the control is at the start, and what stands after it is at the end.

```html
<div class="input input-group">
  <span class="icon" aria-hidden="true"><svg>…</svg></span>
  <input type="search" name="q" aria-label="Search" />
  <kbd class="kbd">/</kbd>
</div>

<div class="input input-group">
  <span>$</span>
  <input name="price" inputmode="decimal" aria-label="Price in dollars" />
  <span class="input-addon">per kg</span>
</div>
```

A small choice or an action can be an addon too:

```html
<div class="input input-group" dir="ltr">
  <select class="input-addon" name="country" aria-label="Country code">
    <option>+49</option>
    <option>+98</option>
  </select>
  <input type="tel" name="phone" aria-label="Phone" />
</div>
```

## Buttons

A [button](button.md) fits into the end and follows the corners of the field:

```html
<div class="input input-group">
  <input name="coupon" aria-label="Coupon" />
  <button type="button" class="btn">Apply</button>
</div>
```

Three buttons do their work by themselves. They are empty: they draw their own picture, so give each one a name.

```html
<div class="input input-group">
  <input type="password" name="password" autocomplete="new-password" aria-label="Password" />
  <button type="button" class="input-reveal" aria-label="Show password"></button>
</div>
<div class="input input-group">
  <input name="city" value="Shiraz" aria-label="City" />
  <button type="button" class="input-clear" aria-label="Clear"></button>
</div>
<div class="input input-group">
  <input value="ab_7f3k-92md" readonly aria-label="Your key" />
  <button type="button" class="input-copy" aria-label="Copy"></button>
</div>
```

```js
import { inputGroup } from "@abgin/ui/input-group";

for (const element of document.querySelectorAll(".input-group")) inputGroup.mount(element);
// or let @abgin/ui/auto mount every input group, now and later
```

| Button | What it does |
|---|---|
| `input-reveal` | Shows the password and hides it again. The caret stays where it is. Before the form is sent the password is hidden, so the browser can still offer to save it |
| `input-clear` | Empties the field, sends `input` and `change` as typing would, and puts the caret back. It shows only while there is text |
| `input-copy` | Copies the text and shows a check for a moment. Where copying isn't allowed, it marks the text instead |

For an action of your own, put a picture in an `input-action`.

## A counter, and a textarea that grows

```html
<div class="input input-group input-group-grow">
  <textarea name="note" maxlength="120" aria-label="Note"></textarea>
  <div class="input-bar"><span class="input-count"></span></div>
</div>
```

The script writes the counter: "19 / 120", or only the number without a `maxlength`. In the last tenth it turns to the
warning color, and at the end to the error color. A screen reader hears how much is left when the end comes near and
when it is reached, not at every letter. `input-bar` is a row for the counter and for small buttons.

## The label inside

```html
<div class="input input-group">
  <label class="input-float"><span>Full name</span><input name="name" placeholder=" " /></label>
</div>
```

The label stands in the field and moves up when someone starts to type. Keep the `placeholder=" "`: the style needs it to
see that the field is empty. An example in the placeholder shows once the field has the focus.

## What a password needs

```html
<div class="field">
  <label class="field-label" for="new">New password</label>
  <div class="input input-group">
    <input id="new" type="password" autocomplete="new-password" />
    <button type="button" class="input-reveal" aria-label="Show password"></button>
  </div>
  <ul class="input-rules">
    <li data-pattern=".{8}">8 letters or more</li>
    <li data-pattern="\d">A number</li>
    <li data-pattern="\p{Lu}">A capital letter</li>
  </ul>
</div>
```

`@abgin/ui/input-rules` looks for the input in the same `field`. Each rule is a regular expression of yours, and gets its
check once the text matches. A [progress](progress.md) over them, which the script writes, fills up in the color of
danger, warning or success; name it with `data-strength` on the list ("Strength" without it). It says how many rules
are met when someone goes to it, not on every letter. It only shows: put the same rules in the `pattern` and
`minlength` of the input, and check again on your server.

## Typing with a format

`@abgin/ui/input-format` writes numbers, money, dates, times, phones, cards and postcodes the way people read them while
they type, and the form still gets the plain value. People see `1,234.50`, and the form sends `1234.50`. Put
`input-format` on the control and `data-format` on it to say what it holds.

```html
<div class="field">
  <label class="field-label" for="price">Price</label>
  <div class="input input-group">
    <span class="input-currency"></span>
    <input id="price" name="price" class="input-format" type="number" data-format="money" data-currency="EUR" />
  </div>
</div>
```

Without the script the control is what its `type` says: a number, date or time field of the browser, which still works
and sends the same value. A plain input works on its own too: `<input class="input input-format" data-format="phone">`.

| `data-format` | What people see | What the form gets |
|---|---|---|
| `number` | `1,234`, in the marks of the language | `1234` |
| `money` | `1,234.50`, with the decimals of the currency | `1234.50` |
| `date` | `12/21/2026`, `21.12.2026`, `1405/09/30`, in the order and calendar of the language | `2026-12-21` |
| `time` | `09:30` | `09:30` |
| `expiry` | `12/28`, the end of a card | `12/28` |
| `phone` | `+98 912 345 6789` | `+989123456789` |
| `card` | `4242 4242 4242 4242`, or 4-6-5 for American Express | `4242424242424242` |
| `postcode` | `K1A 0B1`, with the country from `data-country` or the `lang` | `K1A 0B1` |

**Numbers and money.** The groups and the decimal mark are those of the nearest `lang`: `1.234,50` on a German page. A
minus is there only where `min` is below zero. A number has as many decimals as its `step` (or `data-decimals`), and
money as many as its currency. The arrow keys go up and down by the `step`. An `input-currency` in the same group gets
the symbol, on the side where the language writes it. A pasted price such as `$1,234.56` or `1.234,56 €` comes out right
whatever the marks of the page.

**Patterns.** `data-mask` is a pattern of your own: `#` is a digit, `A` a letter, `*` either, and any other character
stands there by itself. Write `\#`, `\A` or `\*` for one of those three, and put a `?` before the part that can be left
out. `data-mask="\A\B-####"` writes `AB-1042`. Phones, cards and postcodes have patterns already: a phone finds its
pattern from the country code typed, a card from its first digits, and a postcode from the country (17 countries; others
take capital letters and digits). An `input-brand` in the same group shows the brand of the card, as its name or as the
picture with the same `data-brand` inside it. The fixed characters come by themselves while you type, Backspace goes over
them, and the caret stays with what you typed.

```html
<div class="input input-group" dir="ltr">
  <select class="input-addon" aria-label="Country code">
    <option data-mask="### ### ####">+1</option>
    <option data-mask="## ## ## ## ##">+33</option>
  </select>
  <input class="input-format" type="tel" name="phone" aria-label="Phone" />
</div>
```

A `<select>` in the same group can pick the pattern: the `data-mask` of its chosen option. The number stays as typed and
takes the pattern of the new country.

**Dates and times.** A 4 for a month can only be 04, so its zero comes by itself, and so does the mark after it. Two digits
of a year are this century. The placeholder shows the order of the language, with the last day of this year. A day that
does not exist sends nothing and is wrong.

**Persian and Arabic digits.** Digits typed as ۱۲۳ or ١٢٣ are read as 123 in every format. `data-digits="native"` also
shows the digits of the language: `۲٬۴۵۰٬۰۰۰` on a Persian page. A form gets the digits 0 to 9 either way. A Persian page
types a date in the Persian calendar and sends the same `2026-12-21` as any other.

**What is wrong.** `min`, `max` and `step` work as on the browser's own fields, and a pattern that is not finished is
wrong too. The words are the browser's, or the field's own: `data-min`, `data-max`, `data-step` and `data-pattern` on the
[field](field.md). A browser without a date or time field of its own says that a day is out of range in the words for
a wrong format, unless the field gives its own.

**In a script.** Each change fires `abgin:value` on the input, with `detail.value` (what the form gets) and `detail.text`
(what people see). `readValue(input)` gives the plain value, and `writeValue(input, "2026-12-21")` shows one.

## States

| State | How to set it | What you see |
|---|---|---|
| Focus | the control has it | One ring around the whole box |
| Loading | `aria-busy="true"` on the group | A small spinner at the end |
| Right | `data-state="valid"` on the group | A green border and a check |
| Right, by itself | `input-group-check` | The same, once the browser finds what someone typed valid |
| Invalid | `aria-invalid="true"` on the control, or `:user-invalid` | A thicker border in the error color. The message is the [field's](field.md) |
| Read-only | `readonly` on the control | Flat, in a dashed line. Copy still works, clear is gone |
| Disabled | `disabled` on the control | Muted text on a flat field. Disable your own buttons too |

## Classes

Element: a `<div>` around an `<input>`, `<textarea>` or `<select>`. JavaScript: optional, `@abgin/ui/input-group`,
`@abgin/ui/input-rules` for password rules, and `@abgin/ui/input-format` for typing with a format.

| Class | Meaning |
|---|---|
| `input-group` | Base class, together with `input` |
| `input-addon` | A cell of its own behind a line: text, a `<select>` or a `<button>` |
| `input-float` | A `<label>` with a `<span>` and the control: the label inside the field |
| `input-bar` | A row over or under a textarea |
| `input-action` | A small button with a picture of yours |
| `input-reveal` | A button that shows the password |
| `input-clear` | A button that empties the field |
| `input-copy` | A button that copies the text |
| `input-count` | How much is written |
| `input-rules` | A list of what a password needs |
| `input-strength` | The [progress](progress.md) over the rules, written by `@abgin/ui/input-rules` |
| `input-format` | A control that `@abgin/ui/input-format` writes while you type: numbers, money, dates, phones and cards. See [Typing with a format](#typing-with-a-format) |
| `input-currency` | The currency symbol the script finds out |
| `input-brand` | The brand of a card number, which the script finds out |
| `input-group-check` | Shows the check by itself |
| `input-group-grow` | A textarea that grows with its text |

## How it moves

| Moment | What you see |
|---|---|
| Label inside | It moves up and gets smaller in `--ab-duration-fast` |
| Show password | A stroke through the eye draws itself |
| Password rules | The bar grows, and a rule fades to the text color |

With reduced motion each jumps.

## Words of your own

What a screen reader hears is English. For another language, set the words on the group:

| Attribute | Default |
|---|---|
| `data-copied` | Copied. |
| `data-failed` | Couldn't copy. Press Ctrl+C or Command+C. |
| `data-left` | {left} characters left |
| `data-done`, on `input-rules` | Done |
| `data-strength`, on `input-rules` | Strength |

The numbers of the counter follow the nearest `lang`, so a page in Persian shows ۱۹ / ۱۲۰.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-input-group-gap` | `--ab-gap-tight` (6px) | The space between the text and what stands beside it |
| `--ab-input-group-inset` | `--ab-space` (4px) | The space between a button and the border |
| `--ab-input-group-icon` | 1.15em | The size of icons, marks and the pictures of the small buttons |
| `--ab-input-group-rows` | 2 | How many lines a textarea shows at least |
| `--ab-input-group-max-rows` | 10 | How many lines `input-group-grow` shows before it scrolls |

The box follows the [tokens of an input](input.md#customize-it).

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-input-group-focus-motion` | Unset | The input group: its motion when focused |

## Do and don't

| Do | Don't |
|---|---|
| Put a unit or a scheme in the field when people would otherwise type it: `https://`, `kg`. | Put a unit only in the placeholder. It is gone when people type. |
| Keep one or two things in a field. | Fill it with buttons until there is no room for the text. |
| Use a plain button inside, and keep the filled one for the form. | Put a second main action in a field. |
| Use labels above in long forms, and labels inside where room is short. | Mix both in one form. |

## Accessibility

- The control needs a name: a `<label for>`, an `input-float`, or `aria-label`. The text of an addon isn't part of it, so
  say the unit there or in the hint where it matters.
- The empty buttons need an `aria-label`. `input-reveal` says whether it is pressed; keep its name the same.
- Icons beside the text are decoration: give them `aria-hidden="true"`.
- A press on an icon or a unit puts the caret in the field.
- Every small button is at least 24 px, and 44 px on a touch screen.

## Direction

Start and end follow the direction of the page. `https://`, `+49` and other text in an addon keep their own order. For a
phone number set `dir="ltr"` on the group, so the country code stays in front of the number, in the order a phone number
is written, also on a page that reads from right to left. Numbers, money and dates on such a page start at the right as
other text does, and the currency stands where the language writes it.

## Standard and glass

A field stays solid in glass, so text is easy to read in it. A button in it gets a light gray fill, since clear glass on a
solid field would not show.
