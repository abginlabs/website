---
id: "join"
route: "/docs/components/join/"
title: "Button group"
description: "Use a button group to give adjacent controls a shared outline, such as view toggles or a search input and submit button."
kind: "component"
category: "Components"
group: "Actions"
order: 14
sourcePath: "docs/components/join.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "join"
optional: false
---
# Button group

Use a button group to give adjacent controls a shared outline, such as view toggles or a search input and submit button.

**Any screen.**

```html
<div class="join" role="group" aria-label="View">
  <button type="button" class="btn join-item" aria-pressed="true">Day</button>
  <button type="button" class="btn join-item" aria-pressed="false">Week</button>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=join), with every color, size, and
look, and its code for HTML, React, and Vue.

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

## How it moves

| Moment | What you see |
|---|---|
| Anything | A group doesn't move. Each button in it presses on its own |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-join-depth`, `--ab-join-fill`, `--ab-join-gap`, `--ab-join-padding`, `--ab-join-radius` | Unset | The join: its shadow, fill color, gap between items, inner space and corners |
| `--ab-join-item-edge`, `--ab-join-item-radius` | Unset | The item: its outline and corners |

## Do and don't

| Do | Don't |
|---|---|
| Join controls that work together, like a search field and its button. | Join buttons that do unrelated things. |
| Keep joined items the same size. | Join a long row of buttons. A [toolbar](toolbar.md) or a [segmented control](segmented.md) fits better. |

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
