---
id: "join"
route: "/docs/components/join/"
title: "Button group"
description: "Use a button group to give adjacent controls a shared outline, such as view toggles or a search input and submit button."
kind: "component"
category: "Components"
group: "Actions"
order: 5
sourcePath: "docs/components/join.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "join"
optional: false
---
# Button group

Use a button group to give adjacent controls a shared outline, such as view toggles or a search input and submit button.

```html
<div class="join" role="group" aria-label="View">
  <button type="button" class="btn join-item" aria-pressed="true">Day</button>
  <button type="button" class="btn join-item" aria-pressed="false">Week</button>
</div>
```

```html
<form class="join" role="search" aria-label="Site">
  <label class="visually-hidden" for="q">Search</label>
  <input class="input join-item" id="q" type="search" />
  <button class="btn btn-primary join-item">Go</button>
</form>
```

The [release navigation example](../../examples/documentation/navigation.html#join) joins two links with one outline. Each link keeps its own destination and focus stop.

## Classes

Element: `<div role="group">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `join` | Base class |
| `join-item` | A control of the group |
| `join-xs`, `join-sm`, `join-md`, `join-lg`, `join-xl` | Size; `md` is the default |
| `join-vertical` | Items below each other |

Use `join-item` on the buttons, inputs, and selects that share an outline. Group size applies to each item unless it has
its own size modifier. Other children, such as a visually hidden label, sit outside the joined styling.

## Accessibility

- Give the group a role and name. Use `role="group"` with `aria-label`, or use a named form with `role="search"` for a
  search group.
- Use radio buttons for one choice from several, and `aria-pressed` buttons for independent toggles.
- The focused item stacks above its neighbors to keep its focus ring visible.

## Direction

Corners and borders are at the inline start and end of the group, or at its block start and end with `join-vertical`.

## Standard and glass

The group leaves material to its items. Eligible glass controls retain their joined corners when they render with the
engine.

## Unsupported

Colors and variants belong to the items. The group does not wrap.
