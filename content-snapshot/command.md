---
id: "command"
route: "/docs/components/command/"
title: "Command palette"
description: "Use a command palette to let people reach any page or action of an app by typing a few letters: \"ord\" for Orders, \"dark\" to switch to dark mode, a customer's name to open them. It opens with ⌘K on a Mac or Ctrl+K elsewhere, like Spotlight, and is the fastest way around an app with many screens."
kind: "component"
category: "Components"
group: "Overlays"
order: 94
sourcePath: "docs/components/command.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "command"
optional: true
---
# Command palette

Use a command palette to let people reach any page or action of an app by typing a few letters: "ord" for Orders, "dark"
to switch to dark mode, a customer's name to open them. It opens with ⌘K on a Mac or Ctrl+K elsewhere, like Spotlight,
and is the fastest way around an app with many screens.

**Any screen, best with a keyboard.** It is a shortcut for people who know what they want, so keep the same pages and
actions in the navigation too. On a phone, open it from a search button; the field comes up with the keyboard.

```html
<button type="button" class="btn" command="show-modal" commandfor="commands">
  Search <kbd class="kbd">⌘K</kbd>
</button>

<dialog class="command" id="commands" aria-label="Commands" closedby="any">
  <input class="command-input" type="search" placeholder="Search" aria-label="Search pages and actions">
  <div class="command-list">
    <section class="command-group" aria-labelledby="pages-title">
      <h2 id="pages-title">Pages</h2>
      <ul>
        <li><a class="command-item" href="/orders">Orders <small>12 waiting</small></a></li>
        <li><a class="command-item" href="/customers">Customers</a></li>
      </ul>
    </section>
    <section class="command-group" aria-labelledby="actions-title">
      <h2 id="actions-title">Actions</h2>
      <ul>
        <li><button type="button" class="command-item">New order <kbd class="kbd command-kbd">N</kbd></button></li>
      </ul>
    </section>
  </div>
  <p class="command-empty">No results</p>
</dialog>
```

```js
import { command } from "@abgin/ui/command";

command.mount(document.querySelector(".command"));
```

[Try it in the playground](../../examples/documentation/playground.html?component=command), with each look, and its
code for HTML, React, and Vue.

The [overlays example](../../examples/documentation/overlays.html#command) has a palette for the page: links to its
sections, and actions that open a drawer, switch to dark mode, and archive a review.

## Classes

Element: a `<dialog>` with a search field, a list of rows, and a line for when nothing matches. Each row is a link, or a
button for an action. JavaScript: required to search, `@abgin/ui/command`, which `@abgin/ui/auto` mounts on every
`command`.

| Class | Meaning |
|---|---|
| `command` | Base class, on the `<dialog>` |
| `command-input` | The search field, first in the dialog. It shows once the script runs |
| `command-list` | Everything under the field: rows, or groups of rows. The lists in it need no class |
| `command-group` | A group of rows with a heading, which is its first child and names it |
| `command-item` | A row: a link that goes somewhere, or a button that does something |
| `command-kbd` | On a [key](kbd.md) at the end of a row, its shortcut: the row places it and sizes it |
| `command-empty` | The line that shows when nothing matches, such as "No results" |

Inside a row, a picture first (an icon) sits in front in gray, `<small>` adds words after the name in gray, such as where a
page is, and a [key](kbd.md), `<kbd class="kbd command-kbd">`, shows the row's own shortcut at the end. Add `data-keywords` for words people might type that are not
in the name, such as `data-keywords="theme night"` on "Switch to dark mode".

## What the script does

- The field shows. Typing keeps the rows that have every word typed, in any order, ignoring case and accents, and hides
  groups with nothing left. When nothing matches, `command-empty` shows, and a screen reader says it.
- The best match is marked: a name that starts with what you typed, then a word that does, then the first row. Enter runs
  it, so typing "ord" and Enter opens Orders.
- Up and Down move the mark, round from the last row to the first. The pointer marks the row it moves over. The keyboard
  stays in the field the whole time.
- A row runs as a click does: a link goes, a button's click handlers run. The palette closes first, so a row can open
  another dialog, which then keeps the focus.
- Escape clears the field, and a second Escape closes the palette. A click outside closes it too.
- ⌘K on Apple devices and Ctrl+K elsewhere open and close it from anywhere on the page. Set `aria-keyshortcuts` on the
  dialog for other keys, such as `aria-keyshortcuts="Control+K Meta+K /"`. A key without Control, ⌘, or Alt, such as `/`,
  is left alone while people type in a field. A letter is found by its place on the keyboard, so Ctrl+K also works with a
  Persian or a Russian layout. On a page with more than one palette, give the shortcut to one: set `data-shortcut="none"`
  on the others and they open from their buttons only.
- Each time it opens, the field is empty and the list starts from the top. Text that your page puts in the field as it
  opens stays.
- Change the rows at any time, for example with results you fetch as people type: the list follows.

Without the script the field stays hidden, because it can't search, and the dialog is a list of links and buttons that
Tab goes through.

## How it moves

| Moment | What you see |
|---|---|
| Open | The palette fades in and grows a little out of the middle, on a spring, and the page dims |
| Close | It fades out and shrinks back a little, faster |
| Type | Rows that don't match go at once, and the list gets shorter. The field stays where it is |
| Point at a row | The mark moves to it, with a short fade |

Reduced motion keeps only the fades.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-command-size` | `40rem` | The width, never more than the screen |
| `--ab-command-offset` | 12% of the screen's height, at most 6rem | How far from the top it sits |
| `--ab-command-max-block` | `22rem` | The most the list grows to before it scrolls |
| `--ab-command-padding` | `--ab-space` × 2 | The space around the list and between groups |
| `--ab-command-font-size` | `--ab-type-body-size` | The size of the rows |
| `--ab-command-input-size` | `--ab-text-lg` | The size of the text in the field |
| `--ab-command-bg` | `--ab-color-base-100` | The fill. In Glass, glass |
| `--ab-command-border` | `--ab-color-border` | The edge, and the line under the field |
| `--ab-command-shadow` | `--ab-elevation-4` | The shadow |
| `--ab-command-radius` | `--ab-radius-container` × 1.5 | The corners, as round as its rows leave room for ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `--ab-command-scrim` | the scrim color at 60% | The dimmed page behind. Lighter in Glass |
| `--ab-command-active` | a gray, from the text color | The fill of the marked row |

## Do and don't

| Do | Don't |
|---|---|
| Name rows the way people say them: "New order", "Switch to dark mode". | Use the names of your code, such as "toggleTheme". |
| Keep every page and action also somewhere people can see it. | Make the palette the only way to do something. |
| Show a row's own shortcut with a `kbd`, so people learn it. | Put long descriptions in rows: a few words of `<small>` at most. |

## Accessibility

- The dialog needs a name, with `aria-label` or `aria-labelledby`, and so does the field.
- The script gives the field the role of a combobox and the list the role of a list box, with each row an option and each
  group a group named by its heading. The keyboard stays in the field, and a screen reader reads the marked row as the
  mark moves (`aria-activedescendant`).
- Name the button that opens it for what it does, such as "Search", and show the shortcut in it with `<kbd>`. A screen
  reader reads it, so people hear the shortcut too.
- `command-empty` becomes a live region, so "No results" is read out when nothing matches.
- Rows are at least 44 px tall on a touch screen. The page behind doesn't scroll while the palette is open.
- In forced colors, the marked row takes the highlight color, and the edge and the magnifying glass the text color.

## Direction

Right to left, the field and the rows start at the right, the magnifying glass sits at the right and faces the other way,
and shortcuts sit at the left end of their rows.

## Standard and glass

In Standard, the palette is a plain surface with a shadow over a dimmed page. In Glass, it is a panel of glass, like
Spotlight on a Mac, and the page behind dims less, so it shows through.

## Disabled

A row people can't use yet takes `disabled` on a button, or `aria-disabled="true"` on a link. It fades to half, still
shows up in searches so people know it exists, and the mark and Enter skip it.

## Unsupported

Colors and sizes: it is an overlay with one size, like Spotlight; the tokens above change its width and text. Rows that
open a second level of commands, and fuzzy matching of misspelled words: build those in your app on top of the rows, for
example by replacing the rows as people type.

## Limits

- The script searches the rows that are in the page. For thousands of items, such as every customer, fetch the matches as
  people type and replace the rows with them.
- The field goes first in the dialog, so the magnifying glass lines up with it.
