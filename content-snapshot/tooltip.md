---
id: "tooltip"
route: "/docs/components/tooltip/"
title: "Tooltip"
description: "Use a tooltip for a short, supplemental description of a control. It appears on hover or keyboard focus."
kind: "component"
category: "Components"
group: "Overlays"
order: 34
sourcePath: "docs/components/tooltip.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "tooltip"
optional: false
---
# Tooltip

Use a tooltip for a short, supplemental description of a control. It appears on hover or keyboard focus.

```html
<button type="button" class="btn btn-square" aria-label="Save" aria-describedby="save-tip">S</button>
<span class="tooltip" role="tooltip" popover="manual" id="save-tip">Saves the document (Ctrl+S)</span>
```

The [Tooltip example](../../examples/documentation/overlays.html#tooltip) covers pointer and keyboard activation plus the native description when enhancement is unavailable.

## Classes

Element: `<span popover="manual" role="tooltip">`. JavaScript: required (`@abgin/ui/tooltip`).

| Class | Meaning |
|---|---|
| `tooltip` | Base class |

Link to the tooltip with `aria-describedby` to supply a description or with `aria-labelledby` to supply the control’s
name. `data-placement` uses the [dropdown placement options](dropdown.md#placement) and defaults to
`block-start center`.

## JavaScript

```js
import { tooltip } from "@abgin/ui/tooltip";

tooltip.mount(document);
```

Mount once per document. Tooltips appear after 500 ms of hover, immediately when moving between open tooltips, and
immediately on keyboard focus. Set `data-delay="200"` on one tooltip or use `tooltips(root, scope, { delay, linger })`
to configure timing for a root. Call `tooltip.unmount(document)` when disposing the document's behavior scope.

## Keyboard

Keyboard focus on the control shows its tooltip. Escape dismisses the tooltip first, leaving any enclosing dialog open.
Focus stays on the control.

## Accessibility

- A tooltip referenced by `aria-describedby` supplies description text even when visually hidden.
- The tooltip can be hovered or dismissed with Escape. It remains visible while the pointer is over it or the trigger
  retains focus.
- Keep the tooltip text-only. Use a [popover](popover.md) for focusable content. The behavior logs a warning if it finds
  focusable content in a tooltip.
- Holding the trigger on touch shows the tooltip, while tapping activates the control. Keep essential instructions
  visible outside the tooltip.
- Use `aria-disabled="true"` when an unavailable control must stay focusable to explain its state. The application must
  suppress activation.

## Responsive

The tooltip fits within the viewport and flips when space is limited.

## Direction

Placement and text follow the direction.

## Standard and glass

The standard tooltip is dark on light pages and light on dark ones. In the glass appearance it is an overlay surface with the colors of the
page; it needs no engine and keeps the CSS material.

## Fallbacks

Without the Popover API, the text remains in the flow after its control. With the API but without JavaScript, the
tooltip stays visually hidden and can still supply the description.
