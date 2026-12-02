---
id: "toast"
route: "/docs/components/toast/"
title: "Toast"
description: "Use a toast for a brief notification that appears above the page without interrupting the current task."
kind: "component"
category: "Components"
group: "Feedback"
order: 29
sourcePath: "docs/components/toast.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "toast"
optional: false
---
# Toast

Use a toast for a brief notification that appears above the page without interrupting the current task.

```js
import { createToaster } from "@abgin/ui/toast";
import { createScope } from "@abgin/core/lifecycle";

const toaster = createToaster(createScope(), { placement: "block-end end", max: 3 });

toaster.show("Draft saved");
toaster.show({
  title: "Upload failed",
  message: "The file is larger than 10 MB.",
  color: "error",
  action: { label: "Try again", onClick: () => retry() },
});
```

The toaster generates the DOM below. Applications can style these elements.

```html
<section class="toast-region" popover="manual" aria-label="Notifications" data-placement="block-end end">
  <div aria-live="polite">
    <div class="toast toast-success" dir="auto">
      <div class="toast-body"><strong>Saved</strong><p>The draft is saved.</p></div>
      <button type="button" class="btn btn-ghost btn-square btn-sm" aria-label="Dismiss">×</button>
    </div>
  </div>
</section>
```

Use the [task feedback example](../../examples/documentation/feedback.html#toast) to see completion posted to a local toaster without moving focus.

## Classes

Element: `<div> in a live region`. JavaScript: required (`@abgin/ui/toast`).

| Class | Meaning |
|---|---|
| `toast` | Base class |
| `toast-region` | Where toasts are; created by the script |
| `toast-body` | Title and message |
| `toast-primary`, `toast-secondary`, `toast-accent`, `toast-neutral`, `toast-info`, `toast-success`, `toast-warning`, `toast-error` | Semantic color; `neutral` is the default |

Use an [alert](alert.md) for feedback tied to a section and a [modal](modal.md) when the user must respond before
proceeding.

## JavaScript

| Option of `createToaster(scope, options)` | Default | Meaning |
|---|---|---|
| `placement` | `block-end end` | Block side and inline alignment: `start`, `center`, `end` |
| `max` | 3 | Toasts shown at once; others wait |
| `duration` | 6000 | Milliseconds a toast stays |
| `label`, `dismissLabel` | `Notifications`, `Dismiss` | Accessible names, to be translated |
| `container` | the body | The element the region is in, for its theme, appearance, and direction |
| `document` | `document` | The document to use |

| Option of `show(message \| options)` | Default | Meaning |
|---|---|---|
| `message`, `title` | | Plain text |
| `color` | `neutral` | `info`, `success`, `warning`, `error` |
| `duration` | Toaster duration, or `Infinity` with an action | Milliseconds, or `Infinity` |
| `action` | | `{ label, onClick }`. The button closes the toast unless the handler returns `false`. |
| `dismissLabel` | that of the toaster | `null` for no close button; ignored for toasts that stay |
| `assertive` | `true` for errors | Interrupts assistive technology |
| `onClose` | | Called once, when it is gone |

`show()` returns `{ element, closed, close() }`. `shown` and `waiting` give the visible and queued counts. `clear()`
closes visible and queued toasts. Disposing the scope removes the toaster and its resources. Toast styles depend on
[button](button.md) styles, and class selection includes that dependency.

## Accessibility

- The toaster creates separate polite and assertive live regions before adding messages. Errors are assertive by
  default.
- A new toast leaves focus where it is. Timers pause while a toast has pointer hover or focus, and while the document is
  hidden. A toast with an action stays visible by default.
- State the outcome in the message. Its icon and color are secondary cues.
- The toaster uses the open modal as its container while the background is inert.

## Keyboard

The buttons are in the Tab order, at the end of the page or of the open modal. Escape closes the toast that has focus. Then focus goes to the
next toast, or back to where it was.

## Responsive

The region fits inside the viewport and accounts for safe areas. Only the toasts intercept pointer events.

## Direction

Placement uses logical sides. Each toast uses `dir="auto"` to follow its own text.

## Standard and glass

Toasts have the `overlay` surface role. In glass appearance they use the CSS material.

## Fallbacks

Without the Popover API the region is fixed, without being above open dialogs. With reduced motion toasts appear at once.

## Limits

Toasts disappear at once when they close. There is no history: what must not be missed does not belong in a toast.
