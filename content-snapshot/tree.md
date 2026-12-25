---
id: "tree"
route: "/docs/components/tree/"
title: "Tree view"
description: "Use a tree view for things that sit inside other things: the files of a project, the folders of a mail account, the chapters and sections of a long guide, or the teams of a company. Folders open and close, and the file you are on is marked, as in the Files sidebar on iPad and the Finder on a Mac."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 67
sourcePath: "docs/components/tree.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "tree"
optional: true
---
# Tree view

Use a tree view for things that sit inside other things: the files of a project, the folders of a mail account, the
chapters and sections of a long guide, or the teams of a company. Folders open and close, and the file you are on is
marked, as in the Files sidebar on iPad and the Finder on a Mac.

**Any screen.** On a computer it fits a sidebar, where people click and use the arrow keys. On a phone the rows are
finger-sized, but a deep tree gets narrow there: for more than two or three levels, show one level per screen with a
[grouped list](list.md) and [screens](screen.md), as the Files app does on iPhone.

```html
<ul class="tree" aria-label="Project">
  <li>
    <details open>
      <summary class="tree-item">src</summary>
      <ul>
        <li><a class="tree-item" href="#main" aria-current="page">main.ts</a></li>
        <li><a class="tree-item" href="#theme">theme.ts</a></li>
      </ul>
    </details>
  </li>
  <li><a class="tree-item" href="#readme">README.md</a></li>
</ul>
```

```js
import { tree } from "@abgin/ui/tree";

tree.mount(document.querySelector(".tree"));
```

[Try it in the playground](../../examples/documentation/playground.html?component=tree), with each option and look,
and its code for HTML, React, and Vue.

The [navigation example](../../examples/documentation/navigation.html#tree) has the files of a release, with buttons
for files and a line under the tree that says which one is open.

## Classes

Element: a `<ul>` of `<li>`s. A folder is a `<details>` with a `<summary>` and a `<ul>` of its own rows; a file is a
link, or a button when it changes something on the page instead of going somewhere. JavaScript: optional,
`@abgin/ui/tree`, which `@abgin/ui/auto` mounts on every `tree`.

| Class | Meaning |
|---|---|
| `tree` | Base class, on the outer `<ul>`. The lists inside it need no class |
| `tree-item` | A row: the `<summary>` of a folder, or the link or button of a file |
| `tree-lines` | A thin line beside the rows of each open folder, which helps in a deep tree |
| `tree-primary`, `tree-secondary`, `tree-accent`, `tree-neutral`, `tree-info`, `tree-success`, `tree-warning`, `tree-error` | The color of the current row; `primary` is the default |
| `tree-xs`, `tree-sm`, `tree-md`, `tree-lg`, `tree-xl` | The size of the rows and their text; `md` is the default |

The current row is the one with `aria-current` (`"page"` for a link to the page on show, `"true"` for a button) or
`aria-selected="true"`. It gets a line at its start, a soft wash of the color and heavier text.

## Folders

A folder's chevron points at its name while it is closed and turns down when it opens. Add `open` to the `<details>`
of the folders that start open, such as the one that holds the current file.

The rows of a folder sit in so far that their chevrons line up under the folder's name. Files have no chevron, and
their names line up with the names of the folders beside them.

## What the script adds

Without the script, a click or Enter opens a folder, and every row is its own Tab stop. That is fine for a short tree.
For a long one, the script makes the whole tree one Tab stop, on the current row, with the keys of a file list:

| Key | What it does |
|---|---|
| Down, Up | The next or the previous row that shows. Rows inside closed folders are skipped |
| Home, End | The first or the last row |
| Right | On a closed folder, opens it. On an open folder, goes to its first row |
| Left | On an open folder, closes it. Anywhere else, goes up to the folder around the row |
| Enter, Space | Opens or closes a folder, or follows a link or presses a button, as without the script |
| Letters | Goes to the next row whose name starts with what you type. The same letter again goes on to the next one |

When a folder closes over the row that held the Tab stop, its own row takes it, so Tab never lands on nothing.

## How it moves

| Moment | What you see |
|---|---|
| Open a folder | The chevron turns down with a small spring, and the rows fade in from a little above |
| Close a folder | The chevron turns back, and the rows go at once |
| Point at a row | A light wash under it; a press makes it a little darker |

The rows below a folder move to their new place at once, as in an [accordion](accordion.md): sliding them would push
everything under the tree down a little at a time. Reduced motion stops the turn and the fade.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-tree-color` | `--ab-color-primary` | The color of the current row |
| `--ab-tree-height` | `--ab-control-height-md` | The height of a row, at four fifths of it, and never under the smallest target |
| `--ab-tree-padding` | `--ab-control-padding-md` | The space at the sides of a row |
| `--ab-tree-font-size` | `--ab-control-text-md` | The size of the text |
| `--ab-tree-chevron` | `0.75em` | The size of a folder's chevron |
| `--ab-tree-gap` | `--ab-gap-tight` (6px) | The space between the chevron and the name |
| `--ab-tree-indent` | the chevron and the gap | How far the rows of a folder sit in |
| `--ab-tree-guide` | `--ab-connector-color` | The color of the lines of `tree-lines` |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-tree-depth`, `--ab-tree-face`, `--ab-tree-fill`, `--ab-tree-inset`, `--ab-tree-radius` | Unset | The tree: its shadow, painted face, fill color, inset and corners |
| `--ab-tree-item-radius` | Unset | The item: its corners |

## Do and don't

| Do | Don't |
|---|---|
| Open the folders that lead to the current row, so people see where they are. | Start with every folder shut and the current file hidden inside one. |
| Keep names short, and put details such as a size or a date on the page the row opens. | Fit a whole table into each row. |
| Use links for rows that go somewhere, and buttons for rows that change what the page shows. | Make a folder's name a link as well: a click on it opens the folder. |

## Accessibility

- A screen reader reads it as nested lists: "list, 3 items", then each folder as "src, collapsed" or "expanded", from
  the native `<details>`, and each file as a link or a button. Name the tree with `aria-label` or `aria-labelledby`.
- The current row says "current page" or "current", from `aria-current`. Move it when another row is picked.
- The tree does not take `role="tree"`. That role asks a screen reader to read rows as tree items, and it only works
  with every state kept in ARIA by a script; native lists and disclosures read well with or without the script.
- A row you can't open yet takes `aria-disabled="true"`: it fades and the script won't open it from the keyboard.
- Rows are at least 24 px tall, and 44 px on a touch screen.
- In forced colors, the current row gets an outline and the chevrons the text color.

## Direction

Right to left, the chevrons sit on the right and point left while a folder is closed, the rows sit in from the right,
and the lines run on the right. Left opens a folder and Right closes it.

## Standard and glass

A tree is content, and in Glass it sits on the glass of the sidebar around it. On the page itself it gets the fill of a
region there, so its rows can be read over artwork: also import `@abgin/styles/glass/tree.css`.

## Disabled

A row people can't use yet takes `aria-disabled="true"`. It fades to half and loses its hover and press. A link or a
folder then can't be followed or opened with the pointer, and `@abgin/ui/auto` stops Enter too, as for any
[link](link.md). On a button row, ignore the click in your handler. The row stays in the list and in the arrow-key order,
so people know it is there.

## Unsupported

Variants and shapes. Check boxes in rows, rows you can drag to another folder, and renaming a row in place: build
those in your app around the tree. Choosing many rows at once.

## Limits

- Folders load with the page. For a folder whose rows come from a server, fill its `<ul>` when its `<details>` fires
  `toggle`, and show a row that says "Loading" until they come.
- A very long tree, thousands of rows, is slow to show at once. Keep deep folders closed, or page through them.
