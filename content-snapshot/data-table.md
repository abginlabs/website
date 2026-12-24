---
id: "data-table"
route: "/docs/components/data-table/"
title: "Data table"
description: "Use a data table for rows people work with: orders to sort, customers to find, invoices to choose and pay. It is a plain table in a section, with a title and its actions above it, and only the parts you put in: sorting, choosing rows, search and filters, pages, rows that open, and columns that stay while the rest scrolls."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 52
sourcePath: "docs/components/data-table.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "data-table"
optional: true
---
# Data table

Use a data table for rows people work with: orders to sort, customers to find, invoices to choose and pay. It is a plain
[table](table.md) in a section, with a title and its actions above it, and only the parts you put in: sorting, choosing
rows, search and filters, pages, rows that open, and columns that stay while the rest scrolls.

**Any screen.** On a computer the column titles stay at the top of the page while you scroll. Where the columns don't fit,
the table scrolls in its own box, and on a phone each row becomes a small block with the column titles as labels.

```html
<section class="data-table" aria-labelledby="orders">
  <header class="data-table-bar">
    <h2 class="data-table-title" id="orders">Orders</h2>
    <div class="data-table-actions"><button type="button" class="btn btn-primary btn-sm">New order</button></div>
  </header>
  <div class="table-scroll" role="group" aria-labelledby="orders" tabindex="0">
    <table class="table">
      <thead>
        <tr>
          <th scope="col" data-sort="number"><button type="button" class="data-table-sort">Order</button></th>
          <th scope="col"><button type="button" class="data-table-sort">Customer</button></th>
          <th scope="col" data-sort="date"><button type="button" class="data-table-sort">Date</button></th>
          <th scope="col" data-sort="number" class="data-table-end">
            <button type="button" class="data-table-sort">Total</button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">1042</th>
          <td>Mina Rahimi</td>
          <td><time datetime="2026-12-18">Dec 18</time></td>
          <td class="data-table-end">$24.00</td>
        </tr>
        <tr>
          <th scope="row">1043</th>
          <td>Contoso</td>
          <td><time datetime="2026-12-17">Dec 17</time></td>
          <td class="data-table-end">$80.50</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

```js
import { dataTable } from "@abgin/ui/data-table";

dataTable.mount(document.querySelector(".data-table"));
```

[Try it in the playground](../../examples/documentation/playground.html?component=data-table) with everything on it, and
copy its code for HTML, React, and Vue.

The [data entry example](../../examples/documentation/data-entry.html#data-table) has a list of reports to search, sort,
and page through.

It works on the rows in your HTML. There is no data model to learn: print the rows with your own templates, and the table
sorts, filters, and pages what is there. When the rows are too many for one page, [ask your server](#rows-from-a-server).

## Classes

Element: a `<section>` with a name, around a `.table` in its `.table-scroll`. JavaScript: optional,
`@abgin/ui/data-table`, which `@abgin/ui/auto` mounts on every `data-table`. Without it, it is a table that reads and
scrolls sideways.

| Class | Meaning |
|---|---|
| `data-table` | Base class, on the section |
| `data-table-bar` | The bar above the table, with the title and the actions |
| `data-table-title` | The heading that names the table |
| `data-table-actions` | The buttons at the end of a bar |
| `data-table-hover` | Rows light up under the pointer. Rows with a `data-table-row-link` do it by themselves |
| `data-table-primary`, `data-table-secondary`, `data-table-accent`, `data-table-neutral`, `data-table-info`, `data-table-success`, `data-table-warning`, `data-table-error` | On a row or a cell: a soft wash of a color, for a late order or a total that is off. Say it in words too |

For the columns:

| Class | Meaning |
|---|---|
| `data-table-sort` | The button in a column title that sorts by it |
| `data-table-columns` | On a dropdown's menu: a list of the columns to show and hide. The script fills it |
| `data-table-resize` | On the section: the end of each title can be dragged |
| `data-table-grip` | The end of a title that can be dragged. The script makes it |
| `data-table-end` | On a title and its cells: a column of numbers, lined up at the end |
| `data-table-fit` | On a title and its cells: a column only as wide as what is in it, such as a menu |
| `data-table-pin-start` | On the section: the first column stays while the rest scrolls sideways, with the checkbox and the arrow before it |
| `data-table-pin-end` | On the section: the last column stays, for the actions of a row |
| `data-table-pin-foot` | On the section: the totals in the `<tfoot>` stay at the bottom |

For the rows:

| Class | Meaning |
|---|---|
| `data-table-select` | The cell of the checkbox that chooses a row, and of the one in the head that chooses all |
| `data-table-selection` | A second bar, which takes the place of the first while rows are chosen |
| `data-table-count` | How many are chosen, with the number in a `<span>` |
| `data-table-clear` | The button that chooses nothing again |
| `data-table-open` | The cell of the arrow that opens a row |
| `data-table-toggle` | The button with that arrow, on a quiet small [button](button.md): `btn btn-ghost btn-square btn-xs` |
| `data-table-details` | The row under a row, with what it holds |
| `data-table-row-link` | The link a click anywhere on the row follows |
| `data-table-group` | The row with the title of a group |
| `data-table-subtotal` | The row with the sums of a group |

Around the rows:

| Class | Meaning |
|---|---|
| `data-table-tools` | The search and the filters |
| `data-table-reset` | A button that clears the search and the filters |
| `data-table-foot` | What stands under the table: how many rows, and the pages |
| `data-table-range` | "1–10 of 48", with the two parts in `<span>`s |
| `data-table-size` | The `<select>` for the rows on a page |
| `data-table-none` | What shows when the search and the filters leave nothing |
| `data-table-empty` | What shows when there are no rows at all |
| `data-table-waiting` | The rows of skeletons while it loads. The script makes them |

## Sort

Put a `data-table-sort` button in each title people can sort by. A click sorts up, the next one down, and an arrow and
`aria-sort` on the title say which. `data-sort` on the title says what the column holds:

| `data-sort` | How it sorts |
|---|---|
| none | By word, in the order of the page's language, with 9 before 10 |
| `number` | By number. `$2,310.00` is 2310 |
| `date` | By date, from the `datetime` of a `<time>` |

Where the text isn't what counts, say what is: `<td data-value="3">High</td>`. Rows that are equal keep their order, and
rows with nothing in the column come last both ways.

Shift and a click, or Shift and Enter, sorts by one more column: first by status, say, and the same status by total.
Numbers in the titles say which comes first. A third click with Shift takes the column out again, and a click without
Shift sorts by that one only.

## Choose rows

```html
<div class="data-table-bar data-table-selection" role="group" aria-label="Selected orders" hidden>
  <p class="data-table-count"><span>0</span> selected</p>
  <button type="button" class="btn btn-ghost btn-sm data-table-clear">Clear</button>
  <div class="data-table-actions"><button type="button" class="btn btn-primary btn-sm">Mark paid</button></div>
</div>
```

Put a checkbox in a `data-table-select` cell of each row, and one in the head. The one in the head chooses every row on
show, and shows a dash while only some are chosen. With Shift held, a click chooses all rows since the last one. The
checkboxes are yours: give them a `name` and a `value`, put a `<form>` around the table, and they are sent with it.

```js
table.addEventListener("abgin:select", (event) => {
  console.log(event.detail.rows); // The <tr>s that are chosen.
});
```

`selectedRows(table)` from `@abgin/ui/data-table` gives the same rows at any time.

## Search, filters, and pages

```html
<div class="data-table-tools" hidden>
  <form class="search search-sm" role="search">
    <input class="search-input" type="search" placeholder="Search orders" aria-label="Search orders" />
  </form>
  <select class="select select-sm" data-column="status" aria-label="Status">
    <option value="">Any status</option>
    <option>Paid</option>
    <option>Late</option>
  </select>
</div>
```

The search looks at the whole row and finds "emile" in "Émile". For a filter, put the same `data-column` on the field and
on the title of its column. A `<select>` with an empty value leaves everything in; with checkboxes, a row stays when it
has one of the checked values.

```html
<div class="data-table-foot" hidden>
  <p class="data-table-range"><span></span> of <span></span></p>
  <label>Rows <select class="select select-sm data-table-size"><option>10</option><option>25</option></select></label>
  <nav class="pagination pagination-sm" aria-label="Pages of orders">
    <ul>
      <li><button type="button" data-page="previous" aria-label="Previous page">‹</button></li>
      <li><button type="button" data-page="next" aria-label="Next page">›</button></li>
    </ul>
  </nav>
</div>
```

The pages are Abgin's own [pagination](pagination.md); the script puts the numbers in. Leave the `<select>` out and say how
many rows a page has with `data-page-size` on the section. Tools and foot start with `hidden`, since they do nothing
without the script, which shows them.

## Nothing to show, and loading

```html
<div class="empty-state data-table-none" hidden>
  <h3 class="empty-state-title">No orders found</h3>
  <button type="button" class="btn btn-sm data-table-reset">Show all orders</button>
</div>
<div class="empty-state data-table-empty" hidden>
  <h3 class="empty-state-title">No orders yet</h3>
</div>
```

Both are [empty states](empty-state.md), and the right one shows by itself. While rows load, set `aria-busy="true"` on the
section: rows made of [skeletons](skeleton.md) stand in, as tall as the ones before, so nothing moves.

These parts are components of their own. Import the stylesheets of the ones you use: `components/search.css`,
`components/empty-state.css`, and `components/skeleton.css`.

## Rows that open, and rows that lead somewhere

```html
<tr>
  <td class="data-table-open">
    <button type="button" class="btn btn-ghost btn-square btn-xs data-table-toggle" aria-expanded="false" aria-controls="order-1042"
      aria-label="What is in order 1042"></button>
  </td>
  <th scope="row"><a class="data-table-row-link" href="/orders/1042">1042</a></th>
  <td>Mina Rahimi</td>
</tr>
<tr class="data-table-details" id="order-1042" hidden>
  <td colspan="3"><div>Two chairs and a lamp.</div></td>
</tr>
```

The details are the next row, and go with their row when it sorts or moves to another page. To fill them only when
someone looks, listen for `abgin:expand`; its `detail` has the `row`, the `details`, and whether it is `expanded`.

With a `data-table-row-link` in a row, a click anywhere on it follows the link. Buttons, checkboxes, and other links in the
row keep their own click, Ctrl or ⌘ opens a new tab, and marking words to copy them follows nothing.

## Rows in groups

```html
<tbody>
  <tr class="data-table-group"><th scope="rowgroup" colspan="3"><span>Paid</span></th></tr>
  <tr><th scope="row">1042</th><td>Mina Rahimi</td><td class="data-table-end">$8.00</td></tr>
  <tr class="data-table-subtotal"><th scope="row">1 order</th><td></td><td class="data-table-end">$8.00</td></tr>
</tbody>
```

Each group is a `<tbody>` with its title first and, if you like, its sums last. Your application prints the sums. The title
stays in view while its rows pass. Rows sort inside their group. A group without a row left hides its title, and the sums
hide while a search or a filter leaves out some of their rows, since they would no longer be true.

## Wide tables

Give the title of a column people can do without `data-from="sm"`, `"md"`, or `"lg"`. It shows once the table, not the
screen, is that wide: 640, 768, or 1024 px. For the rest, `data-table-pin-start` and `data-table-pin-end` keep the name and
the actions of a row in view.

A [dropdown](dropdown.md) in a cell opens over the table and is never cut off by the box that scrolls.

### Columns to show and hide

```html
<div class="dropdown">
  <button type="button" class="btn btn-ghost btn-sm" popovertarget="columns" aria-haspopup="menu">Columns</button>
  <div class="dropdown-menu data-table-columns" popover id="columns" role="menu" aria-label="Columns"></div>
</div>
```

The script fills the menu from the titles. The first column names the row, so it isn't in the list. `data-hidden` on a title
hides its column from the start.

### Columns to drag wider

With `data-table-resize` on the section, people drag the end of a title, or move to it with Tab and press the arrow keys. A
double click or Enter fits the column to what is in it, and Home makes it as narrow as it goes. `data-width="240"` on a
title starts it at 240 px. What doesn't fit ends in "…".

Abgin keeps none of this. `abgin:columns` on the data table says what people chose; print the same attributes next time:

```js
table.addEventListener("abgin:columns", (event) => {
  const { hidden, widths } = event.detail; // ["city"], { customer: 240 }
  localStorage.setItem("orders", JSON.stringify({ hidden, widths }));
});
```

The names are the `data-column` of the titles, or their place in the row, from 0, without one.

## Rows from a server

For more rows than you want to send at once, add `data-rows="server"` and `data-total`, the number of rows in all. Now the
table changes no rows. It asks for them, with one event for sorting, searching, filtering, and pages:

```js
const table = document.querySelector(".data-table");
let asking;

table.addEventListener("abgin:rows", async (event) => {
  const { sort, search, filters, page, size } = event.detail;
  asking?.abort(); // A newer question: the old answer is of no use.
  asking = new AbortController();
  const { signal } = asking;

  const query = new URLSearchParams({ page, size, search });
  // "-date", or "status,-date" for two columns.
  query.set("sort", sort.map((by) => (by.direction === "descending" ? "-" : "") + by.column).join(","));
  for (const [column, values] of Object.entries(filters)) for (const value of values) query.append(column, value);

  table.setAttribute("aria-busy", "true");
  try {
    const answer = await fetch(`/orders/rows?${query}`, { signal });
    if (!answer.ok) throw new Error(answer.statusText);
    table.querySelector("tbody").innerHTML = await answer.text();
    table.dataset.total = answer.headers.get("X-Total");
  } catch (error) {
    if (signal.aborted) return;
    showError(error); // Your own message, such as a toast.
  }
  table.removeAttribute("aria-busy");
});
```

The names in `sort` and `filters` are the `data-column` of the titles, so give one to each title people sort by. The server answers with the same `<tr>`s your
page prints, so one template does both. In Laravel:

```php
Route::get('/orders/rows', function (Request $request) {
    $sort = collect(explode(',', $request->input('sort') ?: '-date'))
        ->mapWithKeys(fn ($by) => [ltrim($by, '-') => str_starts_with($by, '-') ? 'desc' : 'asc']);
    abort_if($sort->keys()->diff(['number', 'customer', 'date', 'total'])->isNotEmpty(), 400);

    $orders = Order::query()
        ->when($request->input('search'), fn ($all, $words) => $all->where('customer', 'like', "%{$words}%"))
        ->when($request->input('status'), fn ($all, $status) => $all->where('status', $status))
        ->tap(fn ($all) => $sort->each(fn ($direction, $column) => $all->orderBy($column, $direction)))
        ->paginate(min($request->integer('size', 10), 100));

    return response()->view('orders.rows', ['orders' => $orders])->header('X-Total', $orders->total());
});
```

And in Django:

```python
def order_rows(request):
    sort = (request.GET.get("sort") or "-date").split(",")
    if {by.removeprefix("-") for by in sort} - {"number", "customer", "date", "total"}:
        return HttpResponseBadRequest()
    orders = Order.objects.order_by(*sort)
    if search := request.GET.get("search"):
        orders = orders.filter(customer__icontains=search)
    if status := request.GET.getlist("status"):
        orders = orders.filter(status__in=status)
    pages = Paginator(orders, min(int(request.GET.get("size", 10)), 100))
    response = render(request, "orders/rows.html", {"orders": pages.get_page(request.GET.get("page"))})
    response["X-Total"] = pages.count
    return response
```

Both check the columns against a list before they sort by them, and the templates escape what they print. Keep both.

A search is sent when the typing pauses. The event comes for rows in the page too: call `preventDefault()` on it to answer
one question yourself, such as a sort of your own, and leave the rest to the table.

## How it moves

| Moment | What you see |
|---|---|
| Sort | The arrow turns, and the rows are in their new places at once |
| Choose the first row | The bar of the chosen rows fades in where the title was, at the same height |
| Open a row | The arrow turns down, and the details fade in |
| Loading | The skeletons breathe together |

Rows don't slide: in a long table that is a lot of motion for something people do often. With reduced motion the arrows turn
at once and nothing breathes.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-data-table-color` | none | The wash of a row or a cell. The color classes set it |
| `--ab-data-table-top` | `0px` | Where the bar and the column titles stop as the page scrolls. Set it to the height of a bar of yours that stays at the top |
| `--ab-data-table-height` | `80dvh` | How tall the box may get when the table scrolls in it |

The size of the rows is the table's: `table-xs` to `table-xl`, on the `<table>`. `table-zebra` counts only the rows that
show.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-data-table-cell-depth`, `--ab-data-table-cell-fill` | Unset | The cell: its shadow and fill color |
| `--ab-data-table-face`, `--ab-data-table-radius` | Unset | The data table: its painted face and corners |

## Do and don't

| Do | Don't |
|---|---|
| Give the title of the table one main action, and the bar of chosen rows one of its own. | Put a filled button in every row. Use a menu, or quiet buttons. |
| Line up amounts at the end, with `data-table-end`, so the digits line up. | Show a state by its color alone. Write "Late" in the cell too. |
| Leave out the parts you don't need. A table of eight rows needs no pages. | Offer to sort by a column nobody sorts by. |

## Accessibility

- The section is the region, named by its title with `aria-labelledby`. The box that scrolls is a group of the same name,
  and a stop of the Tab key only while there is something to scroll.
- A screen reader says how a column is sorted, from `aria-sort`, and hears how many rows are chosen, are left, or show.
- Every checkbox and every arrow needs a name of its own: "Order 1042", "What is in order 1042".
- On a phone the script gives the table its roles back, which the browser drops when rows become blocks, so it still reads
  as a table.
- The page buttons at either end say "dimmed" instead of going away, so the keyboard keeps its place.
- A row is not a button. Its link is what the keyboard and a screen reader meet; the click on the rest is an extra.
- In forced colors, chosen rows get an outline, and the columns that stay a solid ground.

## Direction

Right to left, the first column is on the right and stays there, numbers line up on the left, and the arrows of closed rows
point left. Persian and Arabic forms of a letter find each other in a search, and so do their digits.

## Standard and glass

The table is a region: a surface on the page, with its bar, titles, and rows on it. In Glass it has the fill of a region and
no glass of its own, so rows stay readable. Under what stays while the rest scrolls lies a solid color, so nothing shows
through it.

## Disabled

A row people can't choose has a disabled checkbox; the head and Shift leave it out. The page buttons, the fields, and the
buttons in a row have their own disabled looks.

## Unsupported

Editing in a cell and rows you can drag. Lists of thousands of rows that draw only what is in view: use
pages, or a server.

## Limits

- Everything in the page is in the page: 500 rows sort and filter at once, but for thousands use `data-rows="server"`.
- Sorting by several columns needs a Shift key, so not on a phone. There, columns have no widths of their own either.
- A cell that spans several rows doesn't sort or page.
- Search finds the text of a row, not what a menu or a field in it would say.
