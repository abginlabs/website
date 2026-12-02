---
id: "toolbar"
route: "/docs/components/toolbar/"
title: "Toolbar"
description: "Use a toolbar to group related commands into one Tab stop, with arrow keys to move between controls."
kind: "component"
category: "Components"
group: "Navigation"
order: 25
sourcePath: "docs/components/toolbar.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "toolbar"
optional: false
---
# Toolbar

Use a toolbar to group related commands into one Tab stop, with arrow keys to move between controls.

```html
<div class="toolbar" role="toolbar" aria-label="Formatting">
  <div role="group" aria-label="Style">
    <button type="button" class="btn btn-ghost btn-square" aria-pressed="true" aria-label="Bold"><b>B</b></button>
    <button type="button" class="btn btn-ghost btn-square" aria-pressed="false" aria-label="Italic"><i>I</i></button>
  </div>
  <div role="separator" aria-orientation="vertical"></div>
  <button type="button" class="btn btn-ghost" disabled>Undo</button>
</div>
```

The [review commands example](../../examples/documentation/navigation.html#toolbar) keeps commands in one Tab stop. Use the arrows to reach the next command.

## Classes

Element: `<div role="toolbar">`. JavaScript: required (`@abgin/ui/toolbar`).

| Class | Meaning |
|---|---|
| `toolbar` | Base class |
| `toolbar-xs`, `toolbar-sm`, `toolbar-md`, `toolbar-lg`, `toolbar-xl` | Size; `md` is the default |

Use [buttons](button.md) and [button groups](join.md) inside the toolbar. They inherit its size unless they have their
own size modifier. Set `aria-orientation="vertical"` for a column and vertical keyboard navigation.

## JavaScript

```js
import { toolbar } from "@abgin/ui/toolbar";

toolbar.mount(document.querySelector(".toolbar"));
```

`mount()` is idempotent, and `unmount()` restores the original `tabindex` values. The behavior responds to controls
being added, removed, disabled, or hidden. If the page leaves each control in the normal Tab order, omit
`role="toolbar"`.

## Keyboard

| Key | Does |
|---|---|
| Tab, Shift+Tab | Enters and leaves the bar, at the control that had focus last |
| Arrow keys along the bar | The next or the previous control, in visual order, around the ends |
| Home, End | The first, the last control |

Text fields keep their own arrow keys. Navigation skips `disabled` controls and can reach controls marked
`aria-disabled="true"`. Controls inside the toolbar’s popovers have their own keyboard navigation.

## Accessibility

- Name the toolbar and use it for a group of three or more controls.
- Use `aria-pressed` for toggle buttons. Give subgroups `role="group"` and a name, and use `role="separator"` for
  meaningful separators.

## Responsive

The bar is as wide as its controls and wraps when there is no room.

## Direction

Controls and arrow keys follow the direction, also when it changes.

## Standard and glass

A toolbar has the `bar` surface role by default, so its buttons share the bar’s glass material. Set
`data-surface="container"` and `data-glass-group` to leave the bar transparent and group the buttons’ surfaces.

```html
<div class="toolbar" role="toolbar" aria-label="View" data-surface="container" data-glass-group>
  <button type="button" class="btn">Day</button>
  <button type="button" class="btn">Week</button>
</div>
```

The attributes leave standard appearance unchanged. In glass appearance the engine merges eligible nearby buttons on a
shared layer. Without the engine, each button uses its CSS material.
