---
id: "code-entry"
route: "/docs/components/code-entry/"
title: "Code entry"
description: "Use code entry for a short code that people copy from somewhere else: the six digits a text message or an email sends to sign in, or a code on a gift card. Each character gets a box of its own, so people can see how much is left and check the code at a glance."
kind: "component"
category: "Components"
group: "Form controls"
order: 24
sourcePath: "docs/components/code-entry.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "code-entry"
optional: true
---
# Code entry

Use code entry for a short code that people copy from somewhere else: the six digits a text message or an email sends
to sign in, or a code on a gift card. Each character gets a box of its own, so people can see how much is left and
check the code at a glance.

**Any screen.** On a phone, the number keypad comes up, and the phone offers the code from the latest text message
above it. On a computer, people type it or paste it.

```html
<label for="code">Enter the code we sent to ••• 4567</label>
<div class="code-entry">
  <input
    id="code"
    type="text"
    inputmode="numeric"
    autocomplete="one-time-code"
    maxlength="6"
    pattern="[0-9]{6}"
  />
</div>
```

```js
import { codeEntry } from "@abgin/ui/code-entry";

codeEntry.mount(document.querySelector(".code-entry"));
```

[Try it in the playground](../../examples/documentation/playground.html?component=code-entry), with every color and
size, and its code for HTML, React, and Vue.

The [data entry example](../../examples/documentation/data-entry.html#code-entry) checks the code as soon as the last
digit is in, and shakes the boxes when it is wrong.

## Classes

Element: a `<div>` around one `<input>`. JavaScript: optional, `@abgin/ui/code-entry`, which `@abgin/ui/auto` mounts on
every `code-entry`.

| Class | Meaning |
|---|---|
| `code-entry` | Base class. The input inside is drawn as one box per character |
| `code-entry-primary`, `code-entry-secondary`, `code-entry-accent`, `code-entry-neutral`, `code-entry-info`, `code-entry-success`, `code-entry-warning`, `code-entry-error` | The color of the boxes' edges and the ring. Without one, the edges are those of a text field and the ring takes the focus color |
| `code-entry-xs`, `code-entry-sm`, `code-entry-md`, `code-entry-lg`, `code-entry-xl` | Size of the boxes and the characters; `md` is the default, with boxes of 44 by 52 px |

## One field, many boxes

The boxes are a drawing. Underneath, it is one ordinary field, so everything people expect from a field works:

- **How many boxes:** `maxlength`, from 4 to 8. Without it, there are 6.
- **The keypad:** `inputmode="numeric"` brings up digits on a phone. Leave it out for codes with letters.
- **The code from a text message:** `autocomplete="one-time-code"` lets the phone offer it.
- **Typing, deleting, and pasting** a whole code work as in any field, as do the arrow keys and undo.
- **A complete code:** `pattern="[0-9]{6}"` makes the field valid only with six digits. Listen for `input` and check
  `input.validity.valid` to send the code as soon as it is complete.
- **A wrong code:** set `aria-invalid="true"` on the input. The boxes turn red and shake once. Remove it when people
  start typing again. The example empties the field after the shake, as iPhone does, so the next try starts in the
  first box.

The characters line up with the boxes because the field uses the monospace font.

## Codes in groups

`data-groups="3 3"` splits the boxes into groups with a dash between them, as many sign-in messages write a code, and
`"4 4"` makes two groups of four, as for a licence key. A code pasted with or without its space, such as `482 913` or
`482913`, fills every box, and the form still gets the characters only. It needs the script; without it the boxes are
in one row.

```html
<label for="code-groups">Enter the code we sent to ••• 4567</label>
<div class="code-entry" data-groups="3 3">
  <input id="code-groups" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" />
</div>
```

## How it moves

| Moment | What you see |
|---|---|
| Type | The ring springs to the next box. With the script, a caret blinks in the middle of an empty box |
| Focus | With the script, the ring fades in around the box the next character goes in. Without it, every box takes the focus color |
| Wrong code | The boxes turn red and shake from side to side once, as on iOS. Reduced motion keeps them still |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-code-entry-color` | none | The color of the edges and the ring |
| `--ab-code-entry-text` | the color, mixed with the text color | The color as the edges and the ring use it, with contrast against the page |
| `--ab-code-entry-box` | `2.75rem` | The width of a box |
| `--ab-code-entry-height` | `3.25rem` | The height of the boxes |
| `--ab-code-entry-gap` | `--ab-gap-related` (8px) | The space between boxes |
| `--ab-code-entry-radius` | `--ab-radius-control` | The corners of a box |
| `--ab-code-entry-font-size` | `1.5rem` | The size of the characters |
| `--ab-code-entry-bg` | `--ab-color-base-100` | The fill of a box |
| `--ab-code-entry-border` | `--ab-color-border-strong` | The edges of the boxes |
| `--ab-code-entry-ring` | the focus color | The ring around the box where the next character goes, and the caret |
| `--ab-code-entry-at` | `0` | The box the ring is around, counted from 0. The script sets it |

## Do and don't

| Do | Don't |
|---|---|
| Say where the code was sent, such as "the code we sent to ••• 4567". | Ask for "the code" with nothing to say which one. |
| Send the code as soon as the last character is in. | Make people find and press a button after the last digit. |
| Offer a way to get a new code, and say how long the code lasts. | Lock people out after one wrong code. |

## Accessibility

- It is one field, so a screen reader says its label and "text field" once, and reads the code as people type it.
  Give it a `<label>`.
- Put what the code looks like in a hint, such as "Six digits", and link it with `aria-describedby`.
- A wrong code is red and shakes, so say it in words too, in a status message near the field.
- With `aria-invalid="true"`, a screen reader says "invalid entry" as well.
- The boxes have the edges of a text field, at 3:1 against the page. The ring has the width of the focus ring.
- In forced colors, the boxes have text-colored edges and the ring takes the highlight color.

## Direction

The boxes always run left to right, as digits do, also on a right-to-left page. Put the label and the hint where the
page's direction puts them.

## Standard and glass

Code entry looks the same in both appearances, like the other text fields. Its boxes are solid, so the characters
stay sharp on glass too.

## Disabled

Add `disabled` to the input. The boxes fade to half strength, and the field takes no text.

## Unsupported

Variants and shapes. Codes longer than 8 characters: use an ordinary [input](input.md), with the code split into
groups in the hint.

## Limits

- The boxes need the monospace font. A theme whose `--ab-font-mono` has digits of different widths puts the characters
  off center.
- Without the script, the caret is at the start of the box the next character goes in, not in its middle.
