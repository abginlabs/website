---
id: "popover"
route: "/docs/components/popover/"
title: "Popover"
description: "Use a popover to reveal supplementary content or controls beside a trigger."
kind: "component"
category: "Components"
group: "Overlays"
order: 33
sourcePath: "docs/components/popover.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "popover"
optional: false
---
# Popover

Use a popover to reveal supplementary content or controls beside a trigger.

```html
<button type="button" class="btn" popovertarget="share">Share</button>
<div class="popover" popover id="share" role="dialog" aria-label="Share">
  <p>Anyone with the link can view this.</p>
  <button type="button" class="btn btn-sm btn-primary">Copy link</button>
</div>
```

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

## Accessibility

- A panel with controls has a role and a name (`role="dialog"` or `role="group"`, `aria-label`). A panel of text needs none.
- Focus stays on the button when it opens; `autofocus` in the panel moves it.

## Responsive

The panel fits within the viewport, and excess content scrolls inside it.

## Direction

Sides and alignments are those of the panel's direction, also when it changes while the panel is open.

## Standard and glass

The panel uses the `overlay` surface role. In glass appearance it follows the
[same rendering rules as a dropdown](dropdown.md#standard-and-glass).

## Fallbacks

See [dropdown fallbacks](dropdown.md#fallbacks) for browsers without popovers or CSS anchor positioning.
