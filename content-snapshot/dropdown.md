---
id: "dropdown"
route: "/docs/components/dropdown/"
title: "Dropdown"
description: "Use a dropdown to open a nearby panel of commands, links, or form controls."
kind: "component"
category: "Components"
group: "Overlays"
order: 97
sourcePath: "docs/components/dropdown.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "dropdown"
optional: false
---
# Dropdown

Use a dropdown to open a nearby panel of commands, links, or form controls.

**Any screen.**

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

[Try it in the playground](../../examples/documentation/playground.html?component=dropdown), with every color, size, and
look, and its code for HTML, React, and Vue.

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

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-dropdown-bg` | the page color | The fill. Glass makes it see-through |
| `--ab-dropdown-fg` | the text color | The text |
| `--ab-dropdown-border` | the border color | The line around it |
| `--ab-dropdown-shadow` | `--ab-elevation-3` | The shadow |
| `--ab-dropdown-radius` | `--ab-radius-container` | The corners, as round as its rows leave room for ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-dropdown-min-size` | `10rem` | The narrowest the menu gets. It is never narrower than its button |
| `--ab-dropdown-max-size` | `24rem` | The widest the menu gets |
| `--ab-dropdown-offset` | `--ab-gap-tight` (6px) | The space between the button and the menu |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-dropdown-face` | Unset | The dropdown: its painted face |

## Do and don't

| Do | Don't |
|---|---|
| Use it for actions on one thing: Rename, Duplicate, Delete. | Use it to choose a value in a form. A [select](select.md) does that and sends it. |
| Label the button with what it opens, such as "More actions". | Put more than about seven items in one menu. |
| Put destructive actions last. | Open a menu from inside a menu. |

## Accessibility

- Give a command menu a name and put `aria-haspopup="menu"` on its trigger. For ordinary content, use the native popover
  and semantics appropriate to the contents.
- Load the dropdown behavior with `role="menu"` so arrow navigation works. Native popover controls still support opening
  and Tab navigation.

## Responsive

The panel fits within the viewport, and excess content scrolls inside it.

## Direction

Placement, submenus, and arrow keys follow the direction, also when it changes while a menu is open.

## How it moves

| Moment | What you see |
|---|---|
| Open | The menu grows out of its button, from half its size, on the smooth spring, and fades in quickly |
| Close | It shrinks back toward the button and fades out, faster than it came |
| Submenu | Grows out of its item, beside it |

The menu grows from the side it sits on: below the button it grows downward, and when there is no room and it opens above,
it grows upward. With `@abgin/ui/dropdown` it grows out of the middle of the button, wherever the browser put it. Without
the script it grows from the corner that lines up with the button. With reduced motion it appears in place, at full size.
Firefox can't keep a closing menu on top of the page yet, so there it disappears at once instead of shrinking.

## Standard and glass

The panel uses the `overlay` surface role. In glass appearance the built-in text material targets 4.5:1 for panel text.
The engine can draw a fixed top-layer panel over a compatible fixed source. Otherwise the panel uses the CSS material.
With `data-glass-morph` and `@abgin/glass/components`, it opens from the trigger’s shape. See the
[rendering strategy](../spec/RENDERING_STRATEGY.md).

## Fallbacks

When the Popover API is unavailable, the panel stays in the page flow. The dropdown behavior supplies fallback
positioning when CSS anchors are unavailable or Firefox cannot position the panel across a direction boundary. Without
either positioning mechanism, the panel is centered.
