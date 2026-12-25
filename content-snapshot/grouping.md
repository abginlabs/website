---
id: "grouping"
route: "/docs/styling/grouping/"
title: "Grouping"
description: "Lay out a page so people see at a glance what belongs together."
kind: "guide"
category: "Styling and customization"
order: 5
sourcePath: "docs/GROUPING.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
---
# How Abgin groups things

People see groups before they read words. Two fields close together look like one thing. A line around three rows says
they belong together. Abgin's components follow a few rules for this, and you can use the same ones on your page.

## Leave more space between groups than inside them

This is the rule that does the most. Here is a form with two groups:

```html
<form class="stack stack-lg">
  <div class="stack">
    <h2>Contact</h2>
    <div class="field">
      <label class="field-label" for="email">Email</label>
      <input class="input" id="email" type="email" name="email" />
    </div>
    <div class="field">
      <label class="field-label" for="phone">Phone</label>
      <input class="input" id="phone" type="tel" name="phone" />
    </div>
  </div>
  <div class="stack">
    <h2>Card</h2>
    <div class="field">
      <label class="field-label" for="card">Card number</label>
      <input class="input" id="card" name="card" inputmode="numeric" />
    </div>
  </div>
  <button type="submit" class="btn btn-primary">Pay</button>
</form>
```

A label sits 6 px from its field, the fields 16 px from each other, and the two groups 32 px apart. You see two blocks
without a line or a box.

A [stack](components/stack.md) sets the space for you. In your own CSS, use the same distances by name:

| Name | Use it between | Size |
|---|---|---|
| `--ab-gap-tight` | An icon and its label, a label and its field | 6 px |
| `--ab-gap-related` | Buttons in a row, a title and the text under it | 8 px |
| `--ab-gap-group` | The parts of a card or a form | 16 px |
| `--ab-gap-section` | Two sections of a page | 32 px |
| `--ab-gap-page` | The big blocks of a landing page | 64 px |

```css
.price-list {
  display: grid;
  gap: var(--ab-gap-group);
}
```

If two things feel too close, move one name up instead of adding a few pixels. The names also follow `data-density`,
so a compact page keeps its groups.

## Then a tint, then a line

When space isn't enough, put the group on something:

- **Rows that belong together** go in a [list](components/list.md) or a [table](components/table.md). They get a light
  tint and thin lines between the rows.
- **A thing that stands on its own**, such as a plan or a product, goes in a [card](components/card.md). It gets a
  line around it.
- **Something on top of the page**, such as a menu, gets a line and a shadow.

One of these is usually enough. A list in a card is fine. A card in a card in a card is not: inside the second box, go
back to space, or use a [divider](components/divider.md).

## Give each area one main action

```html
<div class="card-actions">
  <button type="button" class="btn btn-primary">Start free</button>
  <button type="button" class="btn btn-ghost">Compare plans</button>
</div>
```

People look first at what is different. One filled button in a dialog, a card, or a form is easy to find. Two compete.
Make the others plain (`btn`), or use `btn-ghost`, `btn-soft`, or `btn-outline`.

Deleting something has a main action too: `btn btn-error` for Delete, and a plain button for the way out.

## The same job looks the same

The chosen tab, the chosen day, and the chosen row all use the same color in the same way, so people learn it once. If
you draw something of your own, use the color for its job: `--ab-color-primary` for what is chosen,
`--ab-color-error` for danger, `--ab-color-muted` for text that matters less.

## Things that belong together move together

A menu's items come in one after another in a blink. When you remove rows from a list, let them leave to one side and
the rest close the gap:

```js
import { leaveTogether } from "@abgin/core/motion";

await leaveTogether(document.querySelectorAll(".list > .done"));
```

People who asked their system for less motion see a short fade instead.

## Check your page

Half close your eyes, or step back from the screen. You should still see:

1. where one group ends and the next begins,
2. one button in each area that stands out,
3. nothing that looks chosen when it isn't.

The full rules are in the [component standard](spec/COMPONENT_STANDARD.md#211-grouping-and-emphasis).
