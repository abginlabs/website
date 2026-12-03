---
id: "sheet"
route: "/docs/components/sheet/"
title: "Sheet"
description: "A sheet is the card that slides up from the bottom of an iPhone: to share something, edit a profile, or pick a setting without leaving the page. At half height it floats, with its corners tucked inside the corners of the screen. Pull it up and it fills the screen. Pull it down, tap outside, or press Escape, and it goes away."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 43
sourcePath: "docs/components/sheet.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
componentId: "sheet"
optional: true
---
# Sheet

A sheet is the card that slides up from the bottom of an iPhone: to share something, edit a profile, or pick a
setting without leaving the page. At half height it floats, with its corners tucked inside the corners of the
screen. Pull it up and it fills the screen. Pull it down, tap outside, or press Escape, and it goes away.

Import `@abgin/css/components/sheet.css` or `abgin/components/sheet.css` alongside the tokens and base stylesheet.
For Glass, also import `@abgin/css/glass/sheet.css`. For the drag, mount `@abgin/ui/sheet`.

```html
<button class="btn" type="button" command="show-modal" commandfor="share">Share</button>

<dialog id="share" class="sheet sheet-medium" aria-labelledby="share-title" closedby="any">
  <span class="sheet-grabber" aria-hidden="true"></span>
  <div class="sheet-header">
    <div>
      <button class="sheet-button" type="button" command="close" commandfor="share" aria-label="Close">
        <svg>…</svg>
      </button>
    </div>
    <h2 id="share-title" class="sheet-title">Share</h2>
  </div>
  <div class="sheet-body">…</div>
</dialog>
```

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

To change the height from your own code, call `setExpanded(sheet, true)`. Each change fires an `abgin:sheet` event
with `event.detail.expanded`.

Without the behavior the sheet still opens, closes, and scrolls. Only the drag needs it.

## Header buttons

`.sheet-button` is a round button for an icon, and a capsule for a word. A submit button takes the primary color,
for the action that confirms, such as Done.

```html
<dialog id="edit" class="sheet" aria-labelledby="edit-title">
  <div class="sheet-header">
    <div>
      <button class="sheet-button" type="button" command="close" commandfor="edit">Cancel</button>
    </div>
    <h2 id="edit-title" class="sheet-title">Edit</h2>
    <div>
      <button class="sheet-button" type="submit" form="edit-form">Done</button>
    </div>
  </div>
  <form id="edit-form" class="sheet-body" method="dialog">…</form>
</dialog>
```

A form with `method="dialog"` closes the sheet when it is submitted.

## Classes

| Class | Use |
|---|---|
| `sheet` | The sheet. Use it on a `<dialog>` and name it with `aria-labelledby`. |
| `sheet-grabber` | The small bar at the top that says the sheet can be pulled. |
| `sheet-header` | A row with buttons at the ends and the title in the middle. |
| `sheet-title` | The title in the header. |
| `sheet-button` | A button in the header. |
| `sheet-body` | The content. It scrolls when it is taller than the sheet. |
| `sheet-medium` | Opens at half the screen. |
| `sheet-expanded` | Full height. |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-sheet-bg` | the page color | The fill |
| `--ab-sheet-radius` | `2.375rem` | The corners |
| `--ab-sheet-inset` | `0.5rem` | The space between a floating sheet and the edges of the screen |
| `--ab-sheet-medium` | `50dvb` | The half height |
| `--ab-sheet-size` | `36rem` | The widest a sheet gets |
| `--ab-sheet-padding` | `1rem` | The space inside the header and the body |
| `--ab-sheet-scrim` | a soft dark shade | The shade over the page |

For rounded content inside the sheet, take the sheet's corners minus its padding, so the corners nest:
`border-radius: calc(var(--ab-sheet-radius) - var(--ab-sheet-padding))`.

## Accessibility

- Name the sheet with `aria-labelledby` pointing at its title.
- Hide the grabber from screen readers. Give every sheet a close button, because not everyone can drag.
- The browser keeps focus inside while the sheet is open and moves it back to the button that opened it.
- With reduced motion the sheet appears without sliding.

## Direction

The header follows the direction of the page: the close button sits at the start and the confirm button at the end.

## Standard and glass

In Standard the sheet is solid. With `data-appearance="glass"`, a floating sheet is glass and the page shows through
it softly, as on iOS. At full height it turns solid, so long content stays easy to read. The header buttons draw no
glass of their own inside a glass sheet.
