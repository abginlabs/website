---
id: "menu"
route: "/docs/components/menu/"
title: "Menu"
description: "Use menu styles for navigation links or for a list of application commands."
kind: "component"
category: "Components"
group: "Navigation"
order: 72
sourcePath: "docs/components/menu.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "menu"
optional: false
---
# Menu

Use menu styles for navigation links or for a list of application commands.

**Any screen.**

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

[Try it in the playground](../../examples/documentation/playground.html?component=menu), with every color, size, and
look, and its code for HTML, React, and Vue.

The [reading example](../../examples/documentation/reading.html#menu) uses a native disclosure for a group of navigational links. Open it with Enter or Space.

## Classes

Element: `<ul>`, `<ul role="menu">`. JavaScript: optional (`@abgin/ui/menu`).

| Class | Meaning |
|---|---|
| `menu` | Base class |
| `menu-item` | A link, a native disclosure summary, or a command |
| `menu-xs`, `menu-sm`, `menu-md`, `menu-lg`, `menu-xl` | Size; `md` is the default |
| `menu-primary`, `menu-secondary`, `menu-accent`, `menu-neutral`, `menu-info`, `menu-success`, `menu-warning`, `menu-error` | Color of the current page or choice; `primary` is the default |

## How it moves

| Moment | What you see |
|---|---|
| Hover an item | It tints under the pointer |
| Press an item | It tints a little more. An item whose submenu is open stays tinted |
| Open a group | The chevron flips. The items show at once |
| Keyboard focus | A focus ring fades in |
| Disabled | Faded, no press |

A menu that opens in a [dropdown](dropdown.md#how-it-moves) grows out of its button.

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

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-menu-color` | primary | The tint of the current item and the bar at its start. The color classes set it |
| `--ab-menu-height` | `--ab-control-height-md` | The height of an item, a little less than a button's. The size classes set it |
| `--ab-menu-padding` | `--ab-control-padding-md` | The space at each end of an item. The size classes set it |
| `--ab-menu-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it |
| `--ab-menu-inset` | `6px` | The space between the edge of the menu and its items |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-menu-fill`, `--ab-menu-radius` | Unset | The menu: its fill color and corners |

## Do and don't

| Do | Don't |
|---|---|
| Use it for a list of places to go, or of commands, in a panel. | Use it for actions on one thing. A [dropdown](dropdown.md) fits that. |
| Mark the current page with `aria-current="page"`. | Nest more than two levels. |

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

In glass appearance, a menu that lies on the page itself gets the fill of a region, so its items can be read over
artwork. In a card, a sidebar, or any other surface it has none.

The list keeps its own content styles in both appearances. Inside a dropdown, drawer, or bar it uses that component’s
surface.
