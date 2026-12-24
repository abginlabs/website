// Harbor Roasters, the dashboard starter: the figures, the sales chart, the best sellers and the orders of a small
// coffee roaster. The page is plain Abgin markup. This script fills it with sample data and makes the period switch,
// the search, the pages, the row menus and the "New order" dialog work. Abgin's own behaviors (the sidebar, the
// dropdowns and the dialog) mount themselves through @abgin/ui/auto. Replace the sample data with your own.

import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";
import { createToaster } from "@abgin/ui/toast";
import { drawIcons } from "./icons.ts";

type Period = "week" | "month" | "year";
type Status = "paid" | "shipped" | "waiting" | "refunded";

interface Order {
  id: number;
  customer: string;
  coffee: string;
  bags: number;
  status: Status;
}

interface Figures {
  /** One bar of the chart: its label, and the sales in dollars. */
  bars: readonly (readonly [string, number])[];
  orders: number;
  customers: number;
  /** The same figures for the period before, for the change. */
  before: { revenue: number; orders: number; customers: number };
}

const scope = createScope();
const doc = document;
const html = doc.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(id: string): T => doc.getElementById(id) as T;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const count = new Intl.NumberFormat("en-US");

// The sample data. A real app would fetch it.
const COFFEES: Readonly<Record<string, number>> = {
  "Harbor House Blend": 16,
  "Ethiopia Guji": 21,
  "Colombia Huila": 19,
  "Night Shift Espresso": 18,
  "Swiss Water Decaf": 17,
};
const BEST: readonly (readonly [string, number])[] = [
  ["Harbor House Blend", 38],
  ["Night Shift Espresso", 24],
  ["Ethiopia Guji", 17],
  ["Colombia Huila", 13],
  ["Swiss Water Decaf", 8],
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FIGURES: Readonly<Record<Period, Figures>> = {
  week: {
    bars: [1240, 980, 1310, 1460, 1720, 2380, 1890].map((value, i) => [DAYS[i]!, value]),
    orders: 412,
    customers: 38,
    before: { revenue: 9860, orders: 389, customers: 41 },
  },
  month: {
    bars: [9120, 10480, 11030, 9870, 12210].map((value, i) => [`Week ${i + 1}`, value]),
    orders: 1786,
    customers: 152,
    before: { revenue: 47900, orders: 1702, customers: 139 },
  },
  year: {
    bars: [38200, 36100, 41800, 43900, 45200, 47700, 46100, 44900, 48800, 50300, 47900, 52710].map((value, i) => [
      MONTHS[i]!,
      value,
    ]),
    orders: 21480,
    customers: 1630,
    before: { revenue: 489300, orders: 20120, customers: 1495 },
  },
};
const NOTE: Readonly<Record<Period, string>> = {
  week: "Each day of this week",
  month: "Each week of this month",
  year: "Each month of this year",
};
const SINCE: Readonly<Record<Period, string>> = { week: "last week", month: "last month", year: "last year" };

const STATUS: Readonly<Record<Status, readonly [label: string, color: string]>> = {
  paid: ["Paid", "badge-success"],
  shipped: ["Shipped", "badge-info"],
  waiting: ["Waiting", "badge-warning"],
  refunded: ["Refunded", "badge-neutral"],
};

let orders: Order[] = [
  ["Mina Rahimi", "Harbor House Blend", 3, "waiting"],
  ["Daniel Ortiz", "Ethiopia Guji", 1, "paid"],
  ["Lena Fischer", "Night Shift Espresso", 2, "waiting"],
  ["Omar Haddad", "Colombia Huila", 4, "shipped"],
  ["Priya Nair", "Harbor House Blend", 2, "paid"],
  ["Tom Becker", "Swiss Water Decaf", 1, "waiting"],
  ["Sofia Rossi", "Ethiopia Guji", 2, "shipped"],
  ["Kenji Sato", "Night Shift Espresso", 5, "paid"],
  ["Ava Johnson", "Harbor House Blend", 1, "refunded"],
  ["Noah Kim", "Colombia Huila", 3, "shipped"],
  ["Zara Ahmed", "Night Shift Espresso", 2, "paid"],
  ["Lucas Silva", "Harbor House Blend", 6, "shipped"],
].map(([customer, coffee, bags, status], i) => ({
  id: 1048 - i,
  customer: customer as string,
  coffee: coffee as string,
  bags: bags as number,
  status: status as Status,
}));

const PER_PAGE = 5;
let page = 1;
let period: Period = "week";

const totalOf = (order: Order): number => order.bags * (COFFEES[order.coffee] ?? 0);
const initials = (name: string): string =>
  name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = ""): HTMLElementTagNameMap[K] => {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

// Today's date under the greeting.
$("today").textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());

// The four figures and the chart follow the period.
function change(now: number, before: number): HTMLElement {
  const percent = Math.round(((now - before) / before) * 100);
  const up = percent >= 0;
  const badge = el("span", `badge badge-soft badge-sm ${up ? "badge-success" : "badge-error"}`);
  badge.textContent = `${up ? "Up" : "Down"} ${Math.abs(percent)}%`;
  const line = el("span");
  line.append(badge, ` from ${SINCE[period]}`);
  return line;
}

function renderFigures(): void {
  const figures = FIGURES[period];
  const revenue = figures.bars.reduce((sum, [, value]) => sum + value, 0);
  const average = revenue / figures.orders;
  const before = figures.before;
  const values: Record<string, readonly [shown: string, now: number, then: number]> = {
    revenue: [money.format(revenue), revenue, before.revenue],
    orders: [count.format(figures.orders), figures.orders, before.orders],
    average: [cents.format(average), average, before.revenue / before.orders],
    customers: [count.format(figures.customers), figures.customers, before.customers],
  };
  for (const [name, [shown, now, then]] of Object.entries(values)) {
    doc.querySelector(`[data-stat="${name}"]`)!.textContent = shown;
    doc.querySelector(`[data-change="${name}"]`)!.replaceChildren(change(now, then));
  }
  renderChart(figures.bars);
}

// One bar for each day, week or month. Every bar is a list item with its value written out, so the chart reads as a
// list too. The highest bar shows its value; the others show it on hover.
function renderChart(bars: Figures["bars"]): void {
  $("sales-note").textContent = NOTE[period];
  const highest = Math.max(...bars.map(([, value]) => value));
  const chart = $("chart");
  chart.style.setProperty("--dash-bars", String(bars.length));
  chart.toggleAttribute("data-many", bars.length > 8);
  chart.replaceChildren(
    ...bars.map(([label, value]) => {
      const item = el("li", "dash-bar");
      if (value === highest) item.classList.add("dash-bar-top");
      item.style.setProperty("--dash-value", (value / highest).toFixed(3));
      const fill = el("span", "dash-bar-fill");
      fill.setAttribute("aria-hidden", "true");
      item.append(
        fill,
        el("span", "dash-bar-label", label),
        el("span", "visually-hidden", ": "),
        el("span", "dash-bar-value", money.format(value)),
      );
      return item;
    }),
  );
}

// Best sellers, as a share of the bags sold.
$("best").replaceChildren(
  ...BEST.map(([name, share], i) => {
    const item = el("li");
    const id = `best-${i}`;
    const title = el("span", "dash-product-name", name);
    title.id = id;
    const bar = el("meter", "meter meter-sm");
    bar.max = 100;
    bar.value = share;
    bar.setAttribute("aria-labelledby", id);
    item.append(title, el("span", "dash-product-share", `${share}%`), bar);
    return item;
  }),
);

// The orders: search, pages, and a menu on each row.
const search = $("find").querySelector<HTMLInputElement>("input")!;
const matching = (): Order[] => {
  const words = search.value.trim().toLowerCase();
  if (!words) return orders;
  return orders.filter((order) => `#${order.id} ${order.customer} ${order.coffee}`.toLowerCase().includes(words));
};

function statusBadge(order: Order): HTMLElement {
  const [label, color] = STATUS[order.status];
  return el("span", `badge badge-soft ${color}`, label);
}

function row(order: Order): HTMLTableRowElement {
  const tr = el("tr");
  tr.dataset["order"] = String(order.id);
  const number = el("th", "", `#${order.id}`);
  number.scope = "row";
  const who = el("td");
  const person = el("span", "dash-person");
  const avatar = el("span", "avatar avatar-xs", initials(order.customer));
  avatar.setAttribute("aria-hidden", "true");
  person.append(avatar, order.customer);
  who.append(person);
  const coffee = el("td", "", `${order.coffee}, ${order.bags} ${order.bags === 1 ? "bag" : "bags"}`);
  const total = el("td", "dash-number", cents.format(totalOf(order)));
  const status = el("td");
  status.append(statusBadge(order));
  const actions = el("td", "dash-actions");
  actions.append(menu(order));
  tr.append(number, who, coffee, total, status, actions);
  return tr;
}

function menu(order: Order): HTMLElement {
  const id = `order-menu-${order.id}`;
  const dropdown = el("div", "dropdown");
  const button = el("button", "btn btn-ghost btn-square btn-sm");
  button.type = "button";
  button.setAttribute("popovertarget", id);
  button.setAttribute("aria-haspopup", "menu");
  button.setAttribute("aria-label", `Actions for order ${order.id}`);
  const icon = el("span", "icon");
  icon.dataset["icon"] = "more";
  button.append(icon);
  const panel = el("div", "dropdown-menu");
  panel.id = id;
  panel.popover = "auto";
  panel.setAttribute("role", "menu");
  panel.setAttribute("aria-label", `Order ${order.id}`);
  panel.dataset["placement"] = "block-end end";
  const list = el("ul", "menu");
  list.setAttribute("role", "none");
  for (const [action, label] of [
    ["ship", "Mark as shipped"],
    ["refund", "Refund"],
  ] as const) {
    const item = el("li");
    item.setAttribute("role", "none");
    const choice = el("button", "menu-item", label);
    choice.type = "button";
    choice.setAttribute("role", "menuitem");
    choice.dataset["action"] = action;
    item.append(choice);
    list.append(item);
  }
  panel.append(list);
  dropdown.append(button, panel);
  drawIcons(dropdown);
  updateMenu(dropdown, order);
  return dropdown;
}

// Only what makes sense now can be chosen.
function updateMenu(dropdown: HTMLElement, order: Order): void {
  for (const choice of dropdown.querySelectorAll<HTMLButtonElement>("[data-action]")) {
    const action = choice.dataset["action"];
    const allowed =
      action === "ship" ? order.status === "paid" || order.status === "waiting" : order.status !== "refunded";
    choice.setAttribute("aria-disabled", String(!allowed));
  }
}

function renderPages(total: number): void {
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const list = $("pages").querySelector("ul")!;
  const link = (label: string, target: number, name?: string): HTMLLIElement => {
    const item = el("li");
    const a = el("a", "", label);
    if (target < 1 || target > pages) {
      a.setAttribute("role", "link");
      a.setAttribute("aria-disabled", "true");
    } else {
      a.href = "#orders";
      a.dataset["page"] = String(target);
      if (target === page && name) a.setAttribute("aria-current", "page");
    }
    if (name) a.setAttribute("aria-label", name);
    item.append(a);
    return item;
  };
  list.replaceChildren(
    link("Previous", page - 1),
    ...Array.from({ length: pages }, (_, i) => link(String(i + 1), i + 1, `Page ${i + 1}`)),
    link("Next", page + 1),
  );
  $("pages").hidden = total <= PER_PAGE;
}

function renderOrders(): void {
  const shown = matching();
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  page = Math.min(page, pages);
  $("rows").replaceChildren(...shown.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(row));
  $("empty").hidden = shown.length > 0;
  renderPages(shown.length);
  const waiting = orders.filter((order) => order.status === "waiting").length;
  $("waiting").textContent = `${waiting} waiting`;
  $("waiting").hidden = waiting === 0;
}

// A change of status updates its row in place, so the focus stays where it was.
function setStatus(order: Order, status: Status): void {
  order.status = status;
  const tr = $("rows").querySelector<HTMLTableRowElement>(`[data-order="${order.id}"]`);
  if (tr) {
    tr.cells[4]!.replaceChildren(statusBadge(order));
    updateMenu(tr.querySelector(".dropdown")!, order);
  }
  const waiting = orders.filter((one) => one.status === "waiting").length;
  $("waiting").textContent = `${waiting} waiting`;
  $("waiting").hidden = waiting === 0;
}

const toaster = createToaster(scope, { placement: "block-end end", max: 3 });

scope.listen($("rows"), "click", (event) => {
  const choice = (event.target as Element).closest<HTMLElement>("[data-action]");
  if (!choice || choice.getAttribute("aria-disabled") === "true") return;
  const id = Number(choice.closest<HTMLElement>("tr")?.dataset["order"]);
  const order = orders.find((one) => one.id === id);
  if (!order) return;
  choice.closest<HTMLElement>("[popover]")?.hidePopover();
  const before = order.status;
  const next: Status = choice.dataset["action"] === "ship" ? "shipped" : "refunded";
  setStatus(order, next);
  toaster.show({
    message: next === "shipped" ? `Order ${order.id} is on its way.` : `Order ${order.id} was refunded.`,
    action: { label: "Undo", onClick: () => setStatus(order, before) },
  });
});

scope.listen($("pages"), "click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-page]");
  if (!link) return;
  event.preventDefault();
  page = Number(link.dataset["page"]);
  renderOrders();
  $("pages").querySelector<HTMLElement>(`[data-page="${page}"][aria-current]`)?.focus();
});

scope.listen(search, "input", () => {
  page = 1;
  renderOrders();
});
scope.listen($("find"), "submit", (event) => event.preventDefault());

// New orders come from the dialog. They start as waiting and go to the top of the list.
const form = $<HTMLFormElement>("order-form");
const coffee = form.elements.namedItem("coffee") as HTMLSelectElement;
coffee.replaceChildren(...Object.keys(COFFEES).map((name) => new Option(name, name)));
scope.listen(form, "submit", (event) => {
  if (((event as SubmitEvent).submitter as HTMLButtonElement | null)?.value !== "add") return;
  const data = new FormData(form);
  const order: Order = {
    id: Math.max(...orders.map((one) => one.id)) + 1,
    customer: String(data.get("customer")).trim(),
    coffee: String(data.get("coffee")),
    bags: Number(data.get("bags")),
    status: "waiting",
  };
  orders = [order, ...orders];
  search.value = "";
  page = 1;
  renderOrders();
  form.reset();
  toaster.show({
    message: `Order ${order.id} for ${order.customer} was added.`,
    color: "success",
    action: {
      label: "Undo",
      onClick: () => {
        orders = orders.filter((one) => one !== order);
        renderOrders();
      },
    },
  });
});

// The sidebar marks the part of the page you went to.
const links = [...doc.querySelectorAll<HTMLAnchorElement>(".sidebar-item")];
scope.listen($("app-sidebar"), "click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>(".sidebar-item");
  if (!link) return;
  for (const other of links) other.removeAttribute("aria-current");
  link.setAttribute("aria-current", "page");
  const sidebar = $("app-sidebar");
  if (sidebar.matches(":popover-open")) sidebar.hidePopover();
});

// The collapse button's name says what pressing it does.
const sidebar = $("app-sidebar");
const toggle = sidebar.querySelector<HTMLElement>(".sidebar-toggle")!;
const nameToggle = (): void => {
  const collapsed = sidebar.classList.contains("sidebar-collapsed");
  toggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
};
scope.listen(sidebar, "abgin:sidebar", nameToggle);

// The look and the theme. Dark mode starts from the system setting.
scope.listen(doc.querySelector(".dash-look")!, "change", (event) => {
  html.dataset["style"] = (event.target as HTMLInputElement).value;
});
const dark = $("dark");
const system = matchMedia("(prefers-color-scheme: dark)");
const showTheme = (): void => {
  const on = html.dataset["theme"] === "dark" || (html.dataset["theme"] === "auto" && system.matches);
  dark.setAttribute("aria-pressed", String(on));
};
scope.listen(dark, "click", () => {
  html.dataset["theme"] = dark.getAttribute("aria-pressed") === "true" ? "light" : "dark";
  showTheme();
});
scope.listen(system, "change", showTheme);

scope.listen($("period"), "change", (event) => {
  period = (event.target as HTMLInputElement).value as Period;
  renderFigures();
});

drawIcons();
renderFigures();
renderOrders();
nameToggle();
showTheme();
void autoInit(scope).ready.then(() => {
  html.dataset["ready"] = "";
});

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) scope.dispose();
  },
  { signal: scope.signal },
);
