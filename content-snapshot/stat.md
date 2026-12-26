---
id: "stat"
route: "/docs/components/stat/"
title: "Statistic"
description: "Use a statistic to show a few key figures at a glance, such as revenue, orders, and new customers on a dashboard. Each figure has a name, a big number, and maybe a note under it, such as the change since last week."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 63
sourcePath: "docs/components/stat.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "stat"
optional: true
---
# Statistic

Use a statistic to show a few key figures at a glance, such as revenue, orders, and new customers on a dashboard. Each
figure has a name, a big number, and maybe a note under it, such as the change since last week.

**Any screen.** The figures sit side by side when there is room and wrap onto more rows on a phone, with a thin line
between them either way.

```html
<dl class="stat">
  <div>
    <dt>Revenue</dt>
    <dd>$10,980</dd>
    <dd>Up 11% from last week</dd>
  </div>
  <div>
    <dt>Orders</dt>
    <dd>412</dd>
  </div>
  <div>
    <dt>Rating</dt>
    <dd>4.8<small> / 5</small></dd>
    <dd>1,204 reviews</dd>
  </div>
</dl>
```

[Try it in the playground](../../examples/documentation/playground.html?component=stat), with every size, and its code
for HTML, React, and Vue.

The [dashboard starter](../../examples/documentation/dashboard.html#stat) opens with four figures that follow the week,
month, or year you pick.

## Classes

Element: a `<dl>`, with a `<div>` around the `<dt>` and `<dd>` of each figure. JavaScript: none.

| Class | Meaning |
|---|---|
| `stat` | Base class. Each `<div>` inside is one figure |
| `stat-xs`, `stat-sm`, `stat-md`, `stat-lg`, `stat-xl` | Size; `md` is the default, with 24 px numbers |
| `stat-plain` | Leaves out the surface, for figures on a page or inside a card. The lines between them stay |

## Inside a figure

There are no classes inside. The parts come from the elements:

- **`<dt>`** is the name of the figure, in small gray text. An icon can go before the words.
- **The first `<dd>`** is the number, big and bold. Its digits all have the same width, so a figure that changes
  doesn't jump around. Put a unit in a `<small>`, such as `4.8<small> / 5</small>` or `72<small> kg</small>`.
- **Any other `<dd>`** is a note in small gray text, such as "Up 11% from last week". For a change people should
  notice, put a soft [badge](badge.md) in the note: `<span class="badge badge-soft badge-success">Up 11%</span>`.

## How it moves

| Moment | What you see |
|---|---|
| Change | A figure shows its new number at once. Nothing moves |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-stat-min` | `9.5rem` | The narrowest a figure gets before the next one wraps onto a new row |
| `--ab-stat-padding` | `--ab-space` × 5 | The space around each figure. It grows with very round corners ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-stat-gap` | `--ab-gap-tight` (6px) | The space between the name, the number, and the notes |
| `--ab-stat-radius` | `--ab-radius-container` | The corners of the surface |
| `--ab-stat-bg` | `--ab-color-base-100` | The surface |
| `--ab-stat-border` | `--ab-color-border` | The edge of the surface |
| `--ab-stat-line` | `--ab-color-separator` | The lines between figures |
| `--ab-stat-shadow` | none | The shadow under the surface |
| `--ab-stat-label-size` | `--ab-text-sm` | The size of the names |
| `--ab-stat-value-size` | `--ab-text-2xl` | The size of the numbers |
| `--ab-stat-note-size` | `--ab-text-sm` | The size of the notes |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-stat-dd-box-sizing`, `--ab-stat-dd-depth`, `--ab-stat-dd-ink`, `--ab-stat-dd-ink-shadow`, `--ab-stat-dd-inline-size`, `--ab-stat-dd-padding`, `--ab-stat-dd-radius`, `--ab-stat-dd-tracking`, `--ab-stat-dd-weight` | Unset | The value (dd): its box sizing, shadow, letter color, letter shadow, width, inner space, corners, letter spacing and font weight |
| `--ab-stat-dt-ink-shadow`, `--ab-stat-dt-tracking`, `--ab-stat-dt-weight` | Unset | The label (dt): its letter shadow, letter spacing and font weight |
| `--ab-stat-plain-face` | Unset | The plain: its painted face |
| `--ab-stat-small-ink` | Unset | The small text: its letter color |

## Do and don't

| Do | Don't |
|---|---|
| Show the three to five figures that matter most. | Put twenty figures in one row. Use a [table](table.md) for that. |
| Keep names short, such as "Revenue" or "New customers". | Repeat the unit in the name and in the number. |
| Say what a change compares to: "from last week". | Show "+11%" with nothing to tell people what it is up from. |

## Accessibility

- A screen reader reads each figure as a term and its description: "Revenue, $10,980, Up 11% from last week".
- To name the whole group, put it in a `<section>` with `aria-label`, such as "Key figures". A `<dl>` can't take a
  name of its own.
- Don't show a change by color alone. Write "Up" or "Down" in the note, as the dashboard starter does.
- When the figures change without a new page, such as after picking another week, they change quietly. Say it in a
  `role="status"` message if people need to know.

## Direction

Right to left, the first figure is on the right and the lines sit on the other side of each figure.

## Standard and glass

Figures sit on an opaque surface in both appearances, like a [card](card.md). They are content, not glass.

## Disabled

A statistic has no disabled look. It shows figures and has nothing to press.

## Unsupported

Colors, variants, and shapes. Color the notes instead, with a badge.

## Limits

Figures in the same row share the width evenly, so a long number in a narrow figure wraps onto a second line. Where
space is tight, shorten the number, such as $10.9k for $10,980.
