---
id: "menu"
route: "/docs/components/menu/"
title: "Menu"
description: "Use menu styles for navigation links or for a list of application commands."
kind: "component"
category: "Components"
group: "Navigation"
order: 21
sourcePath: "docs/components/menu.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "menu"
optional: false
---
# Menu

Use menu styles for navigation links or for a list of application commands.

```html
<nav aria-label="Section">
  <ul class="menu">
    <li><a class="menu-item" href="/overview" aria-current="page">Overview</a></li>
    <li>
      <a class="menu-item" href="/settings">Settings</a>
      <ul class="menu">
        <li><a class="menu-item" href="/settings/members">Members</a></li>
      </ul>
    </li>
  </ul>
</nav>
```

The [reading example](../../examples/documentation/reading.html#menu) uses a native disclosure for a group of navigational links. Open it with Enter or Space.

## Classes

Element: `<ul>`, `<ul role="menu">`. JavaScript: optional (`@abgin/ui/menu`).

| Class | Meaning |
|---|---|
| `menu` | Base class |
| `menu-item` | A link, a native disclosure summary, or a command |
| `menu-xs`, `menu-sm`, `menu-md`, `menu-lg`, `menu-xl` | Size; `md` is the default |

## Expandable navigation

Put a native `details` directly in a list item. Give its first `summary` the `menu-item` class and put the links in a
nested `ul.menu`. A collapsed group points toward the inline end, and an expanded group points down.

```html
<nav aria-label="Documentation">
  <ul class="menu">
    <li><a class="menu-item" href="/installation">Installation</a></li>
    <li>
      <details open>
        <summary class="menu-item">Components</summary>
        <ul class="menu">
          <li><a class="menu-item" href="/components/button">Button</a></li>
          <li>
            <details open>
              <summary class="menu-item">Reading and code</summary>
              <ul class="menu">
                <li><a class="menu-item" href="/components/code" aria-current="page">Code</a></li>
              </ul>
            </details>
          </li>
        </ul>
      </details>
    </li>
  </ul>
</nav>
```

The browser exposes the expanded state from `open`. Groups can open independently, and the application can set their
initial state when it renders the current route. Keep each summary as a single control and place its links in the nested list.
The same navigation works in a [Drawer](drawer.md). Its groups use native activation while the Drawer owns modal focus and dismissal.

## Application menus

Use `role="menu"` for application commands and attach the menu behavior directly or through a [dropdown](dropdown.md).
Keep navigation links and expandable groups in an ordinary list within a named `nav`.

```html
<ul class="menu" role="menu" aria-label="View">
  <li role="none"><button type="button" class="menu-item" role="menuitem">Zoom in</button></li>
  <li role="separator"></li>
  <li role="none"><button type="button" class="menu-item" role="menuitemcheckbox" aria-checked="true">Grid</button></li>
  <li role="none"><button type="button" class="menu-item" role="menuitem" aria-disabled="true">Split</button></li>
</ul>
```

## JavaScript

Lists of links and native disclosures work without JavaScript. A menu in a dropdown has its keys from
`@abgin/ui/dropdown`. For an application menu elsewhere:

```js
import { menuNavigation } from "@abgin/ui/menu";
import { createScope } from "@abgin/core/lifecycle";

const scope = createScope();
menuNavigation(document.querySelector("[role=menu]"), scope, { onLeave: () => {} });
```

## Keyboard

Navigation links use Tab and Enter. A summary uses Enter or Space to expand and collapse its group. Tab reaches the
visible links in document order and skips links in closed groups.

A command menu has one Tab stop. Use ArrowUp and ArrowDown to move with wrapping,
Home and End to jump, and Enter or Space to activate an item. The arrow toward the inline end opens a submenu. Type the
first letters of an item to move to it. Typeahead uses `aria-label` when present and otherwise matches the text.

## Accessibility

- Set `aria-current="page"` on the current link. The style distinguishes it with a line and a heavier font weight.
- In a `role="menu"`, items have `role="menuitem"`, `menuitemcheckbox`, or `menuitemradio`, and the `<li>` `role="none"`. Choices keep
  their own `aria-checked`; radio items of one `role="group"` belong together.
- `aria-disabled="true"` keeps an item discoverable through keyboard navigation while preventing activation.
- Use a [popover](popover.md) for text fields and other controls that require their own keyboard interaction.

## Responsive

Items take the width of the list, wrap long words, and are at least 24 px high, 44 px for coarse pointers.

## Direction

Nested lists are indented toward the inline end. A closed disclosure points right in LTR and left in RTL.
An open disclosure points down in both directions. Application submenu indicators point toward their opening side.

## Standard and glass

The list keeps its own content styles in both appearances. Inside a dropdown, drawer, or bar it uses that component’s
surface.
