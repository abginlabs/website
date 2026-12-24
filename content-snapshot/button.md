---
id: "button"
route: "/docs/components/button/"
title: "Button"
description: "Use <button> for an action and an <a href> with the same classes when the control leads to another page."
kind: "component"
category: "Components"
group: "Actions"
order: 12
sourcePath: "docs/components/button.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "button"
optional: false
---
# Button

Use `<button>` for an action and an `<a href>` with the same classes when the control leads to another page.

**Any screen.**

```html
<button type="button" class="btn btn-primary">Save changes</button>
<a class="btn btn-outline" href="/plans">Compare plans</a>
<button type="button" class="btn btn-square" aria-label="Add"><svg aria-hidden="true">...</svg></button>
```

[Try it in the playground](../../examples/documentation/playground.html?component=button), with every color, size, and
look, and its code for HTML, React, and Vue.

## Icons

A button can hold an icon, text, or both. Put the icon before the text, or after it for something that moves forward.

```html
<button type="button" class="btn btn-circle" aria-label="Add"><svg aria-hidden="true" viewBox="0 0 24 24">...</svg></button>
<button type="button" class="btn">Save</button>
<button type="button" class="btn"><svg aria-hidden="true" viewBox="0 0 24 24">...</svg><span>New file</span></button>
<button type="button" class="btn"><span>Next</span><svg class="mirror-rtl" aria-hidden="true" viewBox="0 0 24 24">...</svg></button>
```

A label of one line is centered by its letters, not by the room its font keeps above and below them, so it never sits
low (AGENTS.md rule 11). A button with only text needs nothing for that. Next to an icon, a count or a key, put the text
in a `<span>` of its own, as above: the span is trimmed to the capitals and the baseline. Without it the button looks as
it always did, a little low in some fonts. In a browser without `text-box`, every button keeps that look.

An SVG without a `width` of its own is drawn at icon size, 1.25 times the text, or `--ab-icon-size`. The `icon` class
from the [icon](icon.md) stylesheet sizes it too, and so does a `width` you give it. While the button is busy, the
spinner takes the place of the icons.

An icon at the end can sit in a round bead, like the arrow of a Continue button. Wrap it in `btn-bead`, last in the
button. The bead hugs the round end of a pill and is a faint circle of the text color, so it suits every color and
look; design languages give it their own material (a raised bead in Neumorphism, a white puffy one in Clay). While the
button is busy, the bead makes way for the spinner.

```html
<a class="btn btn-primary" href="/lesson/3"><span>Continue lesson</span><span class="btn-bead" aria-hidden="true"><svg class="mirror-rtl" viewBox="0 0 24 24">...</svg></span></a>
```

The [release card example](../../examples/documentation/reading.html#button) has a working navigation link styled as a primary button and a disabled Publish button.

## Classes

Element: `<button>`, `<a>`. JavaScript: optional, `@abgin/ui/button` for [feedback while work runs](#feedback-while-work-runs).
The [button extras](button-extra.md) add a second line, a count, a dot, a key hint and a folding label.

| Class | Meaning |
|---|---|
| `btn` | Base class |
| `btn-primary`, `btn-secondary`, `btn-accent`, `btn-neutral`, `btn-info`, `btn-success`, `btn-warning`, `btn-error` | Semantic color |
| `btn-xs`, `btn-sm`, `btn-md`, `btn-lg`, `btn-xl` | Size; `md` is the default |
| `btn-soft` | Quiet fill |
| `btn-outline` | Border without a fill |
| `btn-ghost` | Neither fill nor border at rest |
| `btn-link` | Looks like a link |
| `btn-pill` | Capsule |
| `btn-square` | Equal sides, for icons |
| `btn-circle` | Circle, for icons |
| `btn-block` | Fills the available inline size |
| `btn-wide` | Larger minimum inline size |
| `btn-bead` | A round bead at the end of the button that holds its trailing icon |
| `btn-spinner` | On a [spinner](spinner.md) of another kind in a busy button, in place of the ring: the button sizes it to its text |

## States

| State | Markup | Look |
|---|---|---|
| Disabled | `disabled` | Faded, no pointer response |
| Unavailable | `aria-disabled="true"` | Faded and still focusable. The application must suppress activation. |
| Pressed | `aria-pressed="true"` | A wash and a ring of its color, or of primary when it has none |
| Busy | `aria-busy="true"` | A spinner in the place of the icons, or before the label when there is no icon |
| Busy, at its size | `busy()` from `@abgin/ui/button`, with `button-extra.css` | A spinner in the middle, where the label was; the button keeps its width |
| Done | `done()` | A tick pops in for a moment, then the label comes back |
| Failed | `failed()` | A cross, and the button shakes its head once, then the label comes back |
| Progress | `progress(button, 0.4)` | A fill grows from the start under the label |

## Feedback while work runs


`@abgin/ui/button` shows that a button is working, and then how it went, in the button's own place: the label makes room
for a spinner, a tick, or a cross, and the button keeps its size, so nothing around it moves. It only draws: your code
says when the work starts and how it ended. The look is in the [button extras](button-extra.md) stylesheet,
`@abgin/css/components/button-extra.css`, so pages without it don't pay for it; without it a busy button shows the
spinner beside its label, and done and failed show nothing.

```js
import { busy, done, failed, idle, progress } from "@abgin/ui/button";

// With a promise: busy now, then done or failed when it settles.
await busy(save, fetch("/api/profile", { method: "POST", body }));

// By hand.
busy(save);
done(save, { hold: 2000 }); // the tick shows for 2 s; 1.4 s by default
failed(save);
idle(save); // the label again, at once

// A fill for an upload, from 0 to 1; null takes it away.
progress(upload, 0.4);
```

A form with `data-busy-on-submit` makes the button that sent it busy, and a second press does nothing until you call
`done`, `failed` or `idle` on that button. Load the behavior with `@abgin/ui/auto`, or start it on a root:

```html
<form data-busy-on-submit>
  <button type="submit" class="btn btn-primary">Save changes</button>
</form>
```

```js
import { button } from "@abgin/ui/button";
button.mount(document);
```

When the page comes back from the browser's history, busy buttons are themselves again.

The same script runs the [careful actions](button-extra.md#careful-actions): a button you hold to confirm
(`data-hold`), or press twice (`data-press-twice`). They send `abgin:confirm` (`CONFIRM_EVENT`) when confirmed, and
`say(button, moment)` sets what a button with `btn-say` shows.

## How it moves

| Moment | What you see |
|---|---|
| Hover | The fill changes a little |
| Press | The button gives way a little, like a key, and springs back. In Glass, a button with its own glass also lights up from the middle, as iPhone glass lights up under your finger, and its fill stays as it was on hover so the light reads |
| Keyboard focus | A focus ring with a soft halo around it |
| Busy | A spinner turns in the place of the icons |
| Done | A tick pops in on the snappy spring |
| Failed | A cross pops in, and the button shakes its head once, as a field with a wrong value does |
| Progress | The fill moves to its new share |
| Disabled | Faded to `--ab-state-disabled-opacity`, no hover, no press |

Ghost and link buttons, and buttons inside a glass bar, have no glass of their own, so they don't light up. With reduced
motion the button doesn't move or shake, the tick and the cross are just there, and the fill jumps; the color and the
light still change.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-btn-color` | none, so neutral gray | The color. The color classes set it, and Glass tints with it |
| `--ab-btn-content` | none, so the neutral text | The text on that color |
| `--ab-btn-text` | the color, deep enough to read | The text of the soft, outline, ghost, and link looks, and the outline's line |
| `--ab-btn-bg` | the color | The fill |
| `--ab-btn-fg` | the content color | The text and icons |
| `--ab-btn-bead-size` | the button height less two spaces | The side of the end bead |
| `--ab-btn-bead-bg`, `--ab-btn-bead-fg`, `--ab-btn-bead-shadow` | the text color at 16%, the text color, none | The end bead's fill, icon and shadow |
| `--ab-btn-border` | `transparent` | The line around it |
| `--ab-btn-shadow` | none | The shadow under it. A design language can give buttons one, and the focus halo goes around it |
| `--ab-btn-height` | `--ab-control-height-md` | How tall it is. The size classes set it |
| `--ab-btn-padding` | `--ab-control-padding-md` | The space at each end. The size classes set it |
| `--ab-btn-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it |
| `--ab-btn-radius` | `--ab-radius-control` | The corners. `btn-pill` and `btn-circle` make it a capsule |
| `--ab-btn-target` | `24px`, `44px` for a finger | The least size that reacts to a press |
| `--ab-btn-progress` | 0 | How far the progress fill has got, from 0 to 1. `progress()` sets it |
| `--ab-btn-hold` | 0 | How full a [hold](button-extra.md#careful-actions) is, from 0 to 1. The script sets it |
| `--ab-btn-hold-w`, `--ab-btn-hold-h` | 160, 40 | The size of a held button in pixels, without a unit, for the ring that goes out when it is done. The script sets them |
| `--ab-btn-hold-time` | 1.2s | How long a hold takes, when the button has no time in `data-hold` |
| `--ab-btn-wait` | 3s | How long the line of a button that asks again runs. The script sets it |

Set them on a class of your own to change some buttons and not others:

```css
.checkout .btn {
  --ab-btn-height: 3rem;
  --ab-btn-radius: var(--ab-radius-pill);
}
```

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-btn-bead-bg-plain`, `--ab-btn-bead-face`, `--ab-btn-bead-fg-plain`, `--ab-btn-bead-ink-shadow`, `--ab-btn-bead-paint` | Unset | The bead: its plain background, painted face, plain text color, letter shadow and paint |
| `--ab-btn-depth`, `--ab-btn-face`, `--ab-btn-fill`, `--ab-btn-ink-shadow`, `--ab-btn-transform`, `--ab-btn-translate` | Unset | The button: its shadow, painted face, fill color, letter shadow, transform and shift |
| `--ab-btn-hold-before-depth`, `--ab-btn-hold-before-face`, `--ab-btn-hold-before-radius` | Unset | The ::before part of the hold: its shadow, painted face and corners |
| `--ab-btn-sub-tracking` | Unset | The second line: its letter spacing |

## Do and don't

| Do | Don't |
|---|---|
| Start the label with a verb: "Save changes", "Send invoice". | Write "Click here" or "OK" when a verb would say more. |
| Give each area (a dialog, a card, a form, a screen) one filled button in a color, for its main action. | Make every button colorful. Then nothing stands out. |
| Use `<a class="btn">` to go somewhere and `<button>` to do something. | Use a `<button>` with a click handler to open another page. |
| Say what is missing when a button can't be used yet. | Turn a button off without saying why. |

## Accessibility

- Set `type="button"` for an action that should leave its form untouched. The native default is `submit`.
- Give icon-only buttons an accessible name such as `aria-label`. A busy button keeps its name in the accessibility
  tree.
- A busy button keeps its focus and its place in the Tab order, and doesn't look disabled: it is only waiting.
  `busy()`, `done()` and `failed()` also say it to a screen reader: "Working", "Done" and "Failed", or the button's own
  words in `data-say-busy`, `data-say-done` and `data-say-failed`. Say how the work went on the page too, in a
  [toast](toast.md) or the form's message: a tick is only seen.
- Buttons have a minimum target size of 24 × 24 px, which increases to 44 × 44 px for coarse pointers.
- `btn-link` retains native button behavior when applied to a button. Use [`link`](link.md) for navigation within text.

## Direction

The label, icons, and the spinner follow the inline axis. Icons that point along it need the `mirror-rtl` utility.

## Standard and glass

A control surface (role `control`).

- Solid buttons use the semantic or neutral glass tint. `btn-soft` keeps its own fill, and `btn-outline` uses the
  neutral tint. The built-in glass fills target 4.5:1 label contrast.
- `btn-ghost` and `btn-link` have no material: on glass they need a surface behind them.
- With less transparency (the system setting, or `data-transparency="reduced"`), the glass turns solid, and an outline
  button gets the page color as its fill, so its text stays readable over a picture. In Standard it stays see-through.
- Inside a glass surface a button draws no material of its own (no glass on glass); colored ones keep their tint, soft ones a wash.
- `<input type="submit" class="btn">` keeps the CSS material in every quality, because an input cannot host a layer.

## Limits

A bare text label breaks long words in viewports and containers below 30rem only. Put the label in an element
(`<span>Label</span>`) where it must break in narrow columns of wide pages.
