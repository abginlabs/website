---
id: "context-menu"
route: "/docs/components/context-menu/"
title: "Context menu"
description: "A context menu shows what you can do with one thing on the page, right where it is: right-click a file on a Mac, or press and hold a photo on iPhone. Use it for actions on an item that don't need a button of their own, such as Copy, Rename, or Delete."
kind: "component"
category: "Components"
group: "Overlays"
order: 95
sourcePath: "docs/components/context-menu.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "context-menu"
optional: true
---
# Context menu

A context menu shows what you can do with one thing on the page, right where it is: right-click a file on a Mac, or
press and hold a photo on iPhone. Use it for actions on an item that don't need a button of their own, such as Copy,
Rename, or Delete.

**Any screen.** A right click opens it on a desktop, and a long press on a phone.

Import `@abgin/css/components/context-menu.css` or `abgin/components/context-menu.css` alongside the tokens and base
stylesheet. For Glass, also import `@abgin/styles/glass/context-menu.css`. It needs `@abgin/ui/context-menu`, or
`@abgin/ui/auto`, which loads it when a page has a context menu.

```html
<ul class="list" aria-label="Photos">
  <li>
    <a class="list-item" href="/photos/beach" data-context-menu="photo-menu">Beach</a>
  </li>
</ul>

<div class="context-menu" popover id="photo-menu" role="menu" aria-label="Photo">
  <ul class="menu" role="none">
    <li role="none"><button type="button" class="menu-item" role="menuitem">Copy</button></li>
    <li role="none"><button type="button" class="menu-item" role="menuitem">Share</button></li>
    <li role="separator"></li>
    <li role="none"><button type="button" class="menu-item" role="menuitem">Delete</button></li>
  </ul>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=context-menu), with every color, size,
and look, and its code for HTML, React, and Vue.

```js
import { contextMenu } from "@abgin/ui/context-menu";

contextMenu.mount(document);
```

Mount it once for the whole page. Any element with `data-context-menu` opens the menu it names, and many items can
share one menu. To know which item it was opened for, listen for the menu's `toggle` event and read the item that
had the right click or the long press, or give each item its own menu.

## How it opens

- **Right click:** the menu opens where you clicked, with its corner at the pointer.
- **Long press:** hold the item for half a second. It sinks a little while you hold it, springs back, and the menu
  opens under it. Lifting your finger then does nothing more, so a link isn't followed.
- **Keyboard:** focus the item and press Shift+F10 or the menu key. The menu opens under the item.

Near an edge of the window the menu opens upward or toward the other side, so it always fits. Escape, a click
outside, choosing an item, or scrolling the page closes it.

To open it from your own code, call `openContextMenu(item)`, or `openContextMenu(item, { x, y })` to open it at a
point in the window.

## Classes

| Class | Use |
|---|---|
| `context-menu` | The menu. Use it on an element with `popover` and `role="menu"`, holding a [menu](menu.md). |

| Attribute | Use |
|---|---|
| `data-context-menu` | On the item: the `id` of the menu it opens. |

## How it moves

| Moment | What you see |
|---|---|
| You hold an item | It sinks a little over half a second |
| The menu opens | It grows out of the point you clicked, or out of the item, and fades in, on the smooth spring |
| The item lets go | It springs back to its size as the menu opens |
| The menu closes | It shrinks back toward where it came from and fades out |

With reduced motion the menu appears and disappears at once, and the item doesn't sink.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-context-menu-bg` | the page color | The fill |
| `--ab-context-menu-radius` | 1.5 × the container radius | The corners, as round as its rows leave room for ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-context-menu-min-size` | `13.75rem` | The narrowest it gets |
| `--ab-context-menu-max-size` | `20rem` | The widest it gets |
| `--ab-context-menu-hold` | `500ms` | How long a finger holds an item before the menu opens. Set it on the item or the page. |
| `--ab-context-menu-fg` | the text color | The text |
| `--ab-context-menu-border` | the border color | The line around it |
| `--ab-context-menu-shadow` | `--ab-elevation-3` | The shadow |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-context-menu-face` | Unset | The context menu: its painted face |

## Do and don't

| Do | Don't |
|---|---|
| Use it for shortcuts. Every action in it must also be reachable another way. | Make a long press the only way to delete or share. |
| Put the most used actions first and the destructive ones last. | Put more than about seven items in one menu. |

## Accessibility

- The menu is a real `role="menu"`: focus moves to its first item, the arrow keys, Home, End, and typing move
  between items, and Escape closes it and puts focus back on the item.
- Shift+F10 and the menu key open it from the keyboard, the same as a right click.
- A context menu is a shortcut. Put any action people need somewhere else too, such as on the screen the item opens,
  because nobody can see that a menu is there until they try.
- An item that is `disabled` or has `aria-disabled="true"` opens no menu.

## Direction

In right-to-left text the menu opens toward the left of the pointer, and under an item it lines up with the item's
right edge.

## Standard and glass

In Standard the menu is a solid panel with a soft shadow. With `data-style="glass"` it is glass, like a dropdown
menu, and with reduced transparency it turns solid again.

## Disabled

Disable an item of the menu that can't be used right now. It stays in the menu, faded, and the keys skip over it.

```html
<li role="none"><button type="button" class="menu-item" role="menuitem" disabled>Paste</button></li>
```
