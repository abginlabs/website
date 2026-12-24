---
id: "field"
route: "/docs/components/field/"
title: "Field"
description: "Use a field to lay out a form control with its label, hint, and validation message."
kind: "component"
category: "Components"
group: "Form controls"
order: 29
sourcePath: "docs/components/field.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "field"
optional: false
---
# Field

Use a field to lay out a form control with its label, hint, and validation message.

**Any screen.**

```html
<div class="field">
  <label class="field-label" for="email">Email</label>
  <input class="input" id="email" type="email" required aria-describedby="email-hint" />
  <p class="field-hint" id="email-hint">We write once a month.</p>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=field), with every color, size, and
look, and its code for HTML, React, and Vue.

A group of controls is a `<fieldset>` with a `<legend>`:

```html
<fieldset class="field">
  <legend class="field-label">Plan</legend>
  <label class="field-inline"><input class="radio" type="radio" name="plan" /><span class="field-label">Monthly</span></label>
  <label class="field-inline"><input class="radio" type="radio" name="plan" /><span class="field-label">Yearly</span></label>
</fieldset>
```

Fields go in a group the same way, and a [stack](stack.md) keeps the groups apart. Each label then belongs to its own
field, and each field to its own group. The title of such a group is a step larger and bolder than the labels in it:

```html
<form class="stack stack-lg">
  <fieldset class="field">
    <legend class="field-label">Contact</legend>
    <div class="field"><label class="field-label" for="name">Name</label><input class="input" id="name" /></div>
    <div class="field"><label class="field-label" for="mail">Email</label><input class="input" id="mail" type="email" /></div>
  </fieldset>
  <fieldset class="field">
    <legend class="field-label">Card</legend>
    <div class="field"><label class="field-label" for="number">Card number</label><input class="input" id="number" /></div>
    <div class="field"><label class="field-label" for="expiry">Expiry</label><input class="input" id="expiry" /></div>
  </fieldset>
</form>
```

| Between | Gap |
|---|---|
| A label, its control, and its hint | tight (6px) |
| Radio buttons or checkboxes in one group | related (8px) |
| Fields in one group | group (16px) |
| Groups, in a `stack-lg` | section (32px) |

The [form validation example](../../examples/documentation/data-entry.html#field) keeps the hint available while it shows or clears an application error.

## Classes

Element: `<div> with <label for>`, `<fieldset> with <legend>`, `<label>`. JavaScript: optional, `@abgin/ui/field`.

| Class | Meaning |
|---|---|
| `field` | Base class |
| `field-label` | The label or legend |
| `field-hint` | Help text. Under a control people type in, it starts where the typed text starts |
| `field-error` | The message of an invalid control |
| `field-optional` | The word "Optional" in a label |
| `field-xs`, `field-sm`, `field-md`, `field-lg`, `field-xl` | Size; `md` is the default |
| `field-inline` | A control beside its label |
| `field-validate` | The error shows by itself, only while the control is wrong |

The field size sets the label and descendant control sizes. An explicit size on a control takes precedence.

## Looks

A look changes how every field in it is drawn: its fill, its edge, its line and its depth. Put the class on a control, a
group, a `.field`, or a whole `<form>` or `<fieldset>`, and every field inside follows it. It changes the edges only,
never the gaps, so a form keeps its rhythm. Use one look for a whole form.

| Class | Looks like |
|---|---|
| `field-box` | An edge all around and a light fill: the look without a class |
| `field-filled` | A tint and a line under it, round at the top |
| `field-outline` | An edge all around; a label inside moves into a gap in it |
| `field-underline` | Only a line under the text |
| `field-ghost` | Nothing until you point at it or type |
| `field-solo` | A slab that stands on the page and comes forward while you type |
| `field-solo-filled` | A tint that lifts into a slab while you type |
| `field-solo-inverted` | A slab that turns over to the dark side while you type |

```html
<form class="stack field-outline">
  <div class="field"><label class="field-label" for="who">Name</label><input class="input" id="who" /></div>
  <div class="input input-group">
    <label class="input-float"><span>Email</span><input type="email" placeholder=" " /></label>
  </div>
</form>
```

The looks work on every control you type in or choose from: `input` of every type, `textarea`, `select`, `combobox`,
`search`, `stepper`, `file-input`, `code-entry` and `input-group`. A checkbox, a radio, a switch and a range keep
their own look in the same form. With a label inside, every look has the same height, so a row of mixed fields lines up.

Each style draws the looks out of its own material: a sunk well, a carved groove and a raised pebble in Neumorphism,
frosted slabs in Glass. A style sets the `--ab-field-*` values; your own theme can too.

## How it moves

| Moment | What you see |
|---|---|
| Focus | A light spreads in the field, and along its line, from the point where it was touched. The label takes the focus color |
| Label inside | It glides up on a spring; in `field-outline` the edge opens a gap for it. The example text comes after it |
| Error | The message slides in. A field left with a wrong value gives one short nudge |
| Reduced motion | Nothing travels; colors and the light only fade |

## Validation

Check values in the browser or on the server. To present a validation error, set `aria-invalid="true"`, show the
error text, and include its ID alongside the hint IDs in `aria-describedby`. When the value is valid, hide or remove
the error, remove `aria-invalid`, and keep the hint IDs.

```html
<label class="field-label" for="code">Verification code</label>
<input class="input" id="code" name="code" inputmode="numeric" aria-invalid="true" aria-describedby="code-hint code-error" />
<p class="field-hint" id="code-hint">Use the code from your confirmation email.</p>
<p class="field-error" id="code-error">Enter the 6 digits of the code.</p>
```

Without `aria-invalid`, controls show the browser's own state after the user's input (`:user-invalid`).

### Errors that show by themselves

With `field-validate` the rules are the control's own, such as `required`, `type`, `minlength` and `pattern`. The error
stays hidden until someone leaves the control or sends the form with a wrong value:

```html
<div class="field field-validate" data-required="Enter your email." data-type="That isn't an email address yet.">
  <label class="field-label" for="mail">Email</label>
  <input class="input" id="mail" name="mail" type="email" required />
  <p class="field-error"></p>
</div>
```

```js
import { field } from "@abgin/ui/field";

for (const element of document.querySelectorAll(".field-validate")) field.mount(element);
// or let @abgin/ui/auto mount them, now and later
```

The script writes the message, connects it to the control, and takes it away as soon as the value is right. When a form is
sent, the first wrong field gets the focus. Say what is wrong in your own words with an attribute for each reason:

| Attribute | Shows when |
|---|---|
| `data-required` | Nothing is entered |
| `data-type` | It isn't an email address, a web address or a number |
| `data-pattern` | It doesn't match the `pattern` |
| `data-short`, `data-long` | It has fewer or more letters than `minlength` or `maxlength` |
| `data-min`, `data-max`, `data-step` | A number or a date is out of range, or between two steps |

Without one, the text already in the `field-error` shows, or else the browser's own message in its language. Without the
script, a `field-error` with a text still shows and hides by itself.

For an answer from your server, use the browser's own way: `control.setCustomValidity("That name is taken")`, then
`control.reportValidity()`. Set it to `""` when someone changes the value.

## Required or optional

A required control gets a star by itself. Where most fields are required, mark the few others instead:

```html
<div class="field">
  <label class="field-label" for="company">Company <span class="field-optional">Optional</span></label>
  <input class="input" id="company" name="company" />
</div>
```

Use one of the two in a form, not both.

## Disabled

A field follows its control: when the input, select, or checkbox inside it is `disabled`, the label turns muted. Text
fields stay readable instead of fading, so people can still read what was entered.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-field-font-size` | `--ab-control-text-md` | The size of the label. The error is a little smaller. The size classes set it |
| `--ab-field-gap` | `--ab-gap-tight` (6px) | The space between the label, the control, and the hint. In a group it is the space between the choices (8px) or the fields (16px) |

A look fills these slots, and every field inside reads them. Set them on a look class, or on a form of your own, to make
a look of your own. Without a look class each control keeps the values of the box.

| Token | Default | What it changes |
|---|---|---|
| `--ab-field-fill`, `--ab-field-fill-hover`, `--ab-field-fill-on` | the well fill of the style | The fill at rest, under the pointer, and while you type |
| `--ab-field-ink-on`, `--ab-field-muted-on`, `--ab-field-tint` | the text colors, `1` | The text and the quiet text while you type, and whether the label takes the focus color (`0` for a look that turns over) |
| `--ab-field-edge`, `--ab-field-share` | the strong border color, `1` | The edge, and how much of it shows (`0` for none) |
| `--ab-field-depth`, `--ab-field-depth-on` | the well shadow of the style | The depth at rest and while you type |
| `--ab-field-radius`, `--ab-field-radius-tall` | `--ab-radius-control` | The corners of one line and of a field with several |
| `--ab-field-foot` | `1` | `0` squares the bottom corners, under a line |
| `--ab-field-ring`, `--ab-field-halo`, `--ab-field-halo-blur` | `1`, `1`, `3px` | The ring of the focus color around the edge, and the soft halo outside it |
| `--ab-field-line`, `--ab-field-rule`, `--ab-field-line-size`, `--ab-field-line-lit` | `0`, the strong border color, the border width, the focus width | The line under the text: whether it shows, its color, and how thick it is at rest and lit |
| `--ab-field-groove` | none | A picture for the line, such as a carved groove |
| `--ab-field-glow` | `9%` | How strong the light is that spreads in the field on focus |
| `--ab-field-notch` | `0` | `1` opens a gap in the edge for a label inside |
| `--ab-field-text-halo`, `--ab-field-text-quiet` | none | The halo and the quiet ink of text that stands on the page itself, in a look with no fill |
| `--ab-field-font` | not set | The font of what is typed in a field. Without it a field takes the theme's text font, then the style's, then `--ab-font-field` |
| `--ab-field-cell`, `--ab-field-cell-edge`, `--ab-field-cell-sink`, `--ab-field-cell-cast` | the fill, the strong border color, `0px`, none | The boxes of a code entry: their fill, edge, depth, and shadow |
| `--ab-field-x` | the middle | Where the light starts. `@abgin/ui/field` sets it to the point where the field was touched |

## Do and don't

| Do | Don't |
|---|---|
| Give every control a visible label. | Use a placeholder as the label. It disappears when people type. |
| Put a hint under the control before a mistake happens: "At least 8 characters". | Show an error before people have finished typing. |
| Say how to fix an error: "Enter a date after today". | Write only "Invalid". |

## Accessibility

- Connect labels and messages using `for` and `aria-describedby` with existing IDs. Use `<fieldset>` and `<legend>` to
  label a group.
- The required and error marks are decorative. Convey the state with `required` and a text message. Browsers without
  support for alternative text on generated content may announce the mark.
- The built-in themes target 4.5:1 contrast for muted labels on disabled controls.

## Direction

Labels, marks, and inline controls follow the inline axis. Fields for addresses, numbers, or code can have their own direction:
`<input class="input" type="email" dir="ltr" />`.

## Standard and glass

No material in either appearance.

## Limits

The decorative required mark and the wider gaps of a group need `:has()`. Native `required` validation and semantics still apply when the mark is
unavailable.
