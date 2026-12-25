---
id: "tabs"
route: "/docs/components/tabs/"
title: "Tabs"
description: "Use tabs to switch between panels that share a place on the page."
kind: "component"
category: "Components"
group: "Navigation"
order: 80
sourcePath: "docs/components/tabs.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "tabs"
optional: false
---
# Tabs

Use tabs to switch between panels that share a place on the page.

**Any screen.**

```html
<div class="tabs">
  <div class="tabs-list" role="tablist" aria-label="Account">
    <button type="button" class="tab" role="tab" id="tab-profile" aria-controls="panel-profile" aria-selected="true">Profile</button>
    <button type="button" class="tab" role="tab" id="tab-billing" aria-controls="panel-billing" aria-selected="false">Billing</button>
  </div>
  <div class="tabs-panel" role="tabpanel" id="panel-profile" aria-labelledby="tab-profile">...</div>
  <div class="tabs-panel" role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" hidden>...</div>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=tabs), with every color, size, and
look, and its code for HTML, React, and Vue.

In the [release updates example](../../examples/documentation/navigation.html#tabs), press Right Arrow from **Added** to bring **Fixed** into view.

## Classes

Element: `<div role="tablist"> of <button role="tab">`. JavaScript: required (`@abgin/ui/tabs`).

| Class | Meaning |
|---|---|
| `tabs` | Base class |
| `tab` | A tab |
| `tabs-list` | The list of tabs |
| `tabs-panel` | A panel |
| `tabs-indicator` | The moving mark; created by the script |
| `tabs-primary`, `tabs-secondary`, `tabs-accent`, `tabs-neutral`, `tabs-info`, `tabs-success`, `tabs-warning`, `tabs-error` | Color of the mark under the selected tab; `primary` is the default |
| `tabs-xs`, `tabs-sm`, `tabs-md`, `tabs-lg`, `tabs-xl` | Size; `md` is the default |
| `tabs-soft` | A track with a filled mark |
| `tabs-outline` | A box around the selected tab |

Use links in a [navbar](navbar.md) or [menu](menu.md) to navigate between pages. Set `aria-orientation="vertical"` on
the tablist to place it beside the panels.

## JavaScript

```js
import { tabs, select } from "@abgin/ui/tabs";

const element = document.querySelector(".tabs");
tabs.mount(element);
element.addEventListener("abgin:select", ({ detail }) => console.log(detail.tab, detail.panel, detail.previous));
select(document.getElementById("tab-billing"));
```

- Selection lives in `aria-selected` and `hidden`. The behavior observes DOM changes and emits `abgin:select` for each
  selection. `select()` returns `false` when the tab cannot be selected.
- Tabs and panels can be added, removed, disabled, or replaced. Removing the selected tab selects a neighbor.
- Set `data-activation="manual"` on the `tabs` element when opening a panel loads content. Arrow keys then move focus,
  and Enter or Space selects.
- Without JavaScript, the initially selected panel stays visible.

## How it moves

| Moment | What you see |
|---|---|
| Hover | The label of a tab darkens |
| Press | The tab gives way a little and springs back |
| Pick another tab | With `@abgin/ui/tabs`, the mark stretches toward it, leading edge first, and the other edge catches up a moment later. It works the same in vertical lists and in right-to-left pages |
| Keyboard focus | A ring inside the tab |
| Disabled | Faded to `--ab-state-disabled-opacity`, no press |

Without the script the mark belongs to the selected tab and appears there at once. With reduced motion the mark moves
into place immediately and nothing presses in.

## Keyboard

| Key | Does |
|---|---|
| Tab | Enters the list at the selected tab, then goes to its panel |
| Arrow keys along the list | The next or the previous tab, around the ends; it is selected unless activation is manual |
| Home, End | The first, the last tab |
| Enter, Space | Selects the tab |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-tabs-color` | primary | The mark of the selected tab. The color classes set it |
| `--ab-tabs-height` | `--ab-control-height-md` | The least height of a tab. The size classes set it |
| `--ab-tabs-padding` | `--ab-control-padding-md` | The space at each end of a tab. The size classes set it |
| `--ab-tabs-font-size` | `--ab-control-text-md` | The size of the labels. The size classes set it |
| `--ab-tabs-gap` | `--ab-gap-group` (16px) | The space between the tabs and the panel |
| `--ab-tabs-bg` | `transparent`, base 200 in `tabs-soft` | The fill behind the tabs |
| `--ab-tabs-radius` | `0`, rounded in `tabs-soft` | The corners of that fill |
| `--ab-tabs-indicator` | base 100 | The pill behind the selected tab in `tabs-soft` |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-tabs-indicator-depth`, `--ab-tabs-indicator-display`, `--ab-tabs-indicator-motion` | Unset | The indicator: its shadow, whether it shows and motion |
| `--ab-tabs-list-depth`, `--ab-tabs-list-gap`, `--ab-tabs-list-line`, `--ab-tabs-list-padding` | Unset | The list: its shadow, gap between items, line and inner space |

## Do and don't

| Do | Don't |
|---|---|
| Use tabs to switch between views of related content on one page. | Use tabs for steps people must take in order. |
| Keep tab names short and clear. | Show more than about six tabs. Group them, or use a [select](select.md). |

## Accessibility

- Name the tablist and connect each tab to its panel with `aria-controls`. The behavior adds `aria-labelledby` to a
  panel when absent.
- `aria-disabled="true"` keeps an unavailable tab reachable. `disabled` removes it from keyboard navigation. A panel
  without a focusable descendant becomes a Tab stop so users can reach and scroll it.
- The selected tab has a visual indicator that remains visible in forced colors.

## Responsive

A list that is too wide scrolls along its axis and keeps the selected tab in view. With `data-surface="container"` it wraps.

## Direction

The list, the mark, and the arrow keys follow the direction, also when it changes.

## Standard and glass

- The list of `tabs-soft` is a bar surface (role `bar`) with the mark of the selection on it; the other variants have no material.
- `data-surface="container"` on the list takes its material away and gives it to the mark (role `control`): the selection is a piece of
  glass over what is behind the tabs. The labels are then on the page itself: use it over calm backdrops.
- The mark stretches on two CSS springs (see How it moves). When the engine renders it, `@abgin/glass/components` moves it as one shape.
  Reduced motion moves it into place immediately. See the [rendering strategy](../spec/RENDERING_STRATEGY.md).

## Limits

A long list scrolls without buttons for it. Tabs with a close button are not built: a button in a button is not valid.
