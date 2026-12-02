---
id: "modal"
route: "/docs/components/modal/"
title: "Modal"
description: "Use a modal when a decision or task needs the user’s attention before they return to the page."
kind: "component"
category: "Components"
group: "Overlays"
order: 32
sourcePath: "docs/components/modal.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "modal"
optional: false
---
# Modal

Use a modal when a decision or task needs the user’s attention before they return to the page.

```html
<button type="button" class="btn btn-error" command="show-modal" commandfor="delete-file">Delete</button>

<dialog class="modal" id="delete-file" aria-labelledby="delete-title" aria-describedby="delete-text">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="delete-title">Delete this file?</h2>
    <p id="delete-text">This cannot be undone.</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel" autofocus>Cancel</button>
      <button class="btn btn-error" value="delete">Delete</button>
    </div>
  </form>
</dialog>
```

The [review commands example](../../examples/documentation/navigation.html#modal) asks for confirmation before resetting local state. Focus starts on **Cancel** and returns to the trigger after dismissal.

## Classes

Element: `<dialog>`. JavaScript: optional (`@abgin/ui/modal`).

| Class | Meaning |
|---|---|
| `modal` | Base class |
| `modal-box` | The visible box |
| `modal-title` | The heading |
| `modal-actions` | A row of buttons at the end |
| `modal-xs`, `modal-sm`, `modal-md`, `modal-lg`, `modal-xl` | Size; `md` is the default |

Opening a native `<dialog>` modally puts it in the top layer and makes the background inert. The browser manages focus
and Escape. Use `closedby="any"` to allow an outside press to close it, or `closedby="none"` to require an explicit
close action.

## JavaScript

The example uses browser invoker commands. In browsers that support `<dialog>` but lack invoker commands, call
`dialog.showModal()` from an event listener or mount the optional behavior.

```js
import { modal } from "@abgin/ui/modal";

modal.mount(document);
```

Mount once to handle current and dynamically added modals. The behavior supplies missing invoker commands and `closedby`
support, closes nested popovers, restores focus if an open dialog is removed, and prevents scrollbar-related layout
shifts. Use the native `showModal()`, `close(value)`, `returnValue`, and `close` and `cancel` events. Call
`preventDefault()` in a `cancel` listener to keep the dialog open.

## Keyboard

Tab and Shift+Tab stay inside (the browser's own controls may be in between), Escape closes the topmost dialog or popover, Enter submits a
form.

## Accessibility

- Name the dialog with `aria-labelledby`. Use `aria-describedby` for a short description.
- Use `autofocus` to choose the first focus target. For a destructive decision, start on the safer action. In a long
  dialog, use a heading with `tabindex="-1"` if it should receive initial focus.
- Every modal needs a visible way out besides Escape.
- The page behind does not scroll, and gets its scrolling back however the dialog goes.

## Responsive

The box fits the viewport and scrolls internally when its content is too tall. Browser tests cover reaching the actions
at 320 × 300 px and with text enlarged to 200%.

## Direction

The box and its actions follow the direction of the dialog.

## Standard and glass

The dialog box uses the `overlay` surface role. In glass appearance its CSS text material targets 4.5:1, nested controls
share that material, and the scrim is lighter. The viewport-fixed box uses CSS material at every glass quality.

## Fallbacks

The dialog disappears immediately in browsers without `overlay` transitions. Reduced motion also disables movement.
Without the optional behavior, scrollbar changes may shift the layout.

## Limits

A [drawer](drawer.md) is a modal at an edge. Toasts of an open modal are shown inside it.
