---
id: "field"
route: "/docs/components/field/"
title: "Field"
description: "Use a field to lay out a form control with its label, hint, and validation message."
kind: "component"
category: "Components"
group: "Form controls"
order: 8
sourcePath: "docs/components/field.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "field"
optional: false
---
# Field

Use a field to lay out a form control with its label, hint, and validation message.

```html
<div class="field">
  <label class="field-label" for="email">Email</label>
  <input class="input" id="email" type="email" required aria-describedby="email-hint" />
  <p class="field-hint" id="email-hint">We write once a month.</p>
</div>
```

A group of controls is a `<fieldset>` with a `<legend>`:

```html
<fieldset class="field">
  <legend class="field-label">Plan</legend>
  <label class="field-inline"><input class="radio" type="radio" name="plan" /><span class="field-label">Monthly</span></label>
  <label class="field-inline"><input class="radio" type="radio" name="plan" /><span class="field-label">Yearly</span></label>
</fieldset>
```

The [form validation example](../../examples/documentation/data-entry.html#field) keeps the hint available while it shows or clears an application error.

## Classes

Element: `<div> with <label for>`, `<fieldset> with <legend>`, `<label>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `field` | Base class |
| `field-label` | The label or legend |
| `field-hint` | Help text |
| `field-error` | The message of an invalid control |
| `field-xs`, `field-sm`, `field-md`, `field-lg`, `field-xl` | Size; `md` is the default |
| `field-inline` | A control beside its label |

The field size sets the label and descendant control sizes. An explicit size on a control takes precedence.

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

The decorative required mark needs `:has()`. Native `required` validation and semantics still apply when the mark is
unavailable.
