---
id: "popover"
route: "/docs/components/popover/"
title: "Popover"
description: "Use a popover to reveal supplementary content or controls beside a trigger."
kind: "component"
category: "Components"
group: "Overlays"
order: 99
sourcePath: "docs/components/popover.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "popover"
optional: false
---
# Popover

Use a popover to reveal supplementary content or controls beside a trigger.

**Any screen.**

```html
<button type="button" class="btn" popovertarget="share">Share</button>
<div class="popover" popover id="share" role="dialog" aria-label="Share">
  <p>Anyone with the link can view this.</p>
  <button type="button" class="btn btn-sm btn-primary">Copy link</button>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=popover), with every color, size, and
look, and its code for HTML, React, and Vue.

The [review criteria example](../../examples/documentation/navigation.html#popover) shows a short panel with a close button. The trigger opens it with native popover markup.

## Classes

Element: `<div popover>`. JavaScript: optional (`@abgin/ui/popover`).

| Class | Meaning |
|---|---|
| `popover` | Base class |
| `popover-xs`, `popover-sm`, `popover-md`, `popover-lg`, `popover-xl` | Size; `md` is the default |

The browser manages opening, outside dismissal, Escape, nesting, and focus return for `popover="auto"`. Use a button or
script to close `popover="manual"`. For application commands use a [dropdown](dropdown.md). For a decision that blocks
the page use a [modal](modal.md). For a short control description use a [tooltip](tooltip.md).

## Placement

`data-placement="<side> <align>"`, as for the [dropdown](dropdown.md). The default is `block-end center`.

## JavaScript

Optional:

```js
import { popover } from "@abgin/ui/popover";

popover.mount(document);
```

Mount once to handle current and dynamically added popovers. The behavior synchronizes `aria-expanded`, supplies
fallback positioning, and manages focus and position when the trigger or panel changes. Use the native `showPopover()`,
`hidePopover()`, `beforetoggle`, and `toggle` APIs.

## Keyboard

Enter and Space on the button; Tab goes from the button into the panel; Escape closes the innermost popover and returns focus.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-popover-bg` | the page color | The fill. Glass makes it see-through |
| `--ab-popover-fg` | the text color | The text |
| `--ab-popover-border` | the border color | The line around it |
| `--ab-popover-shadow` | `--ab-elevation-3` | The shadow |
| `--ab-popover-radius` | `--ab-radius-container` | The corners |
| `--ab-popover-padding` | `16px` | The space inside. It grows with very round corners ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-popover-max-size` | `20rem` | The widest it gets |
| `--ab-popover-offset` | `--ab-gap-tight` (6px) | The space between the button and the popover |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-popover-face` | Unset | The popover: its painted face |

## Do and don't

| Do | Don't |
|---|---|
| Use it for a little more about something, or a small form tied to a button. | Put a long form or a step people must not miss in a popover. |
| Keep it small enough to read at a glance. | Open it on hover. A [tooltip](tooltip.md) does that. |

## Accessibility

- A panel with controls has a role and a name (`role="dialog"` or `role="group"`, `aria-label`). A panel of text needs none.
- Focus stays on the button when it opens; `autofocus` in the panel moves it.

## Responsive

The panel fits within the viewport, and excess content scrolls inside it.

## Direction

Sides and alignments are those of the panel's direction, also when it changes while the panel is open.

## How it moves

| Moment | What you see |
|---|---|
| Open | The panel grows out of its button, from half its size, on the smooth spring, and fades in quickly |
| Close | It shrinks back toward the button and fades out, faster than it came |

It grows the same way as a [dropdown menu](dropdown.md#how-it-moves), also when it flips to the other side. With reduced
motion it appears in place, at full size.

## Standard and glass

The panel uses the `overlay` surface role. In glass appearance it follows the
[same rendering rules as a dropdown](dropdown.md#standard-and-glass).

## Fallbacks

See [dropdown fallbacks](dropdown.md#fallbacks) for browsers without popovers or CSS anchor positioning.
