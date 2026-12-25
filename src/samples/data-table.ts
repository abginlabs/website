import { classesOf, colors, each, label } from "../lib/docs/parts";
import type { ComponentGuide } from "../lib/docs/sample";

interface Order {
  number: number;
  customer: string;
  day: string;
  status: "Paid" | "Late" | "Open";
  total: string;
}

const orders: readonly Order[] = [
  { number: 1042, customer: "Mina Rahimi", day: "2026-12-18", status: "Paid", total: "$24.00" },
  { number: 1043, customer: "Omid Sadeghi", day: "2026-12-17", status: "Late", total: "$80.50" },
  { number: 1044, customer: "Leila Ahmadi", day: "2026-12-19", status: "Paid", total: "$12.00" },
  { number: 1045, customer: "Navid Karimi", day: "2026-12-14", status: "Open", total: "$46.90" },
  { number: 1046, customer: "Sara Azadi", day: "2026-12-12", status: "Paid", total: "$31.20" },
  { number: 1047, customer: "Kaveh Tehrani", day: "2026-12-11", status: "Open", total: "$9.80" },
  { number: 1048, customer: "Roya Farahani", day: "2026-12-09", status: "Late", total: "$64.00" },
];
const some = orders.slice(0, 3);

const dayName = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en", { month: "short", day: "numeric" });

const when = ({ day }: Order) => `<time datetime="${day}">${dayName(day)}</time>`;

const lines = (indent: number, ...parts: string[]) =>
  parts
    .filter(Boolean)
    .join("\n")
    .split("\n")
    .map((line) => (line ? " ".repeat(indent) + line : line))
    .join("\n");

/** One row, with its number as its title. */
const row = ({ number }: Order, ...cells: string[]) => `<tr>
${lines(2, `<th scope="row">${number}</th>`, ...cells)}
</tr>`;

const cell = (text: string) => `<td>${text}</td>`;
const sum = (text: string) => `<td class="data-table-end">${text}</td>`;
const title = (text: string) => `<th scope="col">${text}</th>`;
const sums = title("Total").replace("<th", '<th class="data-table-end"');

const table = (name: string, head: string[], ...groups: string[]) =>
  `<div class="table-scroll" role="group" aria-label="${name}" tabindex="0">
  <table class="table">
    <thead>
      <tr>
${lines(8, ...head)}
      </tr>
    </thead>
${lines(4, ...groups.map((body) => (body ? `<tbody>\n${lines(2, body)}\n</tbody>` : "<tbody></tbody>")))}
  </table>
</div>`;

const section = (name: string, content: string, names = "", extra = "") =>
  `<section class="data-table${names && ` ${names}`}" aria-label="${name}"${extra}>
${lines(2, content)}
</section>`;

const simple = (list: readonly Order[]) =>
  list.map((order) => row(order, cell(order.customer), sum(order.total))).join("\n");
const heads = [title("Order"), title("Customer"), sums];

const foot = `<div class="[[data-table-foot]]" hidden>
  <p class="[[data-table-range]]"><span></span> of <span></span></p>
  <label>Rows <select class="select select-sm [[data-table-size]]"><option>3</option><option>5</option></select></label>
  <nav class="pagination pagination-sm" aria-label="Pages of orders">
    <ul>
      <li><button type="button" [[data-page="previous"]] aria-label="Previous page">{{arrow-left}}</button></li>
      <li><button type="button" [[data-page="next"]] aria-label="Next page">{{arrow-right}}</button></li>
    </ul>
  </nav>
</div>`;
const paged = (body: string) =>
  section("Orders in pages", `${table("Orders in pages", heads, body)}\n${foot}`);

const wide = ["Date", "Status", "City", "Sent with", "Paid with", "Weight", "Phone", "Comes on"];

export const guide: ComponentGuide = {
  lead: "A table for rows people work with: they sort it, search it and choose from it. It works on the rows in your HTML.",
  tile: {
    also: "sort filter grid rows",
    size: "tiny",
  },
  sheets: ["data-table", "search", "empty-state", "skeleton"],
  samples: [
    {
      title: "Basic",
      wide: true,
      code: `<section class="[[data-table]]" aria-labelledby="orders">
  <header class="[[data-table-bar]]">
    <h3 class="[[data-table-title]]" id="orders">Orders</h3>
    <div class="[[data-table-actions]]"><button class="btn btn-primary btn-sm">New order</button></div>
  </header>
${lines(
  2,
  table(
    "Orders",
    [
      title("Order"),
      title("Customer"),
      title("Total").replace("<th", '<th class="[[data-table-end]]"'),
    ],
    simple(some),
  ),
)}
</section>`,
    },
    {
      title: "Colors",
      note: "On a row or a cell, for something people should see. Say it in words too.",
      wide: true,
      code: `<section class="data-table" aria-label="Colors">
  <table class="table">
    <tbody>
${each(
  colors,
  (color) =>
    `      <tr class="[[data-table-${color}]]"><th scope="row">${label(color)}</th><td>A soft wash</td></tr>`,
)}
    </tbody>
  </table>
</section>`,
    },
    {
      title: "Sort",
      note: "A press sorts up, the next one down. Shift and a press adds a second column.",
      wide: true,
      code: section(
        "Orders to sort",
        table(
          "Orders to sort",
          [
            `<th scope="col" [[data-sort="number"]]><button class="[[data-table-sort]]">Order</button></th>`,
            `<th scope="col"><button class="[[data-table-sort]]">Customer</button></th>`,
            `<th scope="col" [[data-sort="date"]]><button class="[[data-table-sort]]">Date</button></th>`,
            `<th scope="col" class="data-table-end" [[data-sort="number"]]><button class="[[data-table-sort]]">Total</button></th>`,
          ],
          some
            .map((order) => row(order, cell(order.customer), cell(when(order)), sum(order.total)))
            .join("\n"),
        ),
      ),
    },
    {
      title: "Choose rows",
      note: "The second bar takes the place of the first while rows are chosen.",
      wide: true,
      code: `<section class="data-table" aria-labelledby="invoices">
  <header class="data-table-bar">
    <h3 class="data-table-title" id="invoices">Invoices</h3>
  </header>
  <div class="data-table-bar [[data-table-selection]]" role="group" aria-label="Chosen invoices" hidden>
    <p class="[[data-table-count]]"><span>0</span> chosen</p>
    <button class="btn btn-ghost btn-sm [[data-table-clear]]">Clear</button>
    <div class="data-table-actions"><button class="btn btn-primary btn-sm">Mark paid</button></div>
  </div>
${lines(
  2,
  table(
    "Invoices",
    [
      `<td class="[[data-table-select]]"><input class="checkbox" type="checkbox" aria-label="All invoices" /></td>`,
      title("Invoice"),
      title("Customer"),
      sums,
    ],
    some
      .map(
        (order) => `<tr>
  <td class="[[data-table-select]]"><input class="checkbox" type="checkbox" aria-label="Invoice ${order.number}" /></td>
  <th scope="row">${order.number}</th>
  ${cell(order.customer)}
  ${sum(order.total)}
</tr>`,
      )
      .join("\n"),
  ),
)}
</section>`,
    },
    {
      title: "Search and filters",
      note: "A field filters the column with the same data-column.",
      wide: true,
      code: section(
        "Orders to search",
        `<div class="[[data-table-tools]]" hidden>
  <form class="search search-sm" role="search">
    <input class="search-input" type="search" placeholder="Search orders" aria-label="Search orders" />
  </form>
  <select class="select select-sm" [[data-column="status"]] aria-label="Status">
    <option value="">Any status</option>
    <option>Paid</option>
    <option>Late</option>
  </select>
</div>
${table(
  "Orders to search",
  [title("Order"), title("Customer"), `<th scope="col" [[data-column="status"]]>Status</th>`, sums],
  some
    .map((order) => row(order, cell(order.customer), cell(order.status), sum(order.total)))
    .join("\n"),
)}
<div class="empty-state [[data-table-none]]" hidden>
  <h3 class="empty-state-title">No orders found</h3>
  <button class="btn btn-sm [[data-table-reset]]">Show all orders</button>
</div>`,
      ),
    },
    {
      title: "Pages",
      wide: true,
      code: paged(`${simple(some)}\n<!-- More rows -->`),
      live: paged(simple(orders)),
    },
    {
      title: "Rows that open",
      wide: true,
      code: section(
        "Orders and what is in them",
        table(
          "Orders and what is in them",
          [`<td class="[[data-table-open]]"></td>`, ...heads],
          [[some[0], "Two chairs and a lamp."] as const, [some[1], "A table of walnut."] as const]
            .map(
              ([order, what]) => `<tr>
  <td class="[[data-table-open]]">
    <button class="btn btn-ghost btn-square btn-xs [[data-table-toggle]]" aria-expanded="false" aria-controls="order-${order.number}" aria-label="What is in order ${order.number}"></button>
  </td>
  <th scope="row">${order.number}</th>
  ${cell(order.customer)}
  ${sum(order.total)}
</tr>
<tr class="[[data-table-details]]" id="order-${order.number}" hidden>
  <td colspan="4"><div>${what}</div></td>
</tr>`,
            )
            .join("\n"),
        ),
      ),
    },
    {
      title: "Groups with a subtotal",
      note: "Each group is a tbody of its own. Your app writes the sums.",
      wide: true,
      code: section(
        "Orders in groups",
        table(
          "Orders in groups",
          heads,
          `<tr class="[[data-table-group]]"><th scope="rowgroup" colspan="3"><span>Paid</span></th></tr>
${simple([orders[0], orders[2]])}
<tr class="[[data-table-subtotal]]"><th scope="row">2 orders</th><td></td><td class="data-table-end">$36.00</td></tr>`,
          `<tr class="[[data-table-group]]"><th scope="rowgroup" colspan="3"><span>Late</span></th></tr>
${simple([orders[1]])}
<tr class="[[data-table-subtotal]]"><th scope="row">1 order</th><td></td><td class="data-table-end">$80.50</td></tr>`,
        ),
      ),
    },
    {
      title: "Pinned columns",
      note: "The first and the last column stay while the rest scrolls sideways.",
      wide: true,
      code: section(
        "Orders in many columns",
        table(
          "Orders in many columns",
          [title("Customer"), ...wide.map(title), sums],
          some
            .map(
              (order, index) => `<tr>
  <th scope="row">${order.customer}</th>
  ${cell(when(order))}${cell(order.status)}${cell(["Shiraz", "Tabriz", "Rasht"][index])}${cell("Post")}${cell("Card")}${cell(`${index + 2} kg`)}${cell(`0912 555 010${index}`)}${cell("Sunday")}
  ${sum(order.total)}
</tr>`,
            )
            .join("\n"),
        ),
        "[[data-table-pin-start data-table-pin-end]]",
      ),
    },
    {
      title: "Show and hide columns",
      note: "The script fills the menu from the titles.",
      wide: true,
      code: `<section class="data-table" aria-labelledby="customers">
  <header class="data-table-bar">
    <h3 class="data-table-title" id="customers">Customers</h3>
    <div class="data-table-actions">
      <div class="dropdown">
        <button class="btn btn-sm" popovertarget="columns" aria-haspopup="menu">Columns</button>
        <div class="dropdown-menu [[data-table-columns]]" popover id="columns" role="menu" aria-label="Columns"></div>
      </div>
    </div>
  </header>
${lines(
  2,
  table(
    "Customers",
    [
      title("Customer"),
      title("City"),
      `<th scope="col" [[data-hidden]]>Since</th>`,
      title("Orders"),
    ],
    [
      ["Mina Rahimi", "Shiraz", "2024", "12"],
      ["Omid Sadeghi", "Tabriz", "2025", "3"],
      ["Leila Ahmadi", "Rasht", "2023", "28"],
    ]
      .map(
        ([name, ...cells]) =>
          `<tr><th scope="row">${name}</th>${cells.map((text) => cell(text)).join("")}</tr>`,
      )
      .join("\n"),
  ),
)}
</section>`,
    },
    {
      title: "Drag a column wider",
      note: "At the end of each title. A double click fits it to what is in it.",
      wide: true,
      code: section(
        "Orders with wide columns",
        table(
          "Orders with wide columns",
          [title("Order"), `<th scope="col" [[data-width="240"]]>Customer</th>`, sums],
          simple(some),
        ),
        "[[data-table-resize]]",
      ),
    },
    {
      title: "Loading and empty",
      note: "Set aria-busy while rows come. With no rows at all, the empty state shows by itself.",
      wide: true,
      code: `${section("Orders on their way", table("Orders on their way", heads, simple(some)), "", ' [[aria-busy="true"]]')}

${section(
  "No orders",
  `${table("No orders", heads, "")}
<div class="empty-state [[data-table-empty]]" hidden>
  <h3 class="empty-state-title">No orders yet</h3>
</div>`,
)}`,
    },
  ],
  classes: [
    ["The bar", "data-table-bar data-table-title data-table-actions"],
    ["Search and filters", "data-table-tools data-table-reset data-table-none"],
    [
      "Columns",
      "data-table-sort data-table-end data-table-fit data-table-columns data-table-resize data-table-pin-start data-table-pin-end data-table-pin-foot",
    ],
    [
      "Rows",
      "data-table-hover data-table-row-link data-table-open data-table-toggle data-table-details data-table-group data-table-subtotal",
    ],
    ["Choosing", "data-table-select data-table-selection data-table-count data-table-clear"],
    ["Pages", "data-table-foot data-table-range data-table-size"],
    ["Color", classesOf("data-table", colors)],
    ["Nothing to show", "data-table-empty"],
    ["Made by the script", "data-table-grip data-table-waiting"],
  ],
  rows: [
    {
      title: "Rows that lead somewhere",
      text: "A press anywhere on the row follows its link. Buttons and checkboxes in it keep their own press.",
      code: `<th scope="row"><a class="data-table-row-link" href="/orders/1042">1042</a></th>`,
    },
    {
      title: "On a phone",
      text: 'Each row becomes a small block, with the titles of the columns as labels. To leave a column out until the table is wide enough, give its title data-from="sm", "md" or "lg".',
    },
    {
      title: "Rows from a server",
      text: "For thousands of rows. The table then changes nothing itself: it asks for the rows with one event.",
      code: `// <section class="data-table" data-rows="server" data-total="4210">
table.addEventListener("abgin:rows", async ({ detail }) => {
  const { sort, search, filters, page, size } = detail;
  table.setAttribute("aria-busy", "true");
  table.querySelector("tbody").innerHTML = await rowsFor({ sort, search, filters, page, size });
  table.removeAttribute("aria-busy");
});`,
    },
    {
      title: "Which rows are chosen",
      code: `import { selectedRows } from "@abgin/ui/data-table";

table.addEventListener("abgin:select", () => {
  console.log(selectedRows(table));
});`,
    },
    {
      title: "Customize",
      settings: [
        ["--ab-data-table-color", "The wash of a row or a cell"],
        [
          "--ab-data-table-top",
          "Where the titles stop as the page scrolls, for a bar of yours at the top",
        ],
        ["--ab-data-table-height", "How tall the box may get before it scrolls"],
      ],
    },
    {
      title: "Accessibility",
      points: [
        "Name the section, with its title or with aria-label.",
        "Every checkbox and every arrow needs a name of its own, such as “Order 1042”.",
        "People hear how a column is sorted, how many rows are chosen and how many are left.",
      ],
    },
    {
      title: "Right-to-left",
      text: "The first column stands on the right and stays there. A search finds Persian and Arabic forms of the same letter and digit.",
    },
  ],
};
