---
id: "table"
route: "/docs/components/table/"
title: "Table"
description: "Use a table for data that readers compare across rows and columns. To sort, choose, search, or page through the rows, put it in a data table."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 64
sourcePath: "docs/components/table.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "table"
optional: false
---
# Table

Use a table for data that readers compare across rows and columns. To sort, choose, search, or page through the rows, put
it in a [data table](data-table.md).

**Any screen.** On a narrow screen, a wide table scrolls sideways inside its wrapper.

```html
<div class="table-scroll" role="region" aria-label="Invoices" tabindex="0">
  <table class="table table-zebra">
    <caption>Invoices, last 30 days</caption>
    <thead>
      <tr><th scope="col">Select</th><th scope="col">Number</th><th scope="col">Amount</th></tr>
    </thead>
    <tbody>
      <tr aria-selected="true">
        <td><input class="checkbox" type="checkbox" checked aria-label="Select invoice 1043" /></td>
        <th scope="row">1043</th><td>80.50</td>
      </tr>
    </tbody>
  </table>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=table), with every color, size, and
look, and its code for HTML, React, and Vue.

The [selection example](../../examples/documentation/data-entry.html#table) uses a checkbox in each row, with application code updating the selected-row presentation. At narrow widths, the wrapper scrolls horizontally.

## Classes

Element: `<table>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `table` | Base class |
| `table-scroll` | The wrapper that scrolls |
| `table-xs`, `table-sm`, `table-md`, `table-lg`, `table-xl` | Size; `md` is the default |
| `table-zebra` | Every second row has a quiet fill |

Size modifiers set the row density. Use `table-scroll` to keep a wide table’s horizontal scrolling within its wrapper.

## How it moves

| Moment | What you see |
|---|---|
| Anything | A table doesn't move. A wide one scrolls inside its wrapper |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-table-padding-block` | `10px` | The space above and below the text of a cell |
| `--ab-table-padding-inline` | `16px` | The space at the start and end of a cell |
| `--ab-table-font-size` | `--ab-text-sm` | The size of the text. The size classes set it |
| `--ab-table-border` | `--ab-color-separator` | The lines between rows |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-table-cell-fill`, `--ab-table-cell-ink-shadow`, `--ab-table-cell-tracking` | Unset | The cell: its fill color, letter shadow and letter spacing |
| `--ab-table-fill` | Unset | The table: its fill color |
| `--ab-table-scroll-face`, `--ab-table-scroll-radius` | Unset | The scroll: its painted face and corners |
| `--ab-table-thead-depth` | Unset | The header row: its shadow |
| `--ab-table-tr-depth`, `--ab-table-tr-ink` | Unset | The row: its shadow and letter color |

## Do and don't

| Do | Don't |
|---|---|
| Line up numbers at the end, so the digits line up. | Put long paragraphs in cells. |
| Give the table a caption or a heading. | Use a table to lay out a page. |
| Let a wide table scroll sideways on a phone. | Squeeze every column into a phone screen until it can't be read. |

## Accessibility

- Preserve table semantics by keeping the native `display` of table elements. Use `<caption>` and `<th scope>` to
  associate the data with its headings.
- Give the scroll wrapper a name, `role="region"`, and `tabindex="0"` so users can focus and scroll it with the
  keyboard.
- A row with `aria-selected="true"` has a fill and an accent at its start. Give each selection control a distinct name.
  The checkbox exposes its own checked state. Update the row attribute from the checkbox's `change` event.

## Direction

Columns, alignment, and the line of a selected row follow the inline axis.

## Standard and glass

The table uses the `container` surface role and stays opaque in both appearances. Buttons within cells can render their
own material. Use `btn-ghost` where a dense table benefits from lighter actions.

## Unsupported

Colors, variants, and shapes. Titles that stay, sorting, and the rest of what a script can do are in the
[data table](data-table.md).
