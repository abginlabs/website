---
id: "sheet"
route: "/docs/components/sheet/"
title: "Sheet"
description: "A sheet is the card that slides up from the bottom of an iPhone: to share something, edit a profile, or pick a setting without leaving the page. At half height it floats, with its corners tucked inside the corners of the screen. Pull it up and it fills the screen. Pull it down, tap outside, or press Escape, and it goes away."
kind: "component"
category: "Components"
group: "Overlays"
order: 100
sourcePath: "docs/components/sheet.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "sheet"
optional: true
---
# Sheet

A sheet is the card that slides up from the bottom of an iPhone: to share something, edit a profile, or pick a
setting without leaving the page. At half height it floats, with its corners tucked inside the corners of the
screen. Pull it up and it fills the screen. Pull it down, tap outside, or press Escape, and it goes away.

**Any screen.** On a screen wider than `48rem` it becomes a card in the middle, as on iPad.

Import `@abgin/css/components/sheet.css` or `abgin/components/sheet.css` alongside the tokens and base stylesheet.
For Glass, also import `@abgin/styles/glass/sheet.css`. For the drag, mount `@abgin/ui/sheet`.

```html
<button class="btn" type="button" command="show-modal" commandfor="share">Share</button>

<dialog id="share" class="sheet sheet-medium" aria-labelledby="share-title" closedby="any">
  <span class="sheet-grabber" aria-hidden="true"></span>
  <div class="sheet-header">
    <div>
      <button class="btn btn-soft btn-circle" type="button" command="close" commandfor="share" aria-label="Close">
        <svg>…</svg>
      </button>
    </div>
    <h2 id="share-title" class="sheet-title">Share</h2>
  </div>
  <div class="sheet-body">…</div>
</dialog>
```

[Try it in the playground](../../examples/documentation/playground.html?component=sheet), with every color, size, and
look, and its code for HTML, React, and Vue.

It is a real `<dialog>`, so the browser opens it, keeps focus inside, returns focus when it closes, and closes it
with Escape. `closedby="any"` lets a tap outside close it too.

## Heights

- **No modifier:** the sheet is as tall as what is in it, up to nearly the full screen.
- **`sheet-medium`:** half the screen. With `@abgin/ui/sheet`, pulling the grabber or the header up makes it full
  height, and pulling it down brings it back to half.
- **`sheet-expanded`:** full height, with its sides and bottom against the edges of the screen. The behavior adds and
  removes it, and you can add it yourself to open a sheet at full height.

Set the half height with `--ab-sheet-medium`, for example `--ab-sheet-medium: 40dvb`.

On a screen wider than `48rem`, such as a tablet or a laptop, the sheet becomes a card in the middle, as iPad shows a
form sheet.

## Drag to resize and close

```js
import { sheet } from "@abgin/ui/sheet";

sheet.mount(document);
```

Mount it once for the whole page. A pull up of a medium sheet expands it, a pull down brings it back, and a pull down
past a quarter of its height, or a quick flick, closes it. Closing by drag sends a `cancel` event first, as Escape
does, so a sheet with unsaved changes can stay open.

Dragging is never the only way. On a medium sheet the grabber becomes a toggle button named "Full height": a tap on
it, or Enter or Space once it has focus, expands the sheet and brings it back, and screen readers read it as pressed
or not. It joins the tab order after the sheet has its first focus, so that focus lands where the browser puts it, and
Shift+Tab from the first control reaches it. Give the grabber an `aria-label` of your own for another language. Its
target is `--ab-target-min` tall, though the bar stays thin.

To change the height from your own code, call `setExpanded(sheet, true)`. Each change fires an `abgin:sheet` event
with `event.detail.expanded`.

Without the behavior the sheet still opens, closes, and scrolls. Only the drag needs it.

## Header buttons

The header holds [buttons](button.md), so they take the look of buttons in every style: `btn btn-soft btn-circle`
for an icon, and `btn btn-soft btn-pill` for a word. The action that confirms, such as Done, is a submit button with
`btn-primary`, the one filled with a color.

```html
<dialog id="edit" class="sheet" aria-labelledby="edit-title">
  <div class="sheet-header">
    <div>
      <button class="btn btn-soft btn-pill" type="button" command="close" commandfor="edit">Cancel</button>
    </div>
    <h2 id="edit-title" class="sheet-title">Edit</h2>
    <div>
      <button class="btn btn-primary btn-pill" type="submit" form="edit-form">Done</button>
    </div>
  </div>
  <form id="edit-form" class="sheet-body" method="dialog">…</form>
</dialog>
```

A form with `method="dialog"` closes the sheet when it is submitted.

## Action sheets

When someone does something that needs one more choice, such as closing a message they haven't sent, an action sheet
rises from the bottom with the few ways forward. Add `sheet-actions` and put the choices in a `<form method="dialog">`,
so a press closes the sheet. The pressed button arrives as `event.submitter` in the form's `submit` event.

```html
<button class="btn" type="button" command="show-modal" commandfor="draft">Close</button>

<dialog id="draft" class="sheet sheet-actions" aria-labelledby="draft-title" closedby="any">
  <form class="sheet-body" method="dialog">
    <h2 id="draft-title" class="sheet-title">Save this draft?</h2>
    <p>You can finish it later from Drafts.</p>
    <button class="btn btn-soft btn-error" value="delete">Delete draft</button>
    <button class="btn btn-soft btn-primary" value="save">Save draft</button>
    <button class="btn btn-soft" value="cancel" autofocus>Cancel</button>
  </form>
</dialog>
```

```js
document.getElementById("draft").addEventListener("submit", (event) => {
  if (event.submitter.value === "delete") deleteDraft();
  if (event.submitter.value === "save") saveDraft();
});
```

The title and message are small and quiet, and each choice is a capsule across the whole sheet, easy to reach with a
thumb. On a wide screen it becomes a small card in the middle.

- Keep it to a few choices, so nothing needs to scroll. Three plus Cancel is plenty.
- Put a choice that deletes or throws something away first, in red.
- End with Cancel, and give it `value="cancel"` and `autofocus`: it then stands apart from the choices, and Enter never
  picks the one that deletes.
- The title is optional. Leave it out when the button that opened the sheet already says enough, and name the sheet
  with `aria-label` instead.
- Keep `closedby="any"`: a tap outside or Escape works like Cancel and sends no `submit` event. Don't read
  `returnValue` in a `close` listener instead, because the browser keeps the last answer there when the next one is
  Escape.

## Classes

| Class | Use |
|---|---|
| `sheet` | The sheet. Use it on a `<dialog>` and name it with `aria-labelledby`. |
| `sheet-grabber` | The small bar at the top that says the sheet can be pulled. |
| `sheet-header` | A row with buttons at the ends and the title in the middle. |
| `sheet-title` | The title in the header. |
| `sheet-body` | The content. It scrolls when it is taller than the sheet. |
| `sheet-medium` | Opens at half the screen. |
| `sheet-expanded` | Full height. |
| `sheet-actions` | An action sheet: a few choices, stacked as capsules. |

## How it moves

| Moment | What you see |
|---|---|
| Open | It slides up from the bottom on the smooth spring, and the scrim fades in |
| Change height | It springs to the other height, and its corners follow |
| Drag the grabber | It follows your finger without delay. Let go and it springs to a height, or closes if you pulled it down far or fast enough |
| Press a header button | The button gives way to 92% |
| Close | It slides back down, and the scrim fades out |

With reduced motion it appears, changes height, and closes at once.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-sheet-bg` | the page color | The fill |
| `--ab-sheet-radius` | `--ab-radius-container` × 2.375, at most `40px` | The corners. They follow the theme and the shape dial |
| `--ab-sheet-inset` | `0.5rem` | The space between a floating sheet and the edges of the screen |
| `--ab-sheet-medium` | `50dvb` | The half height |
| `--ab-sheet-size` | `36rem` | The widest a sheet gets |
| `--ab-sheet-padding` | `24px`, at least `1rem` | The space inside the header and the body. It follows the corners ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-sheet-wide` | `20rem` | How wide an action sheet is on a wide screen |
| `--ab-sheet-scrim` | a soft dark shade | The shade over the page |
| `--ab-sheet-top` | `12px` below the safe area | The gap above a full-height sheet, where the page still shows |
| `--ab-sheet-shadow` | `--ab-elevation-4` | The shadow |

For rounded content inside the sheet, take the sheet's corners minus its padding, so the corners nest:
`border-radius: calc(var(--ab-sheet-radius) - var(--ab-sheet-padding))`.

## Disabled

Make Done `disabled` until there's something to save. It fades and stops responding to presses, as on iOS.

```html
<button class="btn btn-primary btn-pill" type="submit" disabled>Done</button>
```

## Do and don't

| Do | Don't |
|---|---|
| Use a sheet for a short task that belongs to the screen behind it, like sharing. | Put the main content of a screen in a sheet. |
| Give it one way to cancel and one way to finish. | Open a sheet from a sheet. |
| Open it at medium height when people may want to see the screen behind. | Fill a medium sheet with a long form that needs the whole height. |

## Accessibility

- Name the sheet with `aria-labelledby` pointing at its title.
- Hide the grabber from screen readers. Give every sheet a close button, because not everyone can drag.
- An action sheet needs no grabber or close button: its Cancel button is the way out.
- The browser keeps focus inside while the sheet is open and moves it back to the button that opened it.
- With reduced motion the sheet appears without sliding.

## Direction

The header follows the direction of the page: the close button sits at the start and the confirm button at the end.

## Standard and glass

In Standard the sheet is solid. With `data-style="glass"`, a floating sheet is glass and the page shows through
it softly, as on iOS. At full height it turns solid, so long content stays easy to read. The header buttons draw no
glass of their own inside a glass sheet.
