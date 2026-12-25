---
id: "drawer"
route: "/docs/components/drawer/"
title: "Drawer"
description: "Use a drawer for navigation, filters, or details that open from the edge of the viewport."
kind: "component"
category: "Components"
group: "Overlays"
order: 96
sourcePath: "docs/components/drawer.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "drawer"
optional: false
---
# Drawer

Use a drawer for navigation, filters, or details that open from the edge of the viewport.

**Any screen.**

```html
<button type="button" class="btn" command="show-modal" commandfor="site-menu">Menu</button>

<dialog class="drawer" id="site-menu" aria-label="Site menu" closedby="any">
  <form method="dialog"><button type="submit" class="btn btn-ghost btn-sm" autofocus>Close</button></form>
  <nav aria-label="Main">
    <ul class="menu">
      <li><a class="menu-item" href="/">Home</a></li>
    </ul>
  </nav>
</dialog>
```

[Try it in the playground](../../examples/documentation/playground.html?component=drawer), with every color, size, and
look, and its code for HTML, React, and Vue.

Try the [Drawer example](../../examples/documentation/overlays.html#drawer) for native and enhanced opening, closing, and focus behavior.

## Classes

Element: `<dialog>`, `<div popover>`. JavaScript: optional (`@abgin/ui/drawer`).

| Class | Meaning |
|---|---|
| `drawer` | Base class |
| `drawer-xs`, `drawer-sm`, `drawer-md`, `drawer-lg`, `drawer-xl` | Size; `md` is the default |
| `drawer-end` | At the end of the line |
| `drawer-block-start` | From above |
| `drawer-block-end` | From below |

The default drawer opens from the inline start. `drawer-end` opens from the inline end and `drawer-block-end` opens from
the block end as a bottom sheet. Size classes set the width of side drawers. Bottom sheets size to their content.

Use a popover drawer to keep the rest of the page usable. Escape or a press outside dismisses an automatic popover. Use
a button or script to close `popover="manual"`.

```html
<button type="button" class="btn" popovertarget="filters">Filters</button>
<div class="drawer drawer-end" popover id="filters" role="group" aria-label="Filters">
  <button type="button" class="btn btn-sm" popovertarget="filters" popovertargetaction="hide">Done</button>
</div>
```

## How it moves

| Moment | What you see |
|---|---|
| Open | It slides in from its edge on the smooth spring, and the scrim fades in behind it |
| Close | It slides back out the same way, and the scrim fades out |

A drawer at the start comes from the right in right-to-left pages. With reduced motion it appears and disappears at
once.

## JavaScript

Optional, as for the [modal](modal.md):

```js
import { drawer } from "@abgin/ui/drawer";

drawer.mount(document);
```

For a modal drawer, it provides the same enhancements as `@abgin/ui/modal`, including opening a native dialog in
browsers without invoker commands. For a popover drawer it synchronizes `aria-expanded` on the trigger buttons.
Call `drawer.unmount(document)` when disposing the document's behavior scope.

## Keyboard

Modal drawers use the same keyboard behavior as [modals](modal.md#keyboard). Tab can leave an automatic popover drawer,
and Escape dismisses it.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-drawer-size` | `20rem` | How wide it is. It always leaves 48 px of the page in sight |
| `--ab-drawer-padding` | `20px`, or the safe area | The space inside. It grows with very round corners ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-drawer-bg` | the page color | The fill. Glass makes it see-through |
| `--ab-drawer-border` | the border color | The line along its edge |
| `--ab-drawer-shadow` | `--ab-elevation-4` | The shadow |
| `--ab-drawer-radius` | `--ab-radius-container` | The corners on the side away from the screen edge |
| `--ab-drawer-scrim` | `--ab-color-scrim` | The shade over the page |

## Do and don't

| Do | Don't |
|---|---|
| Use it for navigation or filters that people open now and then. | Put the main content of the page in a drawer. |
| Give it a heading and a close button. | Open a drawer from another drawer. |
| On a wide screen, show the [sidebar](sidebar.md) in place instead. | Make the drawer so wide that the page behind it disappears. |

## Accessibility

- Name the dialog, or give a popover drawer an appropriate role and name. Provide a visible close button.
- The native closed state removes the drawer’s controls from keyboard navigation.
- Provide buttons to open and close the drawer. Swipe gestures are unavailable.

## Responsive

Side drawers leave space to press outside the panel. Drawer padding accounts for device safe areas.

## Direction

The drawer’s own direction determines its side, corners, and movement. These update if the direction changes while it is
open.

## Standard and glass

Both drawer variants use the `overlay` surface role. In glass appearance, the viewport-fixed panel uses the CSS material
in every quality.

## Fallbacks

Modal drawers share [modal fallbacks](modal.md#fallbacks). Popover drawers remain in the page flow when the Popover API
is unavailable.
