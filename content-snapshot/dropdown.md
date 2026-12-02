---
id: "dropdown"
route: "/docs/components/dropdown/"
title: "Dropdown"
description: "Use a dropdown to open a nearby panel of commands, links, or form controls."
kind: "component"
category: "Components"
group: "Overlays"
order: 31
sourcePath: "docs/components/dropdown.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "dropdown"
optional: false
---
# Dropdown

Use a dropdown to open a nearby panel of commands, links, or form controls.

```html
<div class="dropdown">
  <button type="button" class="btn" popovertarget="file-menu" aria-haspopup="menu">File</button>
  <div class="dropdown-menu" popover id="file-menu" role="menu" aria-label="File">
    <ul class="menu" role="none">
      <li role="none"><button type="button" class="menu-item" role="menuitem">New</button></li>
      <li role="none"><button type="button" class="menu-item" role="menuitem">Open</button></li>
    </ul>
  </div>
</div>
```

In the [review commands example](../../examples/documentation/navigation.html#dropdown), press Down Arrow on **Review status**, choose a command, and check where focus returns.

## Classes

Element: `<div popover>`, `<ul popover role="menu">`. JavaScript: optional (`@abgin/ui/dropdown`).

| Class | Meaning |
|---|---|
| `dropdown` | Base class |
| `dropdown-menu` | The panel |
| `dropdown-xs`, `dropdown-sm`, `dropdown-md`, `dropdown-lg`, `dropdown-xl` | Size; `md` is the default |

`popovertarget` points to the panel’s ID. The `dropdown` wrapper groups the trigger and panel and sets their size.

Use `role="menu"` with the dropdown behavior for application commands. A panel of ordinary links or form controls can
use the browser’s native popover behavior.

```html
<div class="dropdown">
  <button type="button" class="btn" popovertarget="account">Account</button>
  <div class="dropdown-menu" popover id="account" data-placement="block-end end">
    <ul class="menu">
      <li><a class="menu-item" href="/profile">Profile</a></li>
      <li><a class="menu-item" href="/billing">Billing</a></li>
    </ul>
  </div>
</div>
```

A submenu is a panel inside the item's `<li>`, with `popovertarget` on the item:

```html
<div class="dropdown-menu" popover id="edit-menu" role="menu" aria-label="Edit">
  <ul class="menu" role="none">
    <li role="none">
      <button type="button" class="menu-item" role="menuitem" popovertarget="find-menu" aria-haspopup="menu">Find</button>
      <div class="dropdown-menu" popover id="find-menu" role="menu" aria-label="Find">
        <ul class="menu" role="none">
          <li role="none"><button type="button" class="menu-item" role="menuitem">Next</button></li>
        </ul>
      </div>
    </li>
  </ul>
</div>
```

## Placement

`data-placement="<side> <align>"` on the panel: the sides `block-end` (default), `block-start`, `inline-start`, `inline-end`, and the
alignments `start` (default), `center`, `end`, in terms of the panel's direction. It flips where there is no room, and stays in the
viewport. A submenu opens at `inline-end`.

## JavaScript

```js
import { dropdown } from "@abgin/ui/dropdown";

dropdown.mount(document);
```

Mount once per document to handle current and dynamically added dropdowns. The behavior synchronizes `aria-expanded`,
adds menu keyboard support, supplies fallback positioning, and manages focus when the trigger or panel changes.
Selecting an item closes the menu. Handle its native `click` event for the action. Checkbox and radio items update
`aria-checked`.

## Keyboard

| Key | Does |
|---|---|
| Enter, Space, ArrowDown on the button | Opens a menu at its first item |
| ArrowUp on the button | Opens it at the last |
| Keys in a menu | See [menu](menu.md) |
| Arrow key towards the end of the line | Opens a submenu; towards the start closes it |
| Escape | Closes one menu and returns focus |
| Tab | Closes all menus and goes on from the button |

## Accessibility

- Give a command menu a name and put `aria-haspopup="menu"` on its trigger. For ordinary content, use the native popover
  and semantics appropriate to the contents.
- Load the dropdown behavior with `role="menu"` so arrow navigation works. Native popover controls still support opening
  and Tab navigation.

## Responsive

The panel fits within the viewport, and excess content scrolls inside it.

## Direction

Placement, submenus, and arrow keys follow the direction, also when it changes while a menu is open.

## Standard and glass

The panel uses the `overlay` surface role. In glass appearance the built-in text material targets 4.5:1 for panel text.
The engine can draw a fixed top-layer panel over a compatible fixed source. Otherwise the panel uses the CSS material.
With `data-glass-morph` and `@abgin/glass/components`, it opens from the trigger’s shape. See the
[rendering strategy](../spec/RENDERING_STRATEGY.md).

## Fallbacks

When the Popover API is unavailable, the panel stays in the page flow. The dropdown behavior supplies fallback
positioning when CSS anchors are unavailable or Firefox cannot position the panel across a direction boundary. Without
either positioning mechanism, the panel is centered.
