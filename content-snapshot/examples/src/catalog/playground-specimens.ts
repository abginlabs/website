// What the playground shows for each component: the markup, the states you can switch on, and what to try. Every element
// that carries the component's base class takes the color, size, variant, and shape you pick. An icon is a
// <span data-icon="name">; the playground draws the SVG there, in the preview and in the code alike.

export interface Specimen {
  /** The markup, as people would write it. */
  readonly html: string;
  /** Each state changes the markup: it sets the attributes a real page would set. */
  readonly states?: Readonly<Record<string, (root: ParentNode) => void>>;
  /** CSS of your own that the markup needs. It is part of the code. */
  readonly css?: string;
  /** What to try, shown above the preview. */
  readonly hint?: string;
  /**
   * How it sits in the preview. `center` (the default): in the middle. `fill`: as wide as a column of text. `page`: it
   * lays out the whole frame, as bars and screens do.
   */
  readonly layout?: "center" | "fill" | "page";
  /** Start on a screen as wide as a phone. */
  readonly phone?: boolean;
  /** Show the themes one under the other, each as wide as the card: for a page that needs a wide screen. */
  readonly stack?: boolean;
  /** The layout and extra classes offered as options. By default, all that the component has. */
  readonly options?: readonly string[];
  /** The height of the frame in pixels: the least height, or the height of a `page`. */
  readonly height?: number;
  /** Other kinds of the same component, each shown on a card of its own in the gallery. */
  readonly kinds?: Readonly<Record<string, Kind>>;
}

/** Another kind of a component: its own name, what it is, and its own markup. */
export interface Kind extends Omit<Specimen, "kinds"> {
  readonly title: string;
  readonly about: string;
}

type Change = (root: ParentNode) => void;

/** Sets an attribute on everything the selector finds. */
const set =
  (selector: string, name: string, value = ""): Change =>
  (root) => {
    for (const element of root.querySelectorAll(selector)) element.setAttribute(name, value);
  };
/** Removes an attribute from everything the selector finds. */
const unset =
  (selector: string, name: string): Change =>
  (root) => {
    for (const element of root.querySelectorAll(selector)) element.removeAttribute(name);
  };
const both =
  (...changes: Change[]): Change =>
  (root) => {
    for (const change of changes) change(root);
  };

const FEEDBACK = '[aria-label="Feedback"] .btn';
const disabled = (selector: string): Change => set(selector, "disabled");
const invalid = (selector: string): Change => set(selector, "aria-invalid", "true");

const SCROLL = `<ul class="list" aria-label="Recently played">
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Morning walk</span><span class="list-subtitle">24 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Deep focus</span><span class="list-subtitle">51 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Road trip</span><span class="list-subtitle">38 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Rainy Sunday</span><span class="list-subtitle">17 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Dinner party</span><span class="list-subtitle">42 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Workout</span><span class="list-subtitle">29 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Late night</span><span class="list-subtitle">33 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Cooking</span><span class="list-subtitle">20 songs</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
</ul>`;

/** The rows of the data table: an order, what is in it, and a menu. */
const ORDERS = (
  [
    [1042, "Mina Rahimi", "2026-12-18", "Dec 18", "success", "Paid", "$24.00"],
    [1043, "Contoso", "2026-12-17", "Dec 17", "warning", "Waiting", "$80.50"],
    [1044, "Fabrikam", "2026-12-19", "Dec 19", "success", "Paid", "$2,310.00"],
    [1045, "Omid Karimi", "2026-12-12", "Dec 12", "error", "Late", "$149.00"],
    [1046, "Northwind", "2026-12-20", "Dec 20", "success", "Paid", "$61.25"],
    [1047, "Sara Lind", "2026-12-09", "Dec 9", "error", "Late", "$320.00"],
    [1048, "Tailspin", "2026-12-15", "Dec 15", "warning", "Waiting", "$18.75"],
  ] as const
)
  .map(
    ([number, name, date, day, color, status, total]) => `
        <tr>
          <td class="data-table-select"><input class="checkbox" type="checkbox" name="order" value="${number}" aria-label="Order ${number}" /></td>
          <td class="data-table-open"><button type="button" class="btn btn-ghost btn-square btn-xs data-table-toggle" aria-expanded="false" aria-controls="order-${number}" aria-label="What is in order ${number}"></button></td>
          <th scope="row">${number}</th>
          <td>${name}</td>
          <td><time datetime="${date}">${day}</time></td>
          <td data-value="${status}"><span class="badge badge-soft badge-${color}">${status}</span></td>
          <td class="data-table-end">${total}</td>
          <td class="data-table-fit">
            <div class="dropdown">
              <button type="button" class="btn btn-ghost btn-sm btn-square" popovertarget="order-${number}-menu" aria-haspopup="menu" aria-label="Actions for order ${number}"><span class="icon" data-icon="more"></span></button>
              <div class="dropdown-menu" popover id="order-${number}-menu" role="menu" aria-label="Order ${number}">
                <ul class="menu" role="none">
                  <li role="none"><button type="button" class="menu-item" role="menuitem">Edit</button></li>
                  <li role="none"><button type="button" class="menu-item" role="menuitem">Send a reminder</button></li>
                </ul>
              </div>
            </div>
          </td>
        </tr>
        <tr class="data-table-details" id="order-${number}" hidden>
          <td colspan="8"><div>Two chairs and a lamp. Sent to the door, with a call before.</div></td>
        </tr>`,
  )
  .join("");

/** A small picture, a sunset over hills, drawn in SVG so the gallery needs no file. */
const CUTOUT_PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cdefs%3E%3ClinearGradient id='s' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23f6b26b'/%3E%3Cstop offset='.6' stop-color='%23f9d9a8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='120' height='120' fill='url(%23s)'/%3E%3Ccircle cx='78' cy='46' r='16' fill='%23fff4d6'/%3E%3Cpath d='M0 82 34 56l26 20 22-14 38 26v32H0Z' fill='%23557a8c'/%3E%3Cpath d='M0 96l30-14 30 10 28-12 32 14v26H0Z' fill='%232f4f5f'/%3E%3C/svg%3E";

export const SPECIMENS: Readonly<Record<string, Specimen>> = {
  accordion: {
    layout: "fill",
    html: `<div class="accordion">
  <details class="accordion-item" name="faq" open>
    <summary>What is included?</summary>
    <p>Everything in the list, and the support.</p>
  </details>
  <details class="accordion-item" name="faq">
    <summary>Can I cancel?</summary>
    <p>At any time, from your account.</p>
  </details>
</div>`,
  },
  alert: {
    layout: "fill",
    html: `<div class="alert alert-success" role="status">
  <span class="icon" data-icon="check"></span>
  <span>Your changes are saved.</span>
  <button type="button" class="btn btn-sm">Undo</button>
</div>`,
  },
  appbar: {
    phone: true,
    layout: "page",
    hint: "Scroll the list. The large title moves into the bar.",
    html: `<header class="appbar">
  <div class="appbar-leading">
    <a class="btn btn-soft btn-circle" href="#" aria-label="Back to Library"><span class="icon" data-icon="back"></span></a>
  </div>
  <h1 class="appbar-title">Playlists</h1>
  <div class="appbar-trailing">
    <div class="appbar-group">
      <button class="btn btn-ghost btn-circle" type="button" aria-label="Share"><span class="icon" data-icon="share"></span></button>
      <button class="btn btn-ghost btn-circle" type="button" aria-label="More"><span class="icon" data-icon="more"></span></button>
    </div>
  </div>
</header>
<h2 class="appbar-large-title" aria-hidden="true">Playlists</h2>
${SCROLL}`,
  },
  avatar: {
    html: `<span class="avatar" role="img" aria-label="Mina Rahimi">MR</span>

<div class="avatar-group" role="group" aria-label="Reviewers">
  <span class="avatar" role="img" aria-label="Arash Karimi">AK</span>
  <span class="avatar" role="img" aria-label="Sara Ahmadi">SA</span>
  <span class="avatar" role="img" aria-label="Two more reviewers">+2</span>
</div>`,
  },
  badge: {
    html: `<span class="badge badge-success">Paid</span>`,
  },
  breadcrumbs: {
    html: `<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="#">Home</a></li>
    <li><a href="#">Documentation</a></li>
    <li><a href="#" aria-current="page">Breadcrumbs</a></li>
  </ol>
</nav>`,
    kinds: {
      icons: {
        title: "With icons",
        about: "An icon before the words of each step.",
        html: `<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="#"><span class="icon" data-icon="home" aria-hidden="true"></span><span>Home</span></a></li>
    <li><a href="#"><span class="icon" data-icon="folder" aria-hidden="true"></span><span>Documents</span></a></li>
    <li><span aria-current="page"><span class="icon" data-icon="receipt" aria-hidden="true"></span><span>Report</span></span></li>
  </ol>
</nav>`,
      },
      home: {
        title: "Home as an icon",
        about: "The first step is an icon alone, named Home for screen readers by its aria-label.",
        html: `<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    <li><a href="#" aria-label="Home"><span class="icon" data-icon="home" aria-hidden="true"></span></a></li>
    <li><a href="#">Documents</a></li>
    <li><span aria-current="page">Report</span></li>
  </ol>
</nav>`,
      },
      slash: {
        title: "Another separator",
        about:
          "A slash between the steps, with breadcrumbs-slash; breadcrumbs-dot draws a dot, and any picture can be set in --ab-breadcrumbs-separator.",
        html: `<nav class="breadcrumbs breadcrumbs-slash" aria-label="Breadcrumb">
  <ol>
    <li><a href="#">Home</a></li>
    <li><a href="#">Documents</a></li>
    <li><span aria-current="page">Report</span></li>
  </ol>
</nav>`,
      },
      end: {
        title: "On the end side",
        about: "Lined up on the end side, the right in a left-to-right page, the left in a right-to-left one.",
        html: `<nav class="breadcrumbs breadcrumbs-end" aria-label="Breadcrumb">
  <ol>
    <li><a href="#"><span class="icon" data-icon="home" aria-hidden="true"></span><span>Home</span></a></li>
    <li><a href="#"><span class="icon" data-icon="folder" aria-hidden="true"></span><span>Documents</span></a></li>
    <li><span aria-current="page"><span class="icon" data-icon="receipt" aria-hidden="true"></span><span>Report</span></span></li>
  </ol>
</nav>`,
      },
    },
  },
  button: {
    // One button, so every state and option shows on it; its end bead holds the arrow.
    html: `<button type="button" class="btn btn-primary"><span>Continue</span><span class="btn-bead" aria-hidden="true"><span data-icon="chevron-forward" class="icon-flip"></span></span></button>`,
    states: {
      disabled: disabled(".btn"),
      unavailable: set(".btn", "aria-disabled", "true"),
      pressed: set(".btn", "aria-pressed", "true"),
      busy: set(".btn", "aria-busy", "true"),
    },
  },
  "button-extra": {
    // What goes inside a button; two split buttons; three buttons whose feedback the states show; and one bar wide and
    // in a narrow container, where the labels fold away.
    html: `<div class="stack">
  <div class="stack stack-horizontal">
    <button type="button" class="btn btn-primary"><span class="icon" data-icon="share"></span><span class="btn-label">Download<span class="btn-sub">macOS, 42 MB</span></span></button>
    <button type="button" class="btn btn-soft"><span>Inbox</span><span class="btn-count">12</span></button>
    <button type="button" class="btn btn-outline" aria-keyshortcuts="Control+K"><span>Search</span><kbd class="kbd btn-kbd">Ctrl K</kbd></button>
  </div>
  <div class="stack stack-horizontal">
    <a class="btn btn-ghost btn-external" href="https://example.com" target="_blank">Read the docs</a>
    <button type="button" class="btn btn-outline btn-dash"><span class="icon" data-icon="plus"></span><span>Add a column</span></button>
    <button type="button" class="btn btn-soft btn-primary btn-dash"><span class="icon" data-icon="plus"></span><span>New board</span></button>
  </div>
  <div class="stack stack-horizontal">
    <div class="dropdown">
      <div class="join btn-split" role="group" aria-label="Save">
        <button type="button" class="btn btn-primary join-item">Save</button>
        <button type="button" class="btn btn-primary join-item btn-split-toggle" popovertarget="save-ways" aria-haspopup="menu" aria-label="More ways to save"><span class="icon" data-icon="chevron-down"></span></button>
      </div>
      <div class="dropdown-menu" popover id="save-ways" role="menu" aria-label="More ways to save" data-placement="block-end end">
        <ul class="menu" role="none">
          <li role="none"><button type="button" class="menu-item" role="menuitem">Save as draft</button></li>
          <li role="none"><button type="button" class="menu-item" role="menuitem">Save a copy</button></li>
          <li role="none"><button type="button" class="menu-item" role="menuitem">Save and close</button></li>
        </ul>
      </div>
    </div>
    <div class="dropdown">
      <div class="join btn-split" role="group" aria-label="Merge">
        <button type="button" class="btn btn-outline join-item">Merge</button>
        <button type="button" class="btn btn-outline join-item btn-split-toggle" popovertarget="merge-ways" aria-haspopup="menu" aria-label="More ways to merge"><span class="icon" data-icon="chevron-down"></span></button>
      </div>
      <div class="dropdown-menu" popover id="merge-ways" role="menu" aria-label="More ways to merge" data-placement="block-end end">
        <ul class="menu" role="none">
          <li role="none"><button type="button" class="menu-item" role="menuitem">Squash and merge</button></li>
          <li role="none"><button type="button" class="menu-item" role="menuitem">Rebase and merge</button></li>
        </ul>
      </div>
    </div>
  </div>
  <div class="stack stack-horizontal" role="group" aria-label="Careful actions">
    <button type="button" class="btn btn-error btn-hold" data-hold>
      <span class="btn-say">
        <span>Hold to delete<span class="visually-hidden">, hold it for a moment or press it twice</span></span>
        <span data-say="holding" aria-hidden="true">Keep holding…</span>
        <span data-say="armed" aria-hidden="true">Press again to delete</span>
        <span data-say="done" aria-hidden="true">Deleted</span>
      </span>
    </button>
    <button type="button" class="btn btn-error btn-circle btn-hold" data-hold aria-label="Empty the bin, hold it for a moment or press it twice"><span class="icon" data-icon="trash"></span></button>
    <button type="button" class="btn btn-soft btn-error" data-press-twice>
      <span class="btn-say">
        <span>Remove member</span>
        <span data-say="armed" aria-hidden="true">Sure? Press again</span>
        <span data-say="done" aria-hidden="true">Removed</span>
      </span>
    </button>
  </div>
  <div class="stack stack-horizontal" role="group" aria-label="Copy">
    <code id="invite-link">abgin.dev/i/7Kq2</code>
    <button type="button" class="btn btn-outline btn-copy" data-copy-from="invite-link">
      <span class="icon" data-icon="copy"></span>
      <span class="btn-say">
        <span>Copy link</span>
        <span data-say="done" aria-hidden="true">Copied</span>
        <span data-say="failed" aria-hidden="true">Couldn’t copy</span>
      </span>
    </button>
    <button type="button" class="btn btn-ghost btn-square btn-copy" data-copy-from="invite-link" aria-label="Copy the link"><span class="icon" data-icon="copy"></span></button>
  </div>
  <div class="stack stack-horizontal" role="group" aria-label="Feedback">
    <button type="button" class="btn btn-primary">Save changes</button>
    <button type="button" class="btn"><span class="icon" data-icon="share"></span><span>Send</span></button>
    <button type="button" class="btn btn-soft btn-primary">Upload photos</button>
  </div>
  <div class="toolbar" role="toolbar" aria-label="Wide bar">
    <button type="button" class="btn btn-primary btn-fold"><span class="icon" data-icon="box"></span><span class="btn-label">Archive</span></button>
    <button type="button" class="btn btn-fold"><span class="icon" data-icon="folder"></span><span class="btn-label">Move</span></button>
    <button type="button" class="btn btn-ghost btn-square" aria-label="Notifications, new ones"><span class="icon" data-icon="bell"></span><span class="indicator-item btn-dot"></span></button>
  </div>
  <div class="toolbar" role="toolbar" aria-label="Narrow bar">
    <button type="button" class="btn btn-primary btn-fold"><span class="icon" data-icon="box"></span><span class="btn-label">Archive</span></button>
    <button type="button" class="btn btn-fold"><span class="icon" data-icon="folder"></span><span class="btn-label">Move</span></button>
    <button type="button" class="btn btn-ghost btn-square" aria-label="Notifications, new ones"><span class="icon" data-icon="bell"></span><span class="indicator-item btn-dot"></span></button>
  </div>
</div>`,
    css: `[aria-label="Narrow bar"] {
  container-type: inline-size;
  inline-size: 12rem;
}`,
    // What @abgin/ui/button sets on the three buttons of the feedback row.
    states: {
      // A split button with its menu open: the toggle rests down and its arrow turns over.
      open: set(".btn-split-toggle", "aria-expanded", "true"),
      // The careful actions at their moments: held part way, asking again, and done.
      holding: (root) => {
        for (const b of root.querySelectorAll<HTMLElement>("[data-hold]")) {
          b.setAttribute("data-saying", "holding");
          b.style.setProperty("--ab-btn-hold", "0.55");
        }
      },
      armed: set("[data-hold], [data-press-twice]", "data-saying", "armed"),
      confirmed: (root) => {
        set("[data-hold], [data-press-twice], .btn-copy", "data-saying", "done")(root);
        for (const b of root.querySelectorAll<HTMLElement>("[data-hold]")) b.style.setProperty("--ab-btn-hold", "1");
      },
      busy: (root) => {
        set(FEEDBACK, "data-feedback", "busy")(root);
        set(FEEDBACK, "aria-busy", "true")(root);
      },
      done: set(FEEDBACK, "data-feedback", "done"),
      failed: set(FEEDBACK, "data-feedback", "failed"),
      progress: (root) => {
        set(FEEDBACK, "data-progress")(root);
        set(FEEDBACK, "aria-busy", "true")(root);
        for (const [i, b] of [...root.querySelectorAll<HTMLElement>(FEEDBACK)].entries())
          b.style.setProperty("--ab-btn-progress", String(0.3 + i * 0.25));
      },
    },
  },
  calendar: {
    html: `<div class="calendar">
  <input type="date" name="check-in" value="2026-12-18" min="2026-12-01" aria-label="Check-in" />
</div>`,
    states: { disabled: disabled("input") },
  },
  card: {
    layout: "fill",
    html: `<article class="card">
  <div class="card-body">
    <h2 class="card-title">Quarterly report</h2>
    <p>Revenue grew in every region.</p>
    <div class="card-actions">
      <a class="btn btn-primary btn-sm" href="#">Open</a>
    </div>
  </div>
</article>`,
    states: { "glass surface": set(".card", "data-surface", "overlay") },
  },
  carousel: {
    layout: "fill",
    hint: "Swipe the cards, or scroll sideways. With a mouse, use the arrows beside the title.",
    css: `.carousel {
  --ab-carousel-size: 85%;
}
.carousel h2 {
  margin: 0;
  font-size: 1.25rem;
}`,
    html: `<section class="carousel" aria-roledescription="carousel" aria-labelledby="tips-title">
  <div class="stack stack-horizontal">
    <h2 id="tips-title">Plant tips</h2>
    <span class="stack-spacer"></span>
    <button class="btn btn-soft btn-circle carousel-previous" type="button" aria-label="Previous tip"></button>
    <button class="btn btn-soft btn-circle carousel-next" type="button" aria-label="Next tip"></button>
  </div>
  <div class="carousel-track" tabindex="0">
    <article class="card carousel-item" role="group" aria-roledescription="slide" aria-label="1 of 4"><div class="card-body"><h3 class="card-title">Water in the morning</h3><p>The soil dries slower, and the leaves have the whole day to dry.</p></div></article>
    <article class="card carousel-item" role="group" aria-roledescription="slide" aria-label="2 of 4"><div class="card-body"><h3 class="card-title">Feel the soil</h3><p>If the top two centimeters are dry, it is time.</p></div></article>
    <article class="card carousel-item" role="group" aria-roledescription="slide" aria-label="3 of 4"><div class="card-body"><h3 class="card-title">Turn the pot</h3><p>A quarter turn each week, and the plant grows evenly.</p></div></article>
    <article class="card carousel-item" role="group" aria-roledescription="slide" aria-label="4 of 4"><div class="card-body"><h3 class="card-title">Less in winter</h3><p>Most plants rest and need about half as much.</p></div></article>
  </div>
</section>`,
  },
  checkbox: {
    layout: "fill",
    html: `<label class="field-inline">
  <input class="checkbox" type="checkbox" name="news" />
  <span class="field-label">Send me the news</span>
</label>`,
    states: {
      checked: set("input", "checked"),
      disabled: disabled("input"),
      invalid: invalid("input"),
    },
  },
  chip: {
    html: `<fieldset class="chip-group">
  <legend class="visually-hidden">Show</legend>
  <label class="chip"><input type="checkbox" name="show" value="unread" checked /> Unread</label>
  <label class="chip"><input type="checkbox" name="show" value="flagged" /> Flagged</label>
</fieldset>

<span class="chip"><span>Mina Rahimi</span><button type="button" class="chip-remove" aria-label="Remove Mina Rahimi"></button></span>`,
    states: { disabled: both(disabled("input"), disabled("button")) },
    kinds: {
      filter: {
        title: "Filter row",
        about: "A row of chips where you pick one, with a reset that takes it back to the first.",
        hint: "Pick a place, and Reset takes it back to All. On a narrow screen the row scrolls sideways.",
        html: `<form>
  <fieldset class="chip-filter">
    <legend class="visually-hidden">Places</legend>
    <label class="chip"><input type="radio" name="place" value="all" checked /> All</label>
    <label class="chip"><input type="radio" name="place" value="food" /> Food</label>
    <label class="chip"><input type="radio" name="place" value="coffee" /> Coffee</label>
    <label class="chip"><input type="radio" name="place" value="parks" /> Parks</label>
    <label class="chip"><input type="radio" name="place" value="museums" /> Museums</label>
    <button type="reset" class="chip chip-reset">Reset</button>
  </fieldset>
</form>`,
        // A filter row takes the width it is given, and scrolls inside it.
        css: `form:has(> .chip-filter) {
  inline-size: 100%;
  min-inline-size: 0;
}
.chip-filter {
  justify-content: safe center;
}`,
      },
    },
  },
  code: {
    layout: "fill",
    html: `<p>Run <code class="code-inline" dir="ltr">pnpm dev</code> to start the server.</p>

<figure class="code-block code-block-terminal">
  <figcaption class="code-caption">Install Abgin <span class="code-label" dir="ltr">Shell</span></figcaption>
  <pre class="code-scroll" dir="ltr"><code><span class="code-line">pnpm add abgin</span>
<span class="code-line">pnpm dev</span></code></pre>
</figure>`,
  },
  chart: {
    layout: "fill",
    options: ["values", "plain"],
    hint: "Point at a bar, or press Tab and the arrow keys, to read its number.",
    html: `<div class="chart chart-bars" data-average="Avg"
  data-values="240, 310, 180, 420, 390, 150, 280"
  data-labels="Mon, Tue, Wed, Thu, Fri, Sat, Sun"
  aria-label="Orders this week"></div>`,
    kinds: {
      line: {
        title: "Line",
        about: "A value over time, with a wash of its color under it.",
        layout: "fill",
        options: ["values", "plain"],
        html: `<div class="chart chart-line" data-format="currency:USD"
  data-values="21000, 24500, 23800, 29000, 33500, 31800, 36200, 39900, 38400, 43100, 45600, 48200"
  data-labels="Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec"
  aria-label="Revenue this year"></div>`,
      },
      split: {
        title: "Split bar",
        about:
          "The parts of a whole on one bar. The second one fills a part of its 128 gigabytes, each thing in its color.",
        layout: "fill",
        options: ["values"],
        html: `<div class="chart chart-split chart-values" data-format="percent"
  data-values="0.52, 0.26, 0.14, 0.08"
  data-labels="Card, Cash, Wallet, Other"
  aria-label="How people pay"></div>

<div class="chart chart-split" data-max="128"
  data-values="46, 22, 14"
  data-labels="Photos, Apps, Music"
  data-colors="var(--ab-color-info), var(--ab-color-success), var(--ab-color-warning)"
  aria-label="Storage in gigabytes, of 128"></div>`,
        css: `.chart + .chart {
  margin-block-start: var(--ab-gap-section);
}`,
      },
      heat: {
        title: "Heat grid",
        about: "Busy and quiet: the more, the stronger the color.",
        layout: "fill",
        options: [],
        html: `<div class="chart chart-heat"
  data-values="8, 14, 22, 30, 26, 12, 10, 18, 27, 38, 31, 16, 6, 12, 20, 28, 24, 9"
  data-columns="9:00, 10:00, 11:00, 12:00, 13:00, 14:00"
  data-rows="Mon, Tue, Wed"
  aria-label="Customers by day and hour"></div>`,
      },
    },
  },
  chat: {
    hint: "Messages from one person sit close as one shape; your own are on the other side, in the main color. The Persian conversation shows the sides following the text direction.",
    height: 640,
    html: `<ol class="chat" aria-label="Messages with Sara">
  <li class="chat-group">
    <span class="avatar avatar-sm chat-avatar" role="img" aria-label="Sara Ahmadi">SA</span>
    <div class="chat-stack">
      <p class="chat-meta"><span class="chat-name">Sara</span> <time class="chat-time" datetime="09:41">09:41</time></p>
      <p class="chat-bubble">Hi! Are we still on for lunch?</p>
      <p class="chat-bubble">The new place by the river.</p>
    </div>
  </li>
  <li class="chat-group chat-mine">
    <div class="chat-stack">
      <p class="chat-meta"><time class="chat-time" datetime="09:43">09:43</time></p>
      <p class="chat-bubble">Yes, one o'clock.</p>
      <p class="chat-bubble">I'll book a table by the window.</p>
    </div>
  </li>
  <li class="chat-group">
    <span class="avatar avatar-sm chat-avatar" role="img" aria-label="Sara Ahmadi">SA</span>
    <div class="chat-stack">
      <span class="chat-typing" role="status" aria-label="Sara is typing"><i></i><i></i><i></i></span>
    </div>
  </li>
</ol>
<ol class="chat" dir="rtl" lang="fa" aria-label="پیام‌ها با آرش">
  <li class="chat-group">
    <span class="avatar avatar-sm avatar-accent chat-avatar" role="img" aria-label="آرش کریمی">آ</span>
    <div class="chat-stack">
      <p class="chat-meta"><span class="chat-name">آرش</span> <time class="chat-time" datetime="10:05">۱۰:۰۵</time></p>
      <p class="chat-bubble">سلام، فایل‌ها رسید؟</p>
    </div>
  </li>
  <li class="chat-group chat-mine">
    <div class="chat-stack">
      <p class="chat-bubble">بله، ممنون!</p>
    </div>
  </li>
</ol>`,
    css: `.chat + .chat {
  margin-block-start: var(--ab-gap-section);
}`,
  },
  "code-entry": {
    hint: "Type, delete, or paste a code. The ring moves to the box the next digit goes in.",
    html: `<label for="code">Enter the code we sent to ••• 4567</label>
<div class="code-entry">
  <input id="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" />
</div>`,
    states: { disabled: disabled("input"), invalid: invalid("input") },
    kinds: {
      groups: {
        title: "In groups",
        about:
          "A code of two groups, 123 456, as many sign-in messages write it. A pasted code fills every box, and a form gets the digits only.",
        hint: "Paste 482 913 or 482913: either fills all six boxes.",
        html: `<label for="code-groups">Enter the code we sent to ••• 4567</label>
<div class="code-entry" data-groups="3 3">
  <input id="code-groups" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" />
</div>`,
        states: { disabled: disabled("input"), invalid: invalid("input") },
      },
    },
  },
  "color-field": {
    layout: "fill",
    hint: "Pick a color, type or paste a code in oklch(), or a hex from anywhere, or choose a preset.",
    html: `<div class="field">
  <label class="field-label" for="accent-code">Accent</label>
  <div class="color-field">
    <input class="color-field-swatch" type="color" name="accent" aria-label="Pick a color" />
    <input class="color-field-code" id="accent-code" value="oklch(62.425% 0.20558 255.49)" spellcheck="false" autocomplete="off" />
  </div>
  <fieldset class="color-well-group">
    <legend class="visually-hidden">Presets</legend>
    <input class="color-well color-well-sm" type="radio" value="oklch(62.425% 0.20558 255.49)" aria-label="Blue" checked />
    <input class="color-well color-well-sm" type="radio" value="oklch(75.555% 0.20825 146.98)" aria-label="Green" />
    <input class="color-well color-well-sm" type="radio" value="oklch(78.237% 0.17106 67.22)" aria-label="Orange" />
    <input class="color-well color-well-sm" type="radio" value="oklch(65.772% 0.2317 16.02)" aria-label="Pink" />
    <input class="color-well color-well-sm" type="radio" value="oklch(65.605% 0.22741 312.42)" aria-label="Purple" />
  </fieldset>
</div>`,
    states: { disabled: disabled("input"), invalid: invalid(".color-field-code") },
  },
  "color-well": {
    hint: "The well opens your system's color picker. A color class colors the first swatch; the others bring their own.",
    html: `<input class="color-well" type="color" value="#0a84ff" aria-label="Highlight color" />

<fieldset class="color-well-group">
  <legend>Tag color</legend>
  <input class="color-well" type="radio" name="tag" value="theme" aria-label="Theme color" checked />
  <input class="color-well" type="radio" name="tag" value="green" aria-label="Green" />
  <input class="color-well" type="radio" name="tag" value="orange" aria-label="Orange" />
  <input class="color-well" type="radio" name="tag" value="pink" aria-label="Pink" />
</fieldset>`,
    css: `[value="green"] {
  --ab-color-well-color: oklch(0.65 0.17 150);
}
[value="orange"] {
  --ab-color-well-color: oklch(0.74 0.17 60);
}
[value="pink"] {
  --ab-color-well-color: oklch(0.65 0.22 10);
}`,
    states: { disabled: disabled("input") },
  },
  combobox: {
    height: 320,
    hint: "Type a letter to filter the cities.",
    html: `<div class="field">
  <label for="city" class="field-label">City</label>
  <div class="combobox">
    <input class="input" id="city" name="city" list="cities" autocomplete="off" />
    <datalist id="cities">
      <option value="Tehran"></option>
      <option value="Tabriz"></option>
      <option value="Isfahan"></option>
      <option value="Shiraz"></option>
    </datalist>
  </div>
</div>`,
    states: { disabled: disabled("input") },
    kinds: {
      select: {
        title: "Select you can search",
        layout: "fill",
        about: "A select that opens its options with a search box, in their groups, each with a second line.",
        height: 420,
        hint: "Open it and type: the list keeps what matches, and the arrow keys and Enter choose.",
        html: `<div class="field">
  <label class="field-label" for="country">Country</label>
  <div class="combobox">
    <select class="select" id="country" name="country">
      <option value="">Choose a country</option>
      <optgroup label="Asia">
        <option value="ir" data-detail="Tehran" selected>Iran</option>
        <option value="jp" data-detail="Tokyo">Japan</option>
        <option value="in" data-detail="New Delhi">India</option>
      </optgroup>
      <optgroup label="Europe">
        <option value="de" data-detail="Berlin">Germany</option>
        <option value="fr" data-detail="Paris" disabled>France</option>
        <option value="it" data-detail="Rome">Italy</option>
        <option value="pt" data-detail="Lisbon">Portugal</option>
      </optgroup>
    </select>
  </div>
</div>`,
        states: { disabled: disabled("select"), required: set("select", "required") },
      },
      many: {
        title: "Choose many",
        layout: "fill",
        about:
          "A select of many: what is chosen shows as chips you can take away, and the count of those that don't fit.",
        height: 460,
        hint: "Choose up to four people. Backspace takes the last one away.",
        html: `<div class="field">
  <label class="field-label" for="reviewers">Reviewers</label>
  <div class="combobox">
    <select class="select" id="reviewers" name="reviewers" multiple data-max="4">
      <option value="mina" data-avatar="" data-detail="Design" selected>Mina Rahimi</option>
      <option value="arash" data-avatar="" data-detail="Engineering" selected>Arash Karimi</option>
      <option value="sara" data-avatar="" data-detail="Research" selected>Sara Ahmadi</option>
      <option value="reza" data-avatar="" data-detail="Engineering">Reza Moradi</option>
      <option value="neda" data-avatar="" data-detail="Product">Neda Jafari</option>
      <option value="omid" data-avatar="" data-detail="Support">Omid Tavakoli</option>
    </select>
  </div>
</div>`,
        states: { disabled: disabled("select") },
      },
      tags: {
        title: "Tags",
        layout: "fill",
        about:
          "Type a word and press Enter or a comma: it becomes a chip, and the form gets them all, joined by commas.",
        height: 320,
        hint: "Type a tag, paste a few with commas, or pick one of the suggestions.",
        html: `<div class="field">
  <label class="field-label" for="topics">Topics</label>
  <div class="combobox">
    <input class="input" id="topics" name="topics" data-tags data-max="8" value="design, motion" list="topic-ideas" placeholder="Add a topic" />
    <datalist id="topic-ideas">
      <option value="research"></option>
      <option value="accessibility"></option>
      <option value="typography"></option>
      <option value="color"></option>
    </datalist>
  </div>
</div>`,
        states: { disabled: disabled("input") },
      },
      strict: {
        title: "Only from the list",
        layout: "fill",
        about: "A field that suggests as you type, and takes only one of its suggestions.",
        height: 320,
        hint: "Type a city that isn't on the list and leave the field: it says so.",
        html: `<div class="field field-validate" data-strict="Pick a city from the list.">
  <label class="field-label" for="branch">Branch</label>
  <div class="combobox">
    <input class="input" id="branch" name="branch" list="branches" data-strict autocomplete="off" />
    <datalist id="branches">
      <option value="Tehran"></option>
      <option value="Tabriz"></option>
      <option value="Isfahan"></option>
      <option value="Shiraz"></option>
    </datalist>
  </div>
  <p class="field-error"></p>
</div>`,
        states: { disabled: disabled("input") },
      },
      server: {
        title: "Options from your app",
        layout: "fill",
        about:
          "Each search asks your application for options with one event; the list shows that it waits, and can ask for more.",
        height: 420,
        hint: "Type a name: the list waits for the answer, then shows it. Load more asks for the next ones.",
        html: `<div class="field">
  <label class="field-label" for="assignee">Assignee</label>
  <div class="combobox" data-options="server" data-more>
    <select class="select" id="assignee" name="assignee">
      <option value="">Find a person</option>
    </select>
  </div>
</div>`,
      },
    },
  },
  command: {
    height: 460,
    hint: "Press the button, or Ctrl+K (⌘K on a Mac), and type. Up and Down pick a row, Enter runs it.",
    html: `<button type="button" class="btn" command="show-modal" commandfor="commands">
  <span>Search</span> <kbd class="kbd kbd-sm">Ctrl K</kbd>
</button>

<dialog class="command" id="commands" aria-label="Commands" closedby="any">
  <input class="command-input" type="search" placeholder="Search notes and actions" aria-label="Search notes and actions" />
  <div class="command-list">
    <section class="command-group" aria-labelledby="recent-title">
      <h2 id="recent-title">Recent</h2>
      <ul>
        <li><button type="button" class="command-item">Trip to Lisbon <small>Travel</small></button></li>
        <li><button type="button" class="command-item">Groceries <small>Home</small></button></li>
      </ul>
    </section>
    <section class="command-group" aria-labelledby="actions-title">
      <h2 id="actions-title">Actions</h2>
      <ul>
        <li><button type="button" class="command-item">New note <kbd class="kbd command-kbd">N</kbd></button></li>
        <li><button type="button" class="command-item" data-keywords="theme night">Switch to dark mode</button></li>
        <li><button type="button" class="command-item" disabled>Share with family <small>Family plan</small></button></li>
      </ul>
    </section>
  </div>
  <p class="command-empty">No results</p>
</dialog>`,
  },
  "context-menu": {
    layout: "fill",
    height: 300,
    hint: "Right-click Beach, or press and hold it.",
    html: `<ul class="list" aria-label="Photos">
  <li><a class="list-item" href="#" data-context-menu="photo-menu">Beach</a></li>
</ul>

<div class="context-menu" popover id="photo-menu" role="menu" aria-label="Photo">
  <ul class="menu" role="none">
    <li role="none"><button type="button" class="menu-item" role="menuitem">Copy</button></li>
    <li role="none"><button type="button" class="menu-item" role="menuitem">Share</button></li>
    <li role="separator"></li>
    <li role="none"><button type="button" class="menu-item" role="menuitem">Delete</button></li>
  </ul>
</div>`,
  },
  cutout: {
    hint: "The same picture in each shape. It keeps the width you give it; the shape sets its height.",
    html: `<ul aria-label="Shapes">
  <li><span class="cutout cutout-circle" role="img" aria-label="A sunset over hills"></span><span>Circle</span></li>
  <li><span class="cutout cutout-squircle" role="img" aria-label="A sunset over hills"></span><span>Squircle</span></li>
  <li><span class="cutout cutout-hexagon" role="img" aria-label="A sunset over hills"></span><span>Hexagon</span></li>
  <li><span class="cutout cutout-diamond" role="img" aria-label="A sunset over hills"></span><span>Diamond</span></li>
  <li><span class="cutout cutout-flower" role="img" aria-label="A sunset over hills"></span><span>Flower</span></li>
  <li><span class="cutout cutout-blob" role="img" aria-label="A sunset over hills"></span><span>Blob</span></li>
  <li><span class="cutout cutout-arch" role="img" aria-label="A sunset over hills"></span><span>Arch</span></li>
</ul>`,
    css: `[aria-label="Shapes"] {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: end;
  gap: var(--ab-gap-section) var(--ab-gap-group);
  margin: 0;
  padding: 0;
  list-style: none;
}
[aria-label="Shapes"] li {
  display: grid;
  justify-items: center;
  gap: var(--ab-gap-related);
  font-size: var(--ab-text-sm);
}
/* The picture of each shape, set as a background: the shape takes any element with a picture. */
[aria-label="Shapes"] .cutout {
  inline-size: 5.5rem;
  background: url("${CUTOUT_PICTURE}") center / cover;
}`,
  },
  countdown: {
    hint: "The digits roll as they change. The Persian one counts in Persian digits, with the units from right to left.",
    html: `<div class="countdown" role="timer" aria-label="The sale ends in" data-countdown-to="">
    <span class="countdown-unit" data-unit="days"><span class="countdown-value"></span><span class="countdown-label">days</span></span>
    <span class="countdown-unit" data-unit="hours"><span class="countdown-value"></span><span class="countdown-label">hours</span></span>
    <span class="countdown-unit" data-unit="minutes"><span class="countdown-value"></span><span class="countdown-label">minutes</span></span>
    <span class="countdown-unit" data-unit="seconds"><span class="countdown-value"></span><span class="countdown-label">seconds</span></span>
</div>

<div class="countdown countdown-sm" role="timer" dir="rtl" lang="fa" aria-label="تا پایان حراج" data-countdown-to="">
    <span class="countdown-unit" data-unit="days"><span class="countdown-value"></span><span class="countdown-label">روز</span></span>
    <span class="countdown-unit" data-unit="hours"><span class="countdown-value"></span><span class="countdown-label">ساعت</span></span>
    <span class="countdown-unit" data-unit="minutes"><span class="countdown-value"></span><span class="countdown-label">دقیقه</span></span>
    <span class="countdown-unit" data-unit="seconds"><span class="countdown-value"></span><span class="countdown-label">ثانیه</span></span>
</div>`,
    // One row of units: a card too narrow for it grows wide.
    css: `.countdown {
  flex-wrap: nowrap;
}
.countdown + .countdown {
  margin-block-start: var(--ab-gap-section);
}`,
    kinds: {
      up: {
        title: "Counting up",
        about:
          "The time since a moment, such as a show on air. The second one counts down ten seconds, and then goes on counting the time since.",
        html: `<div class="countdown countdown-sm" role="timer" aria-label="On air for" data-countdown-from="">
    <span class="countdown-unit" data-unit="hours"><span class="countdown-value"></span><span class="countdown-label">hours</span></span>
    <span class="countdown-unit" data-unit="minutes"><span class="countdown-value"></span><span class="countdown-label">minutes</span></span>
    <span class="countdown-unit" data-unit="seconds"><span class="countdown-value"></span><span class="countdown-label">seconds</span></span>
</div>

<div class="countdown countdown-sm" role="timer" aria-label="The doors opened" data-countdown-to="" data-countdown-after="up">
    <span class="countdown-unit" data-unit="minutes"><span class="countdown-value"></span><span class="countdown-label">minutes</span></span>
    <span class="countdown-unit" data-unit="seconds"><span class="countdown-value"></span><span class="countdown-label">seconds</span></span>
</div>`,
        css: `.countdown {
  flex-wrap: nowrap;
}
.countdown + .countdown {
  margin-block-start: var(--ab-gap-section);
}`,
      },
    },
  },
  "date-field": {
    layout: "fill",
    height: 560,
    hint: "Type a date, or open the calendar with the button or Alt+ArrowDown.",
    html: `<div class="field">
  <label class="field-label" for="due">Due date</label>
  <div class="date-field" data-presets="today tomorrow next-week">
    <input class="input" type="date" id="due" name="due" value="2026-12-24" />
  </div>
</div>`,
    states: { disabled: disabled("input"), required: set("input", "required") },
    kinds: {
      range: {
        title: "Date range",
        layout: "fill",
        about: "Two dates in one box, and one calendar with two months: the days between them show as one band.",
        height: 620,
        hint: "Choose the first day, then the last. Before you do, the band follows the pointer.",
        html: `<div class="field">
  <label class="field-label" for="stay-from">Stay</label>
  <div class="date-field" data-presets="this-week last-7 last-30 this-month last-month">
    <input class="input" type="date" id="stay-from" name="from" value="2026-12-18" aria-label="Arrival" />
    <input type="date" id="stay-to" name="to" value="2026-12-23" aria-label="Departure" />
  </div>
</div>`,
        states: { disabled: disabled("input") },
      },
      time: {
        title: "Time",
        layout: "fill",
        about: "A time you type, or pick from a list a step apart, in the hours of the language: 2:30 PM, or 14:30.",
        height: 460,
        hint: "Type a time, or open the list and pick one. step sets how far apart the times are.",
        html: `<div class="field">
  <label class="field-label" for="meet">Meeting</label>
  <div class="date-field">
    <input class="input" type="time" id="meet" name="meet" value="14:30" step="900" min="08:00" max="19:00" />
  </div>
</div>`,
        states: { disabled: disabled("input") },
      },
      blocked: {
        title: "Days you cannot choose",
        layout: "fill",
        about: "Limits, holidays and weekends show in the calendar, but cannot be chosen, and are wrong when typed.",
        height: 560,
        hint: "Weekends and the holidays are grayed out. Type one of them and leave the field: it says so.",
        html: `<div class="field field-validate">
  <label class="field-label" for="delivery">Delivery</label>
  <div class="date-field" data-disabled-days="weekend" data-disabled-dates="2026-12-25 2026-12-26 2027-01-01">
    <input class="input" type="date" id="delivery" name="delivery" min="2026-12-21" max="2027-02-28" />
  </div>
  <p class="field-error"></p>
</div>`,
        states: { disabled: disabled("input") },
      },
      persian: {
        title: "Persian calendar",
        layout: "fill",
        about:
          "In Persian the field types and the calendar shows the Persian calendar, right to left; the form still gets 2026-12-21.",
        height: 620,
        hint: "Pick a range: the months are Persian, the week starts on Saturday, and Friday is the weekend.",
        html: `<div class="field" dir="rtl" lang="fa">
  <label class="field-label" for="trip-from">تاریخ</label>
  <div class="date-field" data-presets="last-7 this-month" data-last-7="۷ روز گذشته" data-this-month="این ماه" data-clear="پاک کردن" data-days="{count} روز" data-pick-end="حالا تاریخ پایان را انتخاب کنید" data-disabled-days="weekend">
    <input class="input" type="date" id="trip-from" name="from" value="2026-12-20" aria-label="از" />
    <input type="date" id="trip-to" name="to" value="2026-12-27" aria-label="تا" />
  </div>
</div>`,
      },
    },
  },
  "display-text": {
    hint: "Switch to Glass to see the numbers turn to glass.",
    html: `<p>Thursday 3 December</p>
<time class="display-text display-text-xl" datetime="09:41">9:41</time>`,
  },
  divider: {
    layout: "fill",
    html: `<p>Signed in as Mina</p>
<hr class="divider" />
<p>Not you? Sign in with another account.</p>
<div class="divider">or</div>
<p>Continue as a guest.</p>`,
  },
  drawer: {
    height: 420,
    hint: "Each button opens the drawer from its side: start and end (left and right in a left-to-right page), top and bottom. Escape or a tap outside closes it.",
    html: `<div class="stack stack-horizontal" role="group" aria-label="Sides">
  <button type="button" class="btn" command="show-modal" commandfor="menu-start">Start</button>
  <button type="button" class="btn" command="show-modal" commandfor="menu-end">End</button>
  <button type="button" class="btn" command="show-modal" commandfor="menu-top">Top</button>
  <button type="button" class="btn" command="show-modal" commandfor="menu-bottom">Bottom</button>
</div>

<dialog class="drawer" id="menu-start" aria-label="Site menu" closedby="any">
  <form method="dialog"><button type="submit" class="btn btn-ghost btn-sm" autofocus>Close</button></form>
  <nav aria-label="Main">
    <ul class="menu">
      <li><a class="menu-item" href="#" aria-current="page">Home</a></li>
      <li><a class="menu-item" href="#">Reports</a></li>
      <li><a class="menu-item" href="#">Settings</a></li>
    </ul>
  </nav>
</dialog>

<dialog class="drawer drawer-end" id="menu-end" aria-label="Site menu" closedby="any">
  <form method="dialog"><button type="submit" class="btn btn-ghost btn-sm" autofocus>Close</button></form>
  <nav aria-label="Main">
    <ul class="menu">
      <li><a class="menu-item" href="#" aria-current="page">Home</a></li>
      <li><a class="menu-item" href="#">Reports</a></li>
      <li><a class="menu-item" href="#">Settings</a></li>
    </ul>
  </nav>
</dialog>

<dialog class="drawer drawer-block-start" id="menu-top" aria-label="Site menu" closedby="any">
  <form method="dialog"><button type="submit" class="btn btn-ghost btn-sm" autofocus>Close</button></form>
  <nav aria-label="Main">
    <ul class="menu">
      <li><a class="menu-item" href="#" aria-current="page">Home</a></li>
      <li><a class="menu-item" href="#">Reports</a></li>
      <li><a class="menu-item" href="#">Settings</a></li>
    </ul>
  </nav>
</dialog>

<dialog class="drawer drawer-block-end" id="menu-bottom" aria-label="Site menu" closedby="any">
  <form method="dialog"><button type="submit" class="btn btn-ghost btn-sm" autofocus>Close</button></form>
  <nav aria-label="Main">
    <ul class="menu">
      <li><a class="menu-item" href="#" aria-current="page">Home</a></li>
      <li><a class="menu-item" href="#">Reports</a></li>
      <li><a class="menu-item" href="#">Settings</a></li>
    </ul>
  </nav>
</dialog>`,
  },
  dropdown: {
    height: 320,
    html: `<div class="dropdown">
  <button type="button" class="btn" popovertarget="file-menu" aria-haspopup="menu">File</button>
  <div class="dropdown-menu" popover id="file-menu" role="menu" aria-label="File">
    <ul class="menu" role="none">
      <li role="none"><button type="button" class="menu-item" role="menuitem">New</button></li>
      <li role="none"><button type="button" class="menu-item" role="menuitem">Open</button></li>
      <li role="separator"></li>
      <li role="none"><button type="button" class="menu-item" role="menuitemcheckbox" aria-checked="true">Word wrap</button></li>
    </ul>
  </div>
</div>`,
    states: { disabled: disabled(".dropdown > .btn") },
  },
  "empty-state": {
    layout: "fill",
    html: `<div class="empty-state">
  <span class="empty-state-icon" data-icon="search-thin"></span>
  <h2 class="empty-state-title">No results for “jazz”</h2>
  <p>Check the spelling or try a new search.</p>
  <div class="empty-state-actions">
    <button type="button" class="btn btn-soft btn-primary">Clear search</button>
  </div>
</div>`,
  },
  fab: {
    phone: true,
    layout: "page",
    height: 360,
    hint: "It floats in the bottom corner. Press it: three more actions rise out of it, and the plus turns into a cross. Pick start for the other corner.",
    html: `<ul class="list" aria-label="Plans">
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Groceries</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Trip to Shiraz</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Book club</span></span></a></li>
</ul>
<button type="button" class="btn btn-primary btn-circle btn-xl fab" popovertarget="new-item" aria-label="New">
  <span class="fab-icon" data-icon="plus" aria-hidden="true"></span>
</button>
<div class="fab-dial" popover id="new-item" role="group" aria-label="New">
  <button type="button" class="btn fab-action" popovertarget="new-item" popovertargetaction="hide"><span data-icon="bell" aria-hidden="true"></span> Reminder</button>
  <button type="button" class="btn fab-action" popovertarget="new-item" popovertargetaction="hide"><span data-icon="calendar" aria-hidden="true"></span> Event</button>
  <button type="button" class="btn fab-action" popovertarget="new-item" popovertargetaction="hide"><span data-icon="folder" aria-hidden="true"></span> Folder</button>
</div>`,
    states: { disabled: disabled(".fab") },
    kinds: {
      labels: {
        title: "Labels and a main action",
        about:
          "Round actions with their words beside them. While the dial is open, the main action, here Ask, takes the place of the button.",
        hint: "Press the plus: it turns into Ask, the main action, with three more above it.",
        phone: true,
        layout: "page",
        height: 420,
        html: `<ul class="list" aria-label="Plans">
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Groceries</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Trip to Shiraz</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Book club</span></span></a></li>
</ul>
<button type="button" class="btn btn-primary btn-circle btn-xl fab " popovertarget="fab-l" aria-label="New">
  <span class="fab-icon" data-icon="plus" aria-hidden="true"></span>
</button>
<div class="fab-dial" popover id="fab-l" role="group" aria-label="New">
  <button type="button" class="btn btn-secondary btn-circle btn-xl fab fab-main" popovertarget="fab-l" popovertargetaction="hide" aria-label="Ask">
    <span class="fab-icon" data-icon="sparkle" aria-hidden="true"></span>
  </button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-l" popovertargetaction="hide"><span data-icon="bell" aria-hidden="true"></span><span class="fab-label">Reminder</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-l" popovertargetaction="hide"><span data-icon="calendar" aria-hidden="true"></span><span class="fab-label">Event</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-l" popovertargetaction="hide"><span data-icon="folder" aria-hidden="true"></span><span class="fab-label">Folder</span></button>
</div>`,
      },
    },
  },
  "fab-openings": {
    // Four more ways for a speed dial to open: the button growing into a panel here, and a quarter circle, a half circle
    // and a row as kinds.
    hint: "Press the plus: the button opens into a panel. Escape or a tap outside closes it.",
    phone: true,
    layout: "page",
    height: 420,
    html: `<ul class="list" aria-label="Plans">
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Groceries</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Trip to Shiraz</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Book club</span></span></a></li>
</ul>
<button type="button" class="btn btn-primary btn-circle btn-xl fab fab-morph" popovertarget="fab-m" aria-label="New">
  <span class="fab-icon" data-icon="plus" aria-hidden="true"></span>
</button>
<div class="fab-dial" popover id="fab-m" role="group" aria-label="New">
  <button type="button" class="btn btn-ghost fab-action" popovertarget="fab-m" popovertargetaction="hide"><span data-icon="bell" aria-hidden="true"></span> Reminder</button>
  <button type="button" class="btn btn-ghost fab-action" popovertarget="fab-m" popovertargetaction="hide"><span data-icon="calendar" aria-hidden="true"></span> Event</button>
  <button type="button" class="btn btn-ghost fab-action" popovertarget="fab-m" popovertargetaction="hide"><span data-icon="people" aria-hidden="true"></span> Invite</button>
  <button type="button" class="btn btn-ghost fab-action" popovertarget="fab-m" popovertargetaction="hide"><span data-icon="folder" aria-hidden="true"></span> Folder</button>
</div>`,
    kinds: {
      quarter: {
        title: "Quarter circle",
        about:
          "The actions open on a quarter circle around the button in the corner, each a round button with its icon. Their words are a tip over them; a close button takes the button's place.",
        hint: "Press the plus. Point at an action or Tab to it for its name. Try up to five.",
        phone: true,
        layout: "page",
        height: 420,
        html: `<ul class="list" aria-label="Plans">
      <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Groceries</span></span></a></li>
      <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Trip to Shiraz</span></span></a></li>
      <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Book club</span></span></a></li>
    </ul>
    <button type="button" class="btn btn-primary btn-circle btn-xl fab fab-quarter" popovertarget="fab-q" aria-label="New">
      <span class="fab-icon" data-icon="plus" aria-hidden="true"></span>
    </button>
    <div class="fab-dial" popover id="fab-q" role="group" aria-label="New">
      <button type="button" class="btn btn-primary btn-circle btn-xl fab fab-close" popovertarget="fab-q" popovertargetaction="hide" aria-label="Close">
    <span class="fab-icon" data-icon="close" aria-hidden="true"></span>
      </button>
      <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-q" popovertargetaction="hide"><span data-icon="video" aria-hidden="true"></span><span class="fab-label">Video</span></button>
      <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-q" popovertargetaction="hide"><span data-icon="share" aria-hidden="true"></span><span class="fab-label">Share</span></button>
      <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-q" popovertargetaction="hide"><span data-icon="copy" aria-hidden="true"></span><span class="fab-label">Copy</span></button>
      <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-q" popovertargetaction="hide"><span data-icon="folder" aria-hidden="true"></span><span class="fab-label">Folder</span></button>
    </div>`,
      },
      half: {
        title: "Half circle",
        about:
          "A button in the middle of the bottom opens its actions on a half circle above it, from one side over the top to the other.",
        hint: "Press the plus: five actions fan out over it, the first on the start side.",
        phone: true,
        layout: "page",
        height: 420,
        html: `<ul class="list" aria-label="Plans">
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Groceries</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Trip to Shiraz</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Book club</span></span></a></li>
</ul>
<button type="button" class="btn btn-primary btn-circle btn-xl fab fab-half" popovertarget="fab-h" aria-label="New">
  <span class="fab-icon" data-icon="plus" aria-hidden="true"></span>
</button>
<div class="fab-dial" popover id="fab-h" role="group" aria-label="New">
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-h" popovertargetaction="hide"><span data-icon="video" aria-hidden="true"></span><span class="fab-label">Video</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-h" popovertargetaction="hide"><span data-icon="people" aria-hidden="true"></span><span class="fab-label">Invite</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-h" popovertargetaction="hide"><span data-icon="calendar" aria-hidden="true"></span><span class="fab-label">Event</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-h" popovertargetaction="hide"><span data-icon="bell" aria-hidden="true"></span><span class="fab-label">Reminder</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-h" popovertargetaction="hide"><span data-icon="folder" aria-hidden="true"></span><span class="fab-label">Folder</span></button>
</div>`,
      },
      row: {
        title: "Row",
        about: "The actions open in a row beside the button, toward the middle of the screen, the nearest first.",
        hint: "Press the plus: three actions slide out to its side.",
        phone: true,
        layout: "page",
        height: 420,
        html: `<ul class="list" aria-label="Plans">
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Groceries</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Trip to Shiraz</span></span></a></li>
  <li><a class="list-item" href="#"><span class="list-content"><span class="list-title">Book club</span></span></a></li>
</ul>
<button type="button" class="btn btn-primary btn-circle btn-xl fab fab-row" popovertarget="fab-r" aria-label="New">
  <span class="fab-icon" data-icon="plus" aria-hidden="true"></span>
</button>
<div class="fab-dial" popover id="fab-r" role="group" aria-label="New">
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-r" popovertargetaction="hide"><span data-icon="video" aria-hidden="true"></span><span class="fab-label">Video</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-r" popovertargetaction="hide"><span data-icon="share" aria-hidden="true"></span><span class="fab-label">Share</span></button>
  <button type="button" class="btn btn-circle btn-lg fab-action" popovertarget="fab-r" popovertargetaction="hide"><span data-icon="copy" aria-hidden="true"></span><span class="fab-label">Copy</span></button>
</div>`,
      },
    },
  },
  field: {
    html: `<div class="field">
  <label class="field-label" for="email">Email</label>
  <input class="input" id="email" type="email" required aria-describedby="email-hint" />
  <p class="field-hint" id="email-hint">We write once a month.</p>
</div>`,
    states: {
      invalid: (root) => {
        const input = root.querySelector("input");
        const hint = root.querySelector(".field-hint");
        input?.setAttribute("aria-invalid", "true");
        input?.setAttribute("value", "mina@");
        if (hint) {
          hint.className = "field-error";
          hint.textContent = "Enter an email address, like mina@example.com.";
        }
      },
      disabled: disabled("input"),
    },
  },
  "file-input": {
    layout: "fill",
    html: `<div class="field">
  <label for="photo" class="field-label">Profile photo</label>
  <input type="file" class="file-input" id="photo" accept="image/*" />
</div>

<label class="file-input-zone">
  <input type="file" class="file-input" name="attachments" multiple />
  <span data-icon="folder"></span>
  <strong>Drop photos or files here</strong>
  <span>or click to choose them</span>
</label>`,
    states: { disabled: disabled("input") },
    kinds: {
      progress: {
        title: "Uploading",
        layout: "fill",
        about:
          "The framework uploads nothing: your app tells each row how far it is with setFileState, and the row shows a bar, a check when it is done, or what went wrong.",
        html: `<ul class="file-input-list">
  <li class="file-input-item" data-state="loading">
    <span class="file-input-thumb">jpg</span>
    <span class="file-input-name"><span>beach.jpg</span><small>40% · 2.4 MB</small><progress class="progress file-input-progress" max="1" value="0.4" aria-label="beach.jpg"></progress></span>
    <button type="button" class="btn btn-ghost btn-circle btn-sm file-input-remove" aria-label="Remove beach.jpg"></button>
  </li>
  <li class="file-input-item" data-state="done">
    <span class="file-input-thumb">pdf</span>
    <span class="file-input-name"><span>contract.pdf</span><small>812 kB</small></span>
    <button type="button" class="btn btn-ghost btn-circle btn-sm file-input-remove" aria-label="Remove contract.pdf"></button>
  </li>
  <li class="file-input-item" data-state="error">
    <span class="file-input-thumb">key</span>
    <span class="file-input-name"><span>slides.key</span><small>The file is larger than 25 MB</small></span>
    <button type="button" class="btn btn-ghost btn-circle btn-sm file-input-remove" aria-label="Remove slides.key"></button>
  </li>
</ul>`,
      },
    },
  },
  footer: {
    layout: "page",
    height: 420,
    hint: "Point at a link. Pick Phone to see the columns wrap under the name, or center for a small site.",
    css: `.footer {
  margin-inline: 1.25rem;
}`,
    html: `<footer class="footer">
  <div class="footer-brand">
    <a href="#">Cove</a>
    <p>Shared notes for small teams. Write together and find anything in a second.</p>
  </div>
  <nav class="footer-nav" aria-label="Footer">
    <div>
      <h2 class="footer-title">Product</h2>
      <ul>
        <li><a href="#">Features</a></li>
        <li><a href="#">Pricing</a></li>
        <li><a href="#">What's new</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer-title">Company</h2>
      <ul>
        <li><a href="#">About</a></li>
        <li><a href="#">Jobs</a></li>
        <li><a href="#">Press</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer-title">Help</h2>
      <ul>
        <li><a href="#">Support</a></li>
        <li><a href="#">Contact us</a></li>
      </ul>
    </div>
  </nav>
  <div class="footer-bottom">
    <small>© 2026 Cove</small>
    <ul>
      <li><a href="#">Privacy</a></li>
      <li><a href="#">Terms</a></li>
    </ul>
  </div>
</footer>`,
  },
  hero: {
    layout: "page",
    height: 560,
    hint: "Pick cover to put the words on the picture, or center for one column. On a phone, the picture goes under the words.",
    css: `.hero {
  margin-inline: 1.25rem;
}

/* Hills at sunrise, drawn with gradients in place of a photo. With a real one, use <img class="hero-media">. */
.hero-media {
  aspect-ratio: 4 / 3;
  border-radius: var(--ab-hero-radius);
  background:
    radial-gradient(120% 45% at 20% 100%, oklch(28.533% 0.0595 291.94) 60%, transparent 61%),
    radial-gradient(110% 55% at 85% 100%, oklch(40.601% 0.0788 298.52) 60%, transparent 61%),
    radial-gradient(circle at 68% 56%, oklch(92.318% 0.08055 84.32) 0 9%, transparent 9.5%),
    linear-gradient(oklch(44.008% 0.10469 268.97), oklch(67.207% 0.09399 4.99) 60%, oklch(84.525% 0.10765 74.49));
}`,
    html: `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-content">
    <h1 class="hero-title" id="hero-title">Wake up somewhere new.</h1>
    <p class="hero-lead">Quiet cabins in the hills, two hours from the city. Book a weekend in a minute.</p>
    <div class="hero-actions">
      <button type="button" class="btn btn-primary btn-lg">Find a cabin</button>
      <button type="button" class="btn btn-lg">Gift a stay</button>
    </div>
  </div>
  <div class="hero-media" role="img" aria-label="Hills at sunrise"></div>
</section>`,
  },
  icon: {
    options: ["flip", "spin"],
    html: `<span class="icon" data-icon="leaf"></span>
<span class="icon" data-icon="drop"></span>
<span class="icon" data-icon="bell"></span>`,
  },
  indicator: {
    html: `<span class="indicator">
  <button type="button" class="btn btn-square" aria-label="Inbox, 3 unread"><span class="icon" data-icon="bell"></span></button>
  <span class="indicator-item" aria-hidden="true">3</span>
</span>`,
  },
  input: {
    html: `<div class="field">
  <label class="field-label" for="name">Name</label>
  <input class="input" type="text" id="name" name="name" autocomplete="name" value="Mina Rahimi" />
</div>`,
    states: {
      disabled: disabled("input"),
      readonly: set("input", "readonly"),
      invalid: invalid("input"),
      required: set("input", "required"),
    },
  },
  "input-group": {
    layout: "fill",
    hint: "Show the password and type in it, clear the search, copy the link, and write a long note.",
    html: `<div class="stack">
  <div class="input input-group">
    <span data-icon="search"></span>
    <input type="search" name="q" value="Tulips" aria-label="Search" />
    <button type="button" class="input-clear" aria-label="Clear"></button>
  </div>
  <div class="field">
    <label class="field-label" for="site">Website</label>
    <div class="input input-group">
      <span class="input-addon">https://</span>
      <input id="site" name="site" value="abgin.dev" />
      <button type="button" class="input-copy" aria-label="Copy"></button>
    </div>
  </div>
  <div class="field">
    <label class="field-label" for="amount">Amount</label>
    <div class="input input-group">
      <span>$</span>
      <input id="amount" name="amount" inputmode="decimal" value="48.00" />
      <button type="button" class="btn">Pay</button>
    </div>
  </div>
  <div class="field">
    <label class="field-label" for="secret">Password</label>
    <div class="input input-group">
      <input id="secret" type="password" name="secret" value="Shiraz-7" autocomplete="new-password" />
      <button type="button" class="input-reveal" aria-label="Show password"></button>
    </div>
    <ul class="input-rules">
      <li data-pattern=".{8}">8 letters or more</li>
      <li data-pattern="[0-9]">A number</li>
      <li data-pattern="[A-Z]">A capital letter</li>
    </ul>
  </div>
  <div class="input input-group">
    <label class="input-float"><span>Full name</span><input name="fullname" placeholder=" " /></label>
  </div>
  <div class="input input-group input-group-grow">
    <textarea name="note" maxlength="120" placeholder="Add a note" aria-label="Note"></textarea>
    <div class="input-bar"><span class="input-count"></span></div>
  </div>
</div>`,
    states: {
      disabled: disabled("input, textarea, button"),
      readonly: set("input, textarea", "readonly"),
      invalid: invalid("input, textarea"),
    },
  },
  join: {
    html: `<div class="join" role="group" aria-label="View">
  <button type="button" class="btn join-item" aria-pressed="true">Day</button>
  <button type="button" class="btn join-item" aria-pressed="false">Week</button>
  <button type="button" class="btn join-item" aria-pressed="false">Month</button>
</div>`,
  },
  kbd: {
    html: `<p>
  Press <span class="kbd-group" dir="ltr"><kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">K</kbd></span> to open search.
</p>`,
  },
  knob: {
    hint: "Drag a knob up or down (Shift for finer), or focus it and use the arrow keys or the mouse wheel.",
    html: `<div role="group" aria-label="Mixer">
  <div class="knob">
    <input class="knob-input" type="range" id="gain" min="0" max="100" value="40" aria-label="Gain" />
    <span class="knob-value" aria-hidden="true">40</span>
    <span class="knob-label" aria-hidden="true">Gain</span>
  </div>
  <div class="knob">
    <input class="knob-input" type="range" id="mix" min="0" max="10" step="0.5" value="7.5" aria-label="Mix" />
    <span class="knob-value" aria-hidden="true">7.5</span>
    <span class="knob-label" aria-hidden="true">Mix</span>
  </div>
</div>`,
    css: `[aria-label="Mixer"] { display: flex; flex-wrap: wrap; gap: 1.5rem; align-items: start; }`,
    states: { disabled: disabled("input") },
  },
  "look-switch": {
    hint: "Choose a style, colors, and light or dark: this side of the card changes. With the switch on, it follows the device. Only the styles and colors the page has are offered.",
    height: 360,
    html: `<form class="look-switch" data-look-switch aria-label="Look">
  <fieldset class="field" data-look="style">
    <legend class="field-label">Style</legend>
    <div class="chip-group">
      <label class="chip"><input type="radio" name="style" value="standard" /> Standard</label>
      <label class="chip"><input type="radio" name="style" value="glass" /> Glass</label>
      <label class="chip"><input type="radio" name="style" value="neumorphism" /> Neumorphism</label>
      <label class="chip"><input type="radio" name="style" value="clay" /> Clay</label>
      <label class="chip"><input type="radio" name="style" value="jelly" /> Jelly</label>
      <label class="chip"><input type="radio" name="style" value="skeuo" /> Skeuo</label>
    </div>
  </fieldset>
  <fieldset class="field" data-look="colors">
    <legend class="field-label">Colors</legend>
    <div class="chip-group">
      <label class="chip"><input type="radio" name="colors" value="own" /> <span class="look-switch-swatch"></span> <span>The style's own</span></label>
      <label class="chip"><input type="radio" name="colors" value="sadaf" /> <span class="look-switch-swatch"></span> <span>Sadaf</span></label>
      <label class="chip"><input type="radio" name="colors" value="nilufar" /> <span class="look-switch-swatch"></span> <span>Nilufar</span></label>
      <label class="chip"><input type="radio" name="colors" value="simin" /> <span class="look-switch-swatch"></span> <span>Simin</span></label>
    </div>
  </fieldset>
  <fieldset class="field">
    <legend class="field-label">Light or dark</legend>
    <div class="look-switch-mode">
      <button type="button" class="btn btn-circle btn-ghost" aria-pressed="false" aria-label="Dark" data-look="dark">
        <span class="swap swap-theme" aria-hidden="true"><span data-icon="sun"></span><span data-icon="moon"></span></span>
      </button>
      <label class="field-inline"><input class="toggle" type="checkbox" role="switch" switch data-look="system" /><span class="field-label">Same as the device</span></label>
    </div>
  </fieldset>
</form>`,
  },
  link: {
    html: `<p>Read the <a class="link" href="#">terms</a> before you sign.</p>`,
    states: {
      unavailable: both(unset(".link", "href"), set(".link", "role", "link"), set(".link", "aria-disabled", "true")),
    },
  },
  list: {
    phone: true,
    layout: "fill",
    html: `<ul class="list">
  <li>
    <a class="list-item" href="#">
      <span class="list-leading"><span data-icon="wifi"></span></span>
      <span class="list-content"><span class="list-title">Wi-Fi</span></span>
      <span class="list-trailing">Home</span>
      <span class="list-chevron" aria-hidden="true"></span>
    </a>
  </li>
  <li>
    <a class="list-item" href="#">
      <span class="list-leading"><span data-icon="bluetooth"></span></span>
      <span class="list-content"><span class="list-title">Bluetooth</span></span>
      <span class="list-trailing">On</span>
      <span class="list-chevron" aria-hidden="true"></span>
    </a>
  </li>
  <li>
    <a class="list-item" href="#">
      <span class="list-leading"><span data-icon="bell-bold"></span></span>
      <span class="list-content"><span class="list-title">Notifications</span></span>
      <span class="list-chevron" aria-hidden="true"></span>
    </a>
  </li>
</ul>`,
  },
  menu: {
    html: `<nav aria-label="Section">
  <ul class="menu">
    <li><a class="menu-item" href="#" aria-current="page">Overview</a></li>
    <li>
      <a class="menu-item" href="#">Settings</a>
      <ul class="menu">
        <li><a class="menu-item" href="#">Members</a></li>
        <li><a class="menu-item" href="#">Billing</a></li>
      </ul>
    </li>
  </ul>
</nav>`,
  },
  modal: {
    height: 360,
    hint: "Each button opens a real dialog over the page, in the theme of its side. Compare the sizes; Escape, a tap outside or a button closes it, and the focus goes back to the button. Shown open, under More, lays them in the card instead.",
    html: `<div class="stack">
  <div class="stack stack-horizontal" role="group" aria-label="Sizes">
    <button type="button" class="btn btn-soft" command="show-modal" commandfor="modal-xs">XS</button>
    <button type="button" class="btn btn-soft" command="show-modal" commandfor="modal-sm">SM</button>
    <button type="button" class="btn btn-soft" command="show-modal" commandfor="modal-md">MD</button>
    <button type="button" class="btn btn-soft" command="show-modal" commandfor="modal-lg">LG</button>
    <button type="button" class="btn btn-soft" command="show-modal" commandfor="modal-xl">XL</button>
    <button type="button" class="btn btn-soft" command="show-modal" commandfor="modal-full">Full screen</button>
  </div>
  <div class="stack stack-horizontal" role="group" aria-label="Examples">
    <button type="button" class="btn btn-error" command="show-modal" commandfor="delete-file">Delete…</button>
    <button type="button" class="btn" command="show-modal" commandfor="terms">Terms</button>
    <button type="button" class="btn" command="show-modal" commandfor="leave">Alert</button>
    <button type="button" class="btn" command="show-modal" commandfor="modal-phone">Full on a phone</button>
  </div>
</div>

<dialog class="modal modal-xs" id="modal-xs" aria-labelledby="modal-xs-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="modal-xs-title">Edit profile</h2>
    <div class="modal-body">
      <div class="field"><label class="field-label" for="modal-xs-name">Name</label><input class="input" id="modal-xs-name" value="Mina Rahimi" autocomplete="off" /></div>
      <div class="field"><label class="field-label" for="modal-xs-mail">Email</label><input class="input" id="modal-xs-mail" type="email" value="mina@example.com" autocomplete="off" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel">Cancel</button>
      <button class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>

<dialog class="modal modal-sm" id="modal-sm" aria-labelledby="modal-sm-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="modal-sm-title">Edit profile</h2>
    <div class="modal-body">
      <div class="field"><label class="field-label" for="modal-sm-name">Name</label><input class="input" id="modal-sm-name" value="Mina Rahimi" autocomplete="off" /></div>
      <div class="field"><label class="field-label" for="modal-sm-mail">Email</label><input class="input" id="modal-sm-mail" type="email" value="mina@example.com" autocomplete="off" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel">Cancel</button>
      <button class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>

<dialog class="modal modal-md" id="modal-md" aria-labelledby="modal-md-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="modal-md-title">Edit profile</h2>
    <div class="modal-body">
      <div class="field"><label class="field-label" for="modal-md-name">Name</label><input class="input" id="modal-md-name" value="Mina Rahimi" autocomplete="off" /></div>
      <div class="field"><label class="field-label" for="modal-md-mail">Email</label><input class="input" id="modal-md-mail" type="email" value="mina@example.com" autocomplete="off" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel">Cancel</button>
      <button class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>

<dialog class="modal modal-lg" id="modal-lg" aria-labelledby="modal-lg-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="modal-lg-title">Edit profile</h2>
    <div class="modal-body">
      <div class="field"><label class="field-label" for="modal-lg-name">Name</label><input class="input" id="modal-lg-name" value="Mina Rahimi" autocomplete="off" /></div>
      <div class="field"><label class="field-label" for="modal-lg-mail">Email</label><input class="input" id="modal-lg-mail" type="email" value="mina@example.com" autocomplete="off" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel">Cancel</button>
      <button class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>

<dialog class="modal modal-xl" id="modal-xl" aria-labelledby="modal-xl-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="modal-xl-title">Edit profile</h2>
    <div class="modal-body">
      <div class="field"><label class="field-label" for="modal-xl-name">Name</label><input class="input" id="modal-xl-name" value="Mina Rahimi" autocomplete="off" /></div>
      <div class="field"><label class="field-label" for="modal-xl-mail">Email</label><input class="input" id="modal-xl-mail" type="email" value="mina@example.com" autocomplete="off" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel">Cancel</button>
      <button class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>

<dialog class="modal modal-full" id="modal-full" aria-labelledby="modal-full-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="modal-full-title">Edit profile</h2>
    <div class="modal-body">
      <div class="field"><label class="field-label" for="modal-full-name">Name</label><input class="input" id="modal-full-name" value="Mina Rahimi" autocomplete="off" /></div>
      <div class="field"><label class="field-label" for="modal-full-mail">Email</label><input class="input" id="modal-full-mail" type="email" value="mina@example.com" autocomplete="off" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel">Cancel</button>
      <button class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>

<dialog class="modal modal-full-phone" id="modal-phone" aria-labelledby="modal-phone-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="modal-phone-title">Edit profile</h2>
    <div class="modal-body">
      <div class="field"><label class="field-label" for="modal-phone-name">Name</label><input class="input" id="modal-phone-name" value="Mina Rahimi" autocomplete="off" /></div>
      <div class="field"><label class="field-label" for="modal-phone-mail">Email</label><input class="input" id="modal-phone-mail" type="email" value="mina@example.com" autocomplete="off" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel">Cancel</button>
      <button class="btn btn-primary" value="save">Save</button>
    </div>
  </form>
</dialog>

<dialog class="modal" id="delete-file" aria-labelledby="delete-title" aria-describedby="delete-text">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="delete-title">Delete this file?</h2>
    <p id="delete-text">This cannot be undone.</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="cancel" autofocus>Cancel</button>
      <button class="btn btn-soft btn-error" value="delete">Delete</button>
    </div>
  </form>
</dialog>

<dialog class="modal" id="terms" aria-labelledby="terms-title" closedby="any">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="terms-title">Terms of use</h2>
    <div class="modal-body" tabindex="0">
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
      <p>We keep your notes on your own device first, and in your account only when you turn on sync. You can download everything as plain files at any time, and delete your account in Settings; what you delete is gone from our servers within thirty days.</p>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" value="decline">Decline</button>
      <button class="btn btn-primary" value="accept">Accept</button>
    </div>
  </form>
</dialog>

<dialog class="modal modal-alert" id="leave" role="alertdialog" aria-labelledby="leave-title" aria-describedby="leave-text">
  <form class="modal-box" method="dialog">
    <h2 class="modal-title" id="leave-title">Leave without saving?</h2>
    <p id="leave-text">Your changes to this note will be lost.</p>
    <div class="modal-actions">
      <button class="btn" value="stay" autofocus>Stay</button>
      <button class="btn btn-soft btn-error" value="leave">Leave</button>
    </div>
  </form>
</dialog>`,
  },
  navbar: {
    layout: "page",
    height: 240,
    html: `<nav class="navbar" aria-label="Main">
  <a class="navbar-brand" href="#">Abgin</a>
  <button type="button" class="btn btn-ghost navbar-toggle" popovertarget="main-links">Menu</button>
  <ul class="navbar-items" id="main-links" popover>
    <li><a class="navbar-link" href="#" aria-current="page">Docs</a></li>
    <li><a class="navbar-link" href="#">Blog</a></li>
    <li><a class="navbar-link" href="#">Pricing</a></li>
  </ul>
  <div class="navbar-end">
    <button type="button" class="btn btn-primary">Sign up</button>
  </div>
</nav>`,
  },
  "navbar-mega": {
    layout: "page",
    stack: true,
    height: 520,
    hint: "Open Product; Escape or a tap outside closes it. On a phone, open the menu: Product opens over it as a list.",
    html: `<nav class="navbar" aria-label="Main">
  <a class="navbar-brand" href="#">Abgin</a>
  <button type="button" class="btn btn-ghost navbar-toggle" popovertarget="mega-links">Menu</button>
  <ul class="navbar-items" id="mega-links" popover>
    <li>
      <button type="button" class="navbar-link navbar-mega" popovertarget="mega-product">Product</button>
        <div class="navbar-mega-panel" popover id="mega-product">
          <section class="navbar-mega-group" aria-labelledby="mega-build">
            <h2 class="navbar-mega-title" id="mega-build">Build</h2>
            <ul class="navbar-mega-list">
              <li><a class="navbar-mega-link" href="#">Components <span class="navbar-mega-note">Eighty parts, ready to use</span></a></li>
              <li><a class="navbar-mega-link" href="#">Styles <span class="navbar-mega-note">Six looks, light and dark</span></a></li>
              <li><a class="navbar-mega-link" href="#">Icons <span class="navbar-mega-note">Any icon set you like</span></a></li>
            </ul>
          </section>
          <section class="navbar-mega-group" aria-labelledby="mega-learn">
            <h2 class="navbar-mega-title" id="mega-learn">Learn</h2>
            <ul class="navbar-mega-list">
              <li><a class="navbar-mega-link" href="#">Guides <span class="navbar-mega-note">From a first page to a big app</span></a></li>
              <li><a class="navbar-mega-link" href="#">Examples <span class="navbar-mega-note">Pages to copy and change</span></a></li>
              <li><a class="navbar-mega-link" href="#">Accessibility <span class="navbar-mega-note">How every part reads aloud</span></a></li>
            </ul>
          </section>
          <section class="navbar-mega-group" aria-labelledby="mega-company">
            <h2 class="navbar-mega-title" id="mega-company">Company</h2>
            <ul class="navbar-mega-list">
              <li><a class="navbar-mega-link" href="#">About <span class="navbar-mega-note">Who makes Abgin</span></a></li>
              <li><a class="navbar-mega-link" href="#">Careers <span class="navbar-mega-note">Work with us</span></a></li>
              <li><a class="navbar-mega-link" href="#">Contact <span class="navbar-mega-note">Write to the team</span></a></li>
            </ul>
          </section>
        </div>
    </li>
    <li><a class="navbar-link" href="#">Pricing</a></li>
    <li><a class="navbar-link" href="#">Blog</a></li>
  </ul>
  <div class="navbar-end">
    <button type="button" class="btn btn-primary">Sign up</button>
  </div>
</nav>`,
  },
  refresh: {
    phone: true,
    layout: "fill",
    hint: "Switch on Updating to see the spinner turn. On a touch screen, pull the list down.",
    states: { updating: set(".refresh", "aria-busy", "true") },
    html: `<div class="refresh" id="inbox">
  <div class="refresh-indicator" aria-hidden="true"></div>
  <ul class="list" aria-label="Inbox">
    <li><div class="list-item"><span class="list-content"><span class="list-title">Lee Park</span><span class="list-subtitle">Lunch on Friday?</span></span></div></li>
    <li><div class="list-item"><span class="list-content"><span class="list-title">Robin Shah</span><span class="list-subtitle">The review is ready</span></span></div></li>
    <li><div class="list-item"><span class="list-content"><span class="list-title">Mina Rahimi</span><span class="list-subtitle">Photos from the trip</span></span></div></li>
  </ul>
</div>`,
  },
  "page-control": {
    phone: true,
    layout: "fill",
    hint: "Swipe the cards, or press a dot.",
    css: `#tips {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
#tips > * {
  flex: 0 0 100%;
  scroll-snap-align: center;
}`,
    html: `<div id="tips" role="region" aria-label="Tips" tabindex="0">
  <article class="card" id="tip-1"><div class="card-body"><h2 class="card-title">Water in the morning</h2><p>The soil dries slower, and the leaves have the whole day to dry.</p></div></article>
  <article class="card" id="tip-2"><div class="card-body"><h2 class="card-title">Feel the soil</h2><p>If the top two centimeters are dry, it is time.</p></div></article>
  <article class="card" id="tip-3"><div class="card-body"><h2 class="card-title">Less in winter</h2><p>Most plants rest and need about half as much.</p></div></article>
</div>
<nav class="page-control" aria-label="Tips">
  <a class="page-control-dot" href="#tip-1" aria-label="Tip 1 of 3" aria-current="true"></a>
  <a class="page-control-dot" href="#tip-2" aria-label="Tip 2 of 3"></a>
  <a class="page-control-dot" href="#tip-3" aria-label="Tip 3 of 3"></a>
</nav>`,
  },
  pagination: {
    html: `<nav class="pagination" aria-label="Results pages">
  <ul>
    <li><a role="link" aria-disabled="true">Previous</a></li>
    <li><a href="#" aria-label="Page 1" aria-current="page">1</a></li>
    <li><a href="#" aria-label="Page 2">2</a></li>
    <li><span>…</span></li>
    <li><a href="#" aria-label="Page 9">9</a></li>
    <li><a href="#">Next</a></li>
  </ul>
</nav>`,
  },
  meter: {
    layout: "fill",
    hint: "The bar turns amber, then red, as the storage runs low. Pick the circle shape for a ring.",
    html: `<div class="field">
  <label class="field-label" for="storage">7.8 GB of 10 GB used</label>
  <meter class="meter" id="storage" value="7.8" min="0" max="10" low="6" high="9" optimum="2"></meter>
</div>`,
  },
  picker: {
    phone: true,
    hint: "Scroll a wheel, or use the arrow keys.",
    html: `<fieldset class="picker">
  <legend class="visually-hidden">Alarm</legend>
  <div class="picker-wheel" role="radiogroup" aria-label="Hour">
    <label class="picker-item"><input type="radio" name="hour" value="5" /><span>5</span></label>
    <label class="picker-item"><input type="radio" name="hour" value="6" /><span>6</span></label>
    <label class="picker-item"><input type="radio" name="hour" value="7" checked /><span>7</span></label>
    <label class="picker-item"><input type="radio" name="hour" value="8" /><span>8</span></label>
    <label class="picker-item"><input type="radio" name="hour" value="9" /><span>9</span></label>
  </div>
  <div class="picker-wheel" role="radiogroup" aria-label="Minute">
    <label class="picker-item"><input type="radio" name="minute" value="20" /><span>20</span></label>
    <label class="picker-item"><input type="radio" name="minute" value="25" /><span>25</span></label>
    <label class="picker-item"><input type="radio" name="minute" value="30" checked /><span>30</span></label>
    <label class="picker-item"><input type="radio" name="minute" value="35" /><span>35</span></label>
    <label class="picker-item"><input type="radio" name="minute" value="40" /><span>40</span></label>
  </div>
  <div class="picker-wheel" role="radiogroup" aria-label="AM or PM">
    <label class="picker-item"><input type="radio" name="half" value="am" checked /><span>AM</span></label>
    <label class="picker-item"><input type="radio" name="half" value="pm" /><span>PM</span></label>
  </div>
</fieldset>`,
  },
  popover: {
    height: 300,
    html: `<button type="button" class="btn" popovertarget="share">Share</button>
<div class="popover" popover id="share" role="dialog" aria-label="Share">
  <p>Anyone with the link can view this.</p>
  <button type="button" class="btn btn-sm btn-primary">Copy link</button>
</div>`,
  },
  progress: {
    layout: "fill",
    html: `<div class="field">
  <label class="field-label" for="upload">Upload</label>
  <progress class="progress" id="upload" value="40" max="100">40%</progress>
</div>`,
    states: { indeterminate: unset("progress", "value") },
    kinds: {
      waiting: {
        layout: "fill",
        title: "Without a value",
        about:
          "When nobody knows how long it takes: a piece of the bar runs from the start to the end, in the style's material: it speeds up and slows down softly, so it never looks like a stop. With reduced motion it stays in the middle and only breathes.",
        html: `<div class="g-progress-col">
  <div class="field">
    <label class="field-label" for="sync">Syncing your files</label>
    <progress class="progress" id="sync"></progress>
  </div>
  <progress class="progress progress-success progress-lg" aria-label="Checking the backup"></progress>
  <progress class="progress progress-warning progress-xs" aria-label="Looking for updates"></progress>
</div>`,
        css: `.g-progress-col {
  display: grid;
  gap: var(--ab-gap-group);
}`,
      },
    },
  },
  radio: {
    layout: "fill",
    html: `<fieldset class="field">
  <legend class="field-label">Plan</legend>
  <label class="field-inline"><input class="radio" type="radio" name="plan" value="month" checked /><span class="field-label">Monthly</span></label>
  <label class="field-inline"><input class="radio" type="radio" name="plan" value="year" /><span class="field-label">Yearly</span></label>
</fieldset>`,
    states: { disabled: disabled("input"), invalid: invalid("input") },
  },
  range: {
    layout: "fill",
    html: `<div class="field">
  <label class="field-label" for="volume">Volume</label>
  <input class="range" type="range" id="volume" min="0" max="100" value="60" />
</div>`,
    states: { disabled: disabled("input") },
    kinds: {
      pair: {
        title: "From and to",
        layout: "fill",
        about:
          "Two handles on one track for a lowest and a highest value, with the band between them and each value over its handle.",
        hint: "Drag either handle, or use the arrow keys on it. A press on the track moves the nearer handle.",
        html: `<div class="field">
  <span class="field-label" id="price">Price</span>
  <div class="range-pair" role="group" aria-labelledby="price" data-label="\${value}">
    <input class="range" type="range" name="from" min="0" max="500" step="10" value="80" aria-label="Lowest price" />
    <input class="range" type="range" name="to" min="0" max="500" step="10" value="320" aria-label="Highest price" />
  </div>
</div>`,
        options: ["range-xs", "range-sm", "range-md", "range-lg", "range-xl"],
        states: { disabled: disabled("input") },
      },
    },
  },
  rating: {
    hint: "Pick a star. The second row shows a score of 4.5.",
    html: `<fieldset class="rating">
  <legend>How was your stay?</legend>
  <input type="radio" name="stay" value="1" aria-label="1 star" />
  <input type="radio" name="stay" value="2" aria-label="2 stars" />
  <input type="radio" name="stay" value="3" aria-label="3 stars" />
  <input type="radio" name="stay" value="4" aria-label="4 stars" checked />
  <input type="radio" name="stay" value="5" aria-label="5 stars" />
</fieldset>
<p><meter class="rating" value="4.5" max="5" aria-label="Average rating">4.5 out of 5</meter> 4.5 · 1,204 reviews</p>`,
    states: { disabled: disabled("fieldset") },
  },
  screen: {
    phone: true,
    layout: "page",
    hint: "Open the message, then go back with the button or a swipe from the edge.",
    html: `<section class="screen" id="inbox" aria-labelledby="inbox-title">
  <header class="appbar">
    <h1 class="appbar-title" id="inbox-title">Inbox</h1>
  </header>
  <ul class="list">
    <li><a class="list-item" href="#lunch"><span class="list-content"><span class="list-title">Lunch on Friday</span><span class="list-subtitle">Are we still on for noon?</span></span><span class="list-chevron" aria-hidden="true"></span></a></li>
  </ul>
</section>

<section class="screen" id="lunch" aria-labelledby="lunch-title">
  <header class="appbar">
    <div class="appbar-leading">
      <a class="btn btn-soft btn-circle screen-back" href="#inbox" aria-label="Inbox"><span class="icon" data-icon="back"></span></a>
    </div>
    <h1 class="appbar-title" id="lunch-title">Lunch on Friday</h1>
  </header>
  <p>Are we still on for noon? I booked a table by the window.</p>
</section>`,
  },
  search: {
    layout: "fill",
    html: `<form class="search" role="search">
  <span class="search-icon" data-icon="search"></span>
  <input class="search-input" type="search" name="q" placeholder="Search" aria-label="Search" />
  <button class="search-clear" type="reset" aria-label="Clear search"></button>
</form>`,
    states: { disabled: disabled("input") },
  },
  segmented: {
    html: `<fieldset class="segmented" aria-label="Show templates as">
  <label class="segmented-item"><input type="radio" name="view" value="grid" checked />Grid</label>
  <label class="segmented-item"><input type="radio" name="view" value="list" />List</label>
  <label class="segmented-item"><input type="radio" name="view" value="board" />Board</label>
</fieldset>`,
    states: { disabled: disabled("input[value=board]") },
  },
  select: {
    html: `<div class="field">
  <label class="field-label" for="country">Country</label>
  <select class="select" id="country" name="country">
    <option>Iran</option>
    <option>Germany</option>
    <option>Japan</option>
  </select>
</div>`,
    states: { disabled: disabled("select"), invalid: invalid("select"), required: set("select", "required") },
  },
  sheet: {
    phone: true,
    options: ["medium", "expanded"],
    hint: "Open the sheet, then drag it by the grabber.",
    html: `<button class="btn" type="button" command="show-modal" commandfor="share-sheet">Share</button>

<dialog id="share-sheet" class="sheet sheet-medium" aria-labelledby="share-title" closedby="any">
  <span class="sheet-grabber" aria-hidden="true"></span>
  <div class="sheet-header">
    <div>
      <button class="btn btn-soft btn-circle" type="button" command="close" commandfor="share-sheet" aria-label="Close"><span class="icon" data-icon="close"></span></button>
    </div>
    <h2 id="share-title" class="sheet-title">Share</h2>
  </div>
  <div class="sheet-body">
    <p>Anyone with the link can see this album.</p>
    <button class="btn btn-primary btn-block" type="button">Copy link</button>
  </div>
</dialog>`,
  },
  shell: {
    layout: "page",
    height: 480,
    html: `<div class="shell shell-inset">
  <nav class="sidebar sidebar-floating shell-sidebar" id="docs-sidebar" aria-label="Documentation" popover>
    <ul class="sidebar-menu">
      <li><a class="sidebar-item" href="#" aria-current="page"><span class="sidebar-label">Overview</span></a></li>
      <li><a class="sidebar-item" href="#"><span class="sidebar-label">Installation</span></a></li>
    </ul>
  </nav>

  <div class="shell-main">
    <header class="shell-header">
      <button class="btn btn-ghost btn-square shell-toggle" type="button" popovertarget="docs-sidebar" aria-label="Menu"><span class="icon" data-icon="menu"></span></button>
      <span>Overview</span>
    </header>
    <main>
      <h1>Overview</h1>
      <p>Your page content.</p>
    </main>
  </div>

  <aside class="shell-aside" aria-label="On this page">
    <a class="link" href="#">Install</a>
  </aside>
</div>`,
  },
  sidebar: {
    layout: "page",
    height: 480,
    html: `<nav class="sidebar sidebar-floating" id="app-sidebar" aria-label="Main">
  <div class="sidebar-header">
    <a class="sidebar-brand" href="#">
      <span class="icon" data-icon="leaf"></span>
      <span class="sidebar-label">Fern <small>Pro plan</small></span>
    </a>
    <button class="btn btn-ghost btn-square btn-sm sidebar-toggle" type="button" aria-label="Collapse sidebar"><span class="icon" data-icon="collapse"></span></button>
  </div>

  <a class="btn btn-primary sidebar-action" href="#">
    <span class="icon" data-icon="plus"></span>
    <span class="sidebar-label">New project</span>
  </a>

  <ul class="sidebar-menu">
    <li>
      <a class="sidebar-item" href="#" aria-current="page">
        <span class="icon" data-icon="grid"></span>
        <span class="sidebar-label">Templates</span>
      </a>
    </li>
    <li>
      <a class="sidebar-item" href="#">
        <span class="icon" data-icon="receipt"></span>
        <span class="sidebar-label">Billing</span>
        <span class="badge badge-outline badge-success badge-sm sidebar-badge">Trial</span>
      </a>
    </li>
  </ul>
</nav>`,
  },
  skeleton: {
    html: `<ul aria-busy="true" aria-label="Reviewers">
  <li aria-hidden="true">
    <span class="skeleton skeleton-circle"></span>
    <span class="skeleton">A reviewer's full name</span>
  </li>
  <li aria-hidden="true">
    <span class="skeleton skeleton-circle"></span>
    <span class="skeleton">Another reviewer</span>
  </li>
</ul>`,
    css: `[aria-label="Reviewers"] {
  display: grid;
  gap: 0.75rem;
  padding: 0;
  list-style: none;
}
[aria-label="Reviewers"] li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}`,
  },
  spinner: {
    html: `<div aria-busy="true">
  <span class="spinner" aria-hidden="true"></span>
  <span>Loading results</span>
</div>`,
  },
  "spinner-kinds": {
    // The six kinds side by side, the ring first; a row in each size; and two in buttons, where they take its color.
    hint: "The ring, then dots, bars, pulse, orbit and morph. Each takes the sizes and colors of the spinner.",
    html: `<div class="stack" aria-busy="true">
  <span class="visually-hidden">Loading</span>
  <span class="stack stack-horizontal"><span class="spinner" aria-hidden="true"></span><span class="spinner spinner-dots" aria-hidden="true"></span><span class="spinner spinner-bars" aria-hidden="true"></span><span class="spinner spinner-pulse" aria-hidden="true"></span><span class="spinner spinner-orbit" aria-hidden="true"></span><span class="spinner spinner-morph" aria-hidden="true"></span></span>
  <span class="stack stack-horizontal"><span class="spinner spinner-primary" aria-hidden="true"></span><span class="spinner spinner-dots spinner-primary" aria-hidden="true"></span><span class="spinner spinner-bars spinner-primary" aria-hidden="true"></span><span class="spinner spinner-pulse spinner-primary" aria-hidden="true"></span><span class="spinner spinner-orbit spinner-primary" aria-hidden="true"></span><span class="spinner spinner-morph spinner-primary" aria-hidden="true"></span></span>
  <span class="stack stack-horizontal">
    <button type="button" class="btn btn-primary"><span class="spinner spinner-dots btn-spinner" aria-hidden="true"></span><span>Sending</span></button>
    <button type="button" class="btn"><span class="spinner spinner-orbit btn-spinner" aria-hidden="true"></span><span>Saving</span></button>
  </span>
</div>`,
    kinds: {
      sizes: {
        title: "Sizes",
        about: "Every kind in every size, from xs to xl. The smallest still reads as its kind.",
        html: `<div class="stack" aria-hidden="true">
  <span class="stack stack-horizontal"><span class="spinner spinner-xs" aria-hidden="true"></span><span class="spinner spinner-dots spinner-xs" aria-hidden="true"></span><span class="spinner spinner-bars spinner-xs" aria-hidden="true"></span><span class="spinner spinner-pulse spinner-xs" aria-hidden="true"></span><span class="spinner spinner-orbit spinner-xs" aria-hidden="true"></span><span class="spinner spinner-morph spinner-xs" aria-hidden="true"></span></span>
  <span class="stack stack-horizontal"><span class="spinner spinner-sm" aria-hidden="true"></span><span class="spinner spinner-dots spinner-sm" aria-hidden="true"></span><span class="spinner spinner-bars spinner-sm" aria-hidden="true"></span><span class="spinner spinner-pulse spinner-sm" aria-hidden="true"></span><span class="spinner spinner-orbit spinner-sm" aria-hidden="true"></span><span class="spinner spinner-morph spinner-sm" aria-hidden="true"></span></span>
  <span class="stack stack-horizontal"><span class="spinner spinner-md" aria-hidden="true"></span><span class="spinner spinner-dots spinner-md" aria-hidden="true"></span><span class="spinner spinner-bars spinner-md" aria-hidden="true"></span><span class="spinner spinner-pulse spinner-md" aria-hidden="true"></span><span class="spinner spinner-orbit spinner-md" aria-hidden="true"></span><span class="spinner spinner-morph spinner-md" aria-hidden="true"></span></span>
  <span class="stack stack-horizontal"><span class="spinner spinner-lg" aria-hidden="true"></span><span class="spinner spinner-dots spinner-lg" aria-hidden="true"></span><span class="spinner spinner-bars spinner-lg" aria-hidden="true"></span><span class="spinner spinner-pulse spinner-lg" aria-hidden="true"></span><span class="spinner spinner-orbit spinner-lg" aria-hidden="true"></span><span class="spinner spinner-morph spinner-lg" aria-hidden="true"></span></span>
  <span class="stack stack-horizontal"><span class="spinner spinner-xl" aria-hidden="true"></span><span class="spinner spinner-dots spinner-xl" aria-hidden="true"></span><span class="spinner spinner-bars spinner-xl" aria-hidden="true"></span><span class="spinner spinner-pulse spinner-xl" aria-hidden="true"></span><span class="spinner spinner-orbit spinner-xl" aria-hidden="true"></span><span class="spinner spinner-morph spinner-xl" aria-hidden="true"></span></span>
</div>`,
      },
    },
  },
  stack: {
    layout: "fill",
    hint: "Pick horizontal for a row. The spacer pushes Save to the far end.",
    html: `<div class="stack stack-horizontal">
  <button type="button" class="btn btn-sm">Cancel</button>
  <span class="stack-spacer"></span>
  <button type="button" class="btn btn-sm">Save draft</button>
  <button type="button" class="btn btn-primary btn-sm">Save</button>
</div>`,
  },
  stat: {
    layout: "fill",
    hint: "Make the frame narrow: the figures wrap, and the lines stay between them.",
    html: `<dl class="stat">
  <div>
    <dt>Revenue</dt>
    <dd>$10,980</dd>
    <dd>Up 11% from last week</dd>
  </div>
  <div>
    <dt>Orders</dt>
    <dd>412</dd>
    <dd>Up 6% from last week</dd>
  </div>
  <div>
    <dt>Rating</dt>
    <dd>4.8<small> / 5</small></dd>
    <dd>1,204 reviews</dd>
  </div>
</dl>`,
  },
  status: {
    hint: "Each status has its own shape as well as its color: a full dot, a bar, a crescent, and a ring. Beside a word, and on the edge of an avatar.",
    html: `<div role="group" aria-label="Team">
  <span class="indicator indicator-circle indicator-bottom">
    <span class="avatar" role="img" aria-label="Sara Ahmadi, online">SA</span>
    <span class="indicator-item status status-online" aria-hidden="true"></span>
  </span>
  <span class="indicator indicator-circle indicator-bottom">
    <span class="avatar" role="img" aria-label="Arash Karimi, busy">AK</span>
    <span class="indicator-item status status-busy" aria-hidden="true"></span>
  </span>
  <span class="indicator indicator-circle indicator-bottom">
    <span class="avatar" role="img" aria-label="Mina Rahimi, away">MR</span>
    <span class="indicator-item status status-away" aria-hidden="true"></span>
  </span>
  <span class="indicator indicator-circle indicator-bottom">
    <span class="avatar" role="img" aria-label="Nima Jafari, offline">NJ</span>
    <span class="indicator-item status status-offline" aria-hidden="true"></span>
  </span>
</div>

<ul aria-label="Team">
  <li>Sara Ahmadi <span><span class="status status-online" aria-hidden="true"></span> Online</span></li>
  <li>Arash Karimi <span><span class="status status-busy" aria-hidden="true"></span> Busy</span></li>
  <li>Mina Rahimi <span><span class="status status-away" aria-hidden="true"></span> Away</span></li>
  <li>Nima Jafari <span><span class="status status-offline" aria-hidden="true"></span> Offline</span></li>
</ul>`,
    css: `div[aria-label="Team"] {
  display: flex;
  gap: var(--ab-gap-group);
}
ul[aria-label="Team"] {
  display: grid;
  text-shadow: var(--ab-text-halo, none);
  gap: var(--ab-gap-related);
  margin: 0;
  padding: 0;
  list-style: none;
}
ul[aria-label="Team"] li {
  display: flex;
  justify-content: space-between;
  gap: var(--ab-gap-group);
  min-inline-size: 14rem;
}
ul[aria-label="Team"] li > span {
  color: var(--ab-text-bare-muted, var(--ab-color-muted));
}`,
    kinds: {
      label: {
        title: "With words",
        about:
          "The dot and its words as one: a title, and a second line if it needs one. The dot stands on the middle of the first line's letters.",
        html: `<div class="g-status-col">
  <span class="status-label"><span class="status status-online" aria-hidden="true"></span><span class="status-title">Online</span></span>
  <span class="status-label"><span class="status status-busy" aria-hidden="true"></span><span class="status-title">In a meeting</span><span class="status-note">Until 15:00</span></span>
  <span class="status-label"><span class="status status-away" aria-hidden="true"></span><span class="status-title">Away</span><span class="status-note">Back in 20 minutes</span></span>
  <span class="status-label"><span class="status status-offline" aria-hidden="true"></span><span class="status-title">Offline</span><span class="status-note">Last seen yesterday</span></span>
</div>`,
        css: `.g-status-col {
  display: grid;
  justify-items: start;
  gap: var(--ab-gap-group);
}
.g-status-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ab-gap-group);
}`,
      },
      pill: {
        title: "As a pill",
        about:
          "The label on a soft capsule. As a button it is a target of its own, with the focus ring. Press the third one: its status changes, its color flows and it pings once.",
        html: `<div class="g-status-row">
  <span class="status-label status-pill"><span class="status status-online" aria-hidden="true"></span><span class="status-title">Online</span></span>
  <span class="status-label status-pill"><span class="status status-busy" aria-hidden="true"></span><span class="status-title">Busy</span></span>
  <button type="button" class="status-label status-pill" data-g-status-cycle aria-describedby="status-cycle-hint"><span class="status status-online" aria-hidden="true"></span><span class="status-title">Online</span></button>
  <span class="visually-hidden" id="status-cycle-hint">Press to change the status</span>
  <a class="status-label status-pill" href="#"><span class="status status-success status-ping" aria-hidden="true"></span><span class="status-title">All systems normal</span></a>
</div>`,
        css: `.g-status-col {
  display: grid;
  justify-items: start;
  gap: var(--ab-gap-group);
}
.g-status-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ab-gap-group);
}`,
      },
      colors: {
        title: "Colors and sizes",
        about:
          "A color of its own is a full dot, so it says what it means in words. Sizes go with the text around them.",
        html: `<div class="g-status-col">
  <div class="g-status-row">
    <span class="status-label"><span class="status status-neutral" aria-hidden="true"></span><span>Neutral</span></span>
    <span class="status-label"><span class="status status-primary" aria-hidden="true"></span><span>Primary</span></span>
    <span class="status-label"><span class="status status-secondary" aria-hidden="true"></span><span>Secondary</span></span>
    <span class="status-label"><span class="status status-accent" aria-hidden="true"></span><span>Accent</span></span>
    <span class="status-label"><span class="status status-info" aria-hidden="true"></span><span>Info</span></span>
    <span class="status-label"><span class="status status-success" aria-hidden="true"></span><span>Success</span></span>
    <span class="status-label"><span class="status status-warning" aria-hidden="true"></span><span>Warning</span></span>
    <span class="status-label"><span class="status status-error" aria-hidden="true"></span><span>Error</span></span>
  </div>
  <div class="g-status-row">
    <span class="status-label"><span class="status status-online status-xs" aria-hidden="true"></span><span>xs</span></span>
    <span class="status-label"><span class="status status-online status-sm" aria-hidden="true"></span><span>sm</span></span>
    <span class="status-label"><span class="status status-online status-md" aria-hidden="true"></span><span>md</span></span>
    <span class="status-label"><span class="status status-online status-lg" aria-hidden="true"></span><span>lg</span></span>
    <span class="status-label"><span class="status status-online status-xl" aria-hidden="true"></span><span>xl</span></span>
  </div>
</div>`,
        css: `.g-status-col {
  display: grid;
  justify-items: start;
  gap: var(--ab-gap-group);
}
.g-status-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ab-gap-group);
}`,
      },
    },
  },
  "status-motion": {
    hint: "Ping, pulse, bounce, blink and live, each in its own time. With reduced motion each stands still in a look of its own.",
    html: `<div class="stack">
  <span class="status-label"><span class="status status-online status-ping" aria-hidden="true"></span><span class="status-title">Ping</span><span class="status-note">A ring goes out</span></span>
  <span class="status-label"><span class="status status-info status-pulse" aria-hidden="true"></span><span class="status-title">Pulse</span><span class="status-note">It breathes</span></span>
  <span class="status-label"><span class="status status-warning status-bounce" aria-hidden="true"></span><span class="status-title">Bounce</span><span class="status-note">It hops</span></span>
  <span class="status-label"><span class="status status-error status-blink" aria-hidden="true"></span><span class="status-title">Blink</span><span class="status-note">It dims, slowly</span></span>
  <span class="status-label"><span class="status status-error status-live" aria-hidden="true"></span><span class="status-title">Live</span><span class="status-note">Three bars that move</span></span>
</div>`,
  },
  steps: {
    layout: "fill",
    html: `<ol class="steps" aria-label="Checkout">
  <li>Cart</li>
  <li>Shipping</li>
  <li aria-current="step">Payment</li>
  <li>Review</li>
</ol>`,
  },
  stepper: {
    html: `<div class="stepper">
  <button type="button" class="stepper-button" tabindex="-1" aria-label="Fewer tickets">−</button>
  <input class="stepper-input" type="number" name="tickets" value="2" min="1" max="10" aria-label="Tickets" />
  <button type="button" class="stepper-button" tabindex="-1" aria-label="More tickets">+</button>
</div>`,
    states: { disabled: disabled("input") },
    kinds: {
      unit: {
        title: "With a unit",
        about:
          "A unit after the value, such as kg, inside the capsule. Hold a button and it keeps stepping, faster the longer you hold.",
        hint: "Hold + or −.",
        html: `<div class="stepper">
  <button type="button" class="stepper-button" tabindex="-1" aria-label="Less weight">−</button>
  <input class="stepper-input" type="number" name="weight" value="72.5" min="30" max="200" step="0.5" aria-label="Weight" />
  <span class="stepper-unit">kg</span>
  <button type="button" class="stepper-button" tabindex="-1" aria-label="More weight">+</button>
</div>`,
        states: { disabled: disabled("input") },
      },
    },
  },
  swap: {
    hint: "Press each one, twice quickly too. The sun and the moon switch the theme of this side; the menu opens and closes; Follow is a checkbox.",
    height: 280,
    html: `<div role="group" aria-label="Swaps">
  <label class="btn btn-circle btn-ghost">
    <input type="checkbox" data-theme-switch aria-label="Dark theme" />
    <span class="swap swap-theme" aria-hidden="true"><span data-icon="sun"></span><span data-icon="moon"></span></span>
  </label>
  <div class="dropdown">
    <button type="button" class="btn btn-circle btn-ghost" popovertarget="swap-menu" aria-haspopup="menu" aria-label="Menu">
      <span class="swap" aria-hidden="true"><span data-icon="menu"></span><span data-icon="close"></span></span>
    </button>
    <div class="dropdown-menu" popover id="swap-menu" role="menu" aria-label="Menu">
      <ul class="menu" role="none">
        <li role="none"><button type="button" class="menu-item" role="menuitem">Profile</button></li>
        <li role="none"><button type="button" class="menu-item" role="menuitem">Settings</button></li>
      </ul>
    </div>
  </div>
  <label class="btn btn-primary">
    <input type="checkbox" aria-label="Follow" />
    <span class="swap" aria-hidden="true"><span>Follow</span><span>Following</span></span>
  </label>
</div>`,
    css: `[aria-label="Swaps"] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ab-gap-related);
}`,
  },
  swipe: {
    phone: true,
    layout: "fill",
    hint: "Swipe the message sideways, or press Tab to reach its buttons.",
    html: `<ul class="list" aria-label="Inbox">
  <li class="swipe">
    <a class="list-item" href="#">
      <span class="list-content">
        <span class="list-title">Lunch on Friday</span>
        <span class="list-subtitle">Are we still on for noon?</span>
      </span>
    </a>
    <div class="swipe-actions">
      <button class="btn btn-warning" type="button">Flag</button>
      <button class="btn btn-error" type="button">Delete</button>
    </div>
  </li>
  <li class="swipe">
    <a class="list-item" href="#">
      <span class="list-content">
        <span class="list-title">Your order is on its way</span>
        <span class="list-subtitle">It arrives on Tuesday.</span>
      </span>
    </a>
    <div class="swipe-actions">
      <button class="btn btn-warning" type="button">Flag</button>
      <button class="btn btn-error" type="button">Delete</button>
    </div>
  </li>
</ul>`,
  },
  tabbar: {
    phone: true,
    layout: "page",
    options: ["fixed", "minimized"],
    hint: "Scroll down to shrink the bar, and up to bring it back.",
    html: `${SCROLL}

<div class="tabbar-dock tabbar-fixed" data-minimize="scroll">
  <nav class="tabbar" aria-label="Main">
    <a class="tabbar-item" href="#" aria-current="page">
      <span class="icon" data-icon="home"></span>
      <span class="tabbar-label">Home</span>
    </a>
    <a class="tabbar-item" href="#">
      <span class="icon" data-icon="library"></span>
      <span class="tabbar-label">Library</span>
      <span class="indicator-item tabbar-badge">3</span>
    </a>
    <a class="tabbar-item" href="#">
      <span class="icon" data-icon="radio"></span>
      <span class="tabbar-label">Radio</span>
    </a>
  </nav>
  <a class="tabbar-search" href="#" aria-label="Search"><span data-icon="search"></span></a>
</div>`,
  },
  "data-table": {
    layout: "fill",
    height: 520,
    html: `<section class="data-table data-table-resize" aria-labelledby="orders">
  <header class="data-table-bar">
    <h3 class="data-table-title" id="orders">Orders</h3>
    <div class="data-table-actions"><button type="button" class="btn btn-soft btn-sm">New order</button></div>
  </header>
  <div class="data-table-bar data-table-selection" role="group" aria-label="Selected orders" hidden>
    <p class="data-table-count"><span>0</span> selected</p>
    <button type="button" class="btn btn-ghost btn-sm data-table-clear">Clear</button>
    <div class="data-table-actions">
      <button type="button" class="btn btn-ghost btn-sm">Archive</button>
      <button type="button" class="btn btn-primary btn-sm">Mark paid</button>
    </div>
  </div>
  <div class="data-table-tools" hidden>
    <form class="search search-sm" role="search">
      <span class="search-icon" data-icon="search"></span>
      <input class="search-input" type="search" placeholder="Search orders" aria-label="Search orders" />
      <button class="search-clear" type="reset" aria-label="Clear search"></button>
    </form>
    <select class="select select-sm" data-column="status" aria-label="Status">
      <option value="">Any status</option>
      <option>Paid</option>
      <option>Waiting</option>
      <option>Late</option>
    </select>
    <div class="data-table-actions">
      <div class="dropdown">
        <button type="button" class="btn btn-ghost btn-sm" popovertarget="orders-columns" aria-haspopup="menu">Columns</button>
        <div class="dropdown-menu data-table-columns" popover id="orders-columns" role="menu" aria-label="Columns"></div>
      </div>
    </div>
  </div>
  <div class="table-scroll" role="group" aria-labelledby="orders" tabindex="0">
    <table class="table">
      <thead>
        <tr>
          <th scope="col" class="data-table-select"><input class="checkbox" type="checkbox" aria-label="All orders" /></th>
          <td class="data-table-open"></td>
          <th scope="col" data-sort="number"><button type="button" class="data-table-sort">Order</button></th>
          <th scope="col"><button type="button" class="data-table-sort">Customer</button></th>
          <th scope="col" data-sort="date" data-from="sm"><button type="button" class="data-table-sort">Date</button></th>
          <th scope="col" data-column="status"><button type="button" class="data-table-sort">Status</button></th>
          <th scope="col" data-sort="number" class="data-table-end"><button type="button" class="data-table-sort">Total</button></th>
          <th scope="col" class="data-table-fit"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>${ORDERS}
      </tbody>
    </table>
  </div>
  <div class="empty-state data-table-none" hidden>
    <span class="empty-state-icon" data-icon="search-thin"></span>
    <h4 class="empty-state-title">No orders found</h4>
    <p>Try other words, or show every status.</p>
    <div class="empty-state-actions"><button type="button" class="btn btn-soft btn-sm data-table-reset">Show all orders</button></div>
  </div>
  <div class="empty-state data-table-empty" hidden>
    <span class="empty-state-icon" data-icon="receipt"></span>
    <h4 class="empty-state-title">No orders yet</h4>
    <p>Orders show up here as soon as someone buys.</p>
  </div>
  <div class="data-table-foot" hidden>
    <p class="data-table-range"><span></span> of <span></span></p>
    <label>Rows <select class="select select-sm data-table-size"><option>5</option><option>10</option></select></label>
    <nav class="pagination pagination-sm" aria-label="Pages of orders">
      <ul>
        <li><button type="button" data-page="previous" aria-label="Previous page"><span class="icon" data-icon="back"></span></button></li>
        <li><button type="button" data-page="next" aria-label="Next page"><span class="icon" data-icon="chevron-forward"></span></button></li>
      </ul>
    </nav>
  </div>
</section>`,
    states: {
      "two rows chosen": (root) => {
        for (const box of [...root.querySelectorAll<HTMLInputElement>("tbody input")].slice(1, 3))
          box.setAttribute("checked", "");
      },
      "a row open": (root) => {
        root.querySelector(".data-table-toggle")!.setAttribute("aria-expanded", "true");
        root.querySelector<HTMLElement>(".data-table-details")!.hidden = false;
      },
      "in groups": (root) => {
        const body = root.querySelector("tbody")!;
        root.querySelector(".data-table-size option")!.textContent = "10";
        for (const [status, sum] of [
          ["Paid", "$2,395.25"],
          ["Waiting", "$99.25"],
          ["Late", "$469.00"],
        ] as const) {
          const group = document.createElement("tbody");
          group.innerHTML = `<tr class="data-table-group"><th scope="rowgroup" colspan="8"><span>${status}</span></th></tr>`;
          for (const row of [...body.children].filter((each) => each.querySelector(`[data-value="${status}"]`)))
            group.append(...[row, row.nextElementSibling].filter((each) => each !== null));
          group.insertAdjacentHTML(
            "beforeend",
            `<tr class="data-table-subtotal"><td class="data-table-select"></td><td class="data-table-open"></td><th scope="row">Together</th><td></td><td></td><td></td><td class="data-table-end">${sum}</td><td class="data-table-fit"></td></tr>`,
          );
          body.before(group);
        }
        body.remove();
      },
      loading: (root) => {
        root.querySelector(".data-table")!.setAttribute("aria-busy", "true");
        root.querySelector("tbody")!.replaceChildren();
      },
      empty: (root) => {
        root.querySelector("tbody")!.replaceChildren();
      },
    },
  },
  table: {
    layout: "fill",
    html: `<div class="table-scroll" role="region" aria-label="Invoices" tabindex="0">
  <table class="table">
    <caption>Invoices, last 30 days</caption>
    <thead>
      <tr><th scope="col">Number</th><th scope="col">Customer</th><th scope="col">Amount</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">1042</th><td>Northwind</td><td>120.00</td></tr>
      <tr><th scope="row">1043</th><td>Contoso</td><td>80.50</td></tr>
      <tr><th scope="row">1044</th><td>Fabrikam</td><td>2,310.00</td></tr>
    </tbody>
  </table>
</div>`,
    states: { "selected row": set("tbody tr:nth-child(2)", "aria-selected", "true") },
  },
  tabs: {
    layout: "fill",
    html: `<div class="tabs">
  <div class="tabs-list" role="tablist" aria-label="Account">
    <button type="button" class="tab" role="tab" id="tab-profile" aria-controls="panel-profile" aria-selected="true">Profile</button>
    <button type="button" class="tab" role="tab" id="tab-security" aria-controls="panel-security" aria-selected="false">Security</button>
    <button type="button" class="tab" role="tab" id="tab-billing" aria-controls="panel-billing" aria-selected="false">Billing</button>
  </div>
  <div class="tabs-panel" role="tabpanel" id="panel-profile" aria-labelledby="tab-profile">Your name and photo.</div>
  <div class="tabs-panel" role="tabpanel" id="panel-security" aria-labelledby="tab-security" hidden>Your password and passkeys.</div>
  <div class="tabs-panel" role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" hidden>Your plan and invoices.</div>
</div>`,
    states: {
      vertical: set(".tabs-list", "aria-orientation", "vertical"),
      "disabled tab": disabled("#tab-billing"),
    },
  },
  textarea: {
    layout: "fill",
    html: `<div class="field">
  <label class="field-label" for="message">Message</label>
  <textarea class="textarea" id="message" name="message" rows="3"></textarea>
</div>`,
    states: {
      disabled: disabled("textarea"),
      readonly: set("textarea", "readonly"),
      invalid: invalid("textarea"),
      required: set("textarea", "required"),
    },
  },
  tile: {
    hint: "Press a tile. With a radio button inside, a tile is a choice and the chosen one gets a ring.",
    html: `<nav class="tile-group" aria-label="Subjects">
  <a class="tile" href="#"><span class="tile-media" aria-hidden="true"><span data-icon="radio"></span></span><span class="tile-label">Music</span></a>
  <a class="tile" href="#"><span class="tile-media" aria-hidden="true"><span data-icon="leaf"></span></span><span class="tile-label">Garden</span></a>
  <a class="tile" href="#"><span class="tile-media" aria-hidden="true"><span data-icon="sparkle"></span></span><span class="tile-label">Space</span></a>
</nav>`,
    states: {
      chosen: set(".tile:first-child", "aria-current", "page"),
      disabled: set(".tile", "aria-disabled", "true"),
    },
  },
  timeline: {
    layout: "fill",
    hint: "Move aria-current to another event: the ones after it turn hollow, with a dashed line.",
    html: `<ol class="timeline">
  <li>
    <time datetime="2026-07-01">July 1</time>
    <strong>Notes written</strong>
    <p>Mina wrote the first draft.</p>
  </li>
  <li>
    <time datetime="2026-07-02">July 2</time>
    <strong>Preview shared</strong>
    <p>The whole team can open it.</p>
  </li>
  <li aria-current="time">
    <time datetime="2026-07-03">July 3</time>
    <strong>In review</strong>
  </li>
  <li>
    <time datetime="2026-07-08">July 8</time>
    <strong>Publish</strong>
  </li>
</ol>`,
  },
  toast: {
    hint: "This is the markup the toast script writes. createToaster() from @abgin/ui/toast shows and hides it for you.",
    html: `<div class="toast toast-success" dir="auto">
  <div class="toast-body"><strong>Saved</strong><p>The draft is saved.</p></div>
  <button type="button" class="btn btn-ghost btn-square btn-sm" aria-label="Dismiss">×</button>
</div>`,
    kinds: {
      live: {
        title: "Shown by buttons",
        about:
          "Each button shows a real toast, in the corner of the page, in the theme of its side. Point at one or give it the focus: it waits.",
        html: `<div class="stack stack-horizontal">
  <button type="button" class="btn" data-g-toast="success" data-g-title="Saved" data-g-message="The draft is saved.">Save</button>
  <button type="button" class="btn" data-g-toast="error" data-g-title="Not sent" data-g-message="Check your connection and try again." data-g-action="Retry">Send</button>
  <button type="button" class="btn" data-g-toast="neutral" data-g-message="Photo moved to Trash." data-g-action="Undo">Delete photo</button>
</div>`,
      },
    },
  },
  toggle: {
    layout: "fill",
    html: `<label class="field-inline">
  <input class="toggle" type="checkbox" role="switch" switch name="mail" />
  <span class="field-label">Mail me</span>
</label>`,
    states: { checked: set("input", "checked"), disabled: disabled("input"), invalid: invalid("input") },
    kinds: {
      icons: {
        title: "With marks",
        layout: "fill",
        about:
          "A cross when off and a check when on, in the knob, or two characters of your own, such as a sun and a moon.",
        html: `<label class="field-inline">
  <input class="toggle toggle-icons" type="checkbox" role="switch" switch name="wifi" checked />
  <span class="field-label">Wi-Fi</span>
</label>
<label class="field-inline">
  <input class="toggle toggle-icons dark-mode" type="checkbox" role="switch" switch name="dark" />
  <span class="field-label">Dark</span>
</label>`,
        css: `.dark-mode {
  --ab-toggle-icon-off: "☀";
  --ab-toggle-icon-on: "☾";
}`,
        states: { checked: set("input", "checked"), disabled: disabled("input") },
      },
    },
  },
  toolbar: {
    html: `<div class="toolbar" role="toolbar" aria-label="Formatting">
  <div role="group" aria-label="Style">
    <button type="button" class="btn btn-ghost btn-square" aria-pressed="true" aria-label="Bold"><b>B</b></button>
    <button type="button" class="btn btn-ghost btn-square" aria-pressed="false" aria-label="Italic"><i>I</i></button>
  </div>
  <div role="separator" aria-orientation="vertical"></div>
  <button type="button" class="btn btn-ghost">Link</button>
  <button type="button" class="btn btn-ghost" disabled>Undo</button>
</div>`,
    states: { vertical: set(".toolbar", "aria-orientation", "vertical") },
  },
  tooltip: {
    height: 200,
    hint: "Point at the button, or move the focus to it.",
    html: `<button type="button" class="btn" aria-describedby="save-tip">Save</button>
<span class="tooltip" role="tooltip" popover="manual" id="save-tip">Saves the document (Ctrl+S)</span>`,
  },
  tree: {
    layout: "fill",
    options: ["lines"],
    hint: "Open and close the folders. Tab into the tree, then use the arrow keys, or type the first letters of a name.",
    css: `.tree {
  max-inline-size: 18rem;
}`,
    html: `<ul class="tree" aria-label="Project">
  <li>
    <details open>
      <summary class="tree-item">src</summary>
      <ul>
        <li>
          <details open>
            <summary class="tree-item">components</summary>
            <ul>
              <li><button type="button" class="tree-item">button.ts</button></li>
              <li><button type="button" class="tree-item" aria-current="true">card.ts</button></li>
              <li><button type="button" class="tree-item">dialog.ts</button></li>
            </ul>
          </details>
        </li>
        <li>
          <details>
            <summary class="tree-item">styles</summary>
            <ul>
              <li><button type="button" class="tree-item">base.css</button></li>
            </ul>
          </details>
        </li>
        <li><button type="button" class="tree-item">main.ts</button></li>
      </ul>
    </details>
  </li>
  <li><button type="button" class="tree-item">README.md</button></li>
</ul>`,
  },
};
