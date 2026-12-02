---
id: "table"
route: "/docs/components/table/"
title: "Table"
description: "Use a table for data that readers compare across rows and columns."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 19
sourcePath: "docs/components/table.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "table"
optional: false
---
# Table

Use a table for data that readers compare across rows and columns.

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

Colors, variants, shapes, sticky headers, and sorting. There is no grid script.
