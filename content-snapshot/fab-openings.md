---
id: "fab-openings"
route: "/docs/components/fab-openings/"
title: "FAB openings"
description: "More ways for the speed dial of a floating action button to open: on a quarter circle from the corner, on a half circle above a button in the middle of the bottom, in a row beside the button, or with the button growing into a small panel of its actions. Without them a speed dial opens as a column."
kind: "component"
category: "Components"
group: "Actions"
order: 16
sourcePath: "docs/components/fab-openings.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "fab-openings"
optional: true
---
# FAB openings

More ways for the speed dial of a [floating action button](fab.md) to open: on a quarter circle from the corner, on a
half circle above a button in the middle of the bottom, in a row beside the button, or with the button growing into a
small panel of its actions. Without them a speed dial opens as a column.

**Best on phones**, as the floating button is.

```html
<button type="button" class="btn btn-primary btn-circle btn-xl fab fab-quarter" popovertarget="create" aria-label="Create">
  <span class="fab-icon" aria-hidden="true"><span class="icon" data-icon="plus"></span></span>
</button>
<div class="fab-dial" popover id="create" role="group" aria-label="Create">
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="create" popovertargetaction="hide"><span class="icon" data-icon="camera" aria-hidden="true"></span><span class="fab-label">Photo</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="create" popovertargetaction="hide"><span class="icon" data-icon="note" aria-hidden="true"></span><span class="fab-label">Note</span></button>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=fab-openings), with its code for
HTML, React, and Vue.

Import `@abgin/css/components/fab-openings.css` next to `fab.css`.

## Classes

Element: the `<button>` of a `fab` that opens a `fab-dial`. JavaScript: none.

| Class | Meaning |
|---|---|
| `fab-quarter` | The actions open on a quarter circle around the button, toward the page, each a round button with its icon |
| `fab-half` | The actions open on a half circle above the button, which stands in the middle of the bottom edge |
| `fab-row` | The actions open in a row beside the button, and wrap upward when they don't fit |
| `fab-morph` | The button grows into a panel of its actions, as an overlay surface, and shrinks back into it |

In a quarter, a half or a row the words of an action, its `fab-label`, are a tip over it on hover and focus. A circle
holds up to five actions.

## How it moves

| Moment | What you see |
|---|---|
| A quarter, a half or a row opens | The actions travel out of the button to their places, one after another, on the same curve, all within 320 ms |
| A morph opens | The button grows into the panel from its corner, and shrinks back into it as it closes |
| The dial closes | The actions go back into the button, and the cross turns back into a plus |

With reduced motion the actions are there at once, and the panel opens and closes at once.

## Do and don't

| Do | Don't |
|---|---|
| Use a circle for two to five actions with clear icons. | Put actions without a clear icon in a circle: their words only show on hover and focus. |
| Use the morph for actions that need their words, such as a short menu. | Grow the panel into a form: open a [sheet](sheet.md) for that. |

## Accessibility

- The button and the dial work as any speed dial does: see [the floating action button](fab.md#accessibility).
- In a circle or a row an action shows its words only on hover and focus, so each action still has them in its
  `fab-label`, which is its name.
- The tip of a focused action shows without a pointer, so keyboard users see the name too.

## Direction

Right to left a quarter opens toward the left, a row runs to the left of the button, and the morph grows from the
bottom left corner.

## Standard and glass

The round actions and the panel take the look of buttons and of an overlay in every style: solid in Standard, glass in
Glass.

## Unsupported

Their own colors, sizes, and shapes: they come from the button.
