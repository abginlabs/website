// Icons of the examples. A page marks where an icon goes with <span data-icon="name">, and this draws the SVG
// there, so the pages need no inline SVG. Use any icon set the same way: Abgin styles the element, not the set.

interface IconShape {
  readonly viewBox: string;
  readonly fill: string | null;
  readonly body: string;
}

const ICONS: Readonly<Record<string, IconShape>> = {
  plus: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />',
  },
  "chevron-forward": {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  bell: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15L6 17ZM10 21h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  check: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />',
  },
  back: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />',
  },
  search: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l4 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />',
  },
  clear: {
    viewBox: "0 0 24 24",
    fill: null,
    body: '<circle cx="12" cy="12" r="10" fill="currentColor" /> <path d="M9 9l6 6M15 9l-6 6" stroke="var(--ab-color-base-100)" stroke-width="1.75" stroke-linecap="round" />',
  },
  airplane: {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    body: '<path d="M3 13.5l7-2V5.5a2 2 0 0 1 4 0v6l7 2v2l-7-1.5V18l2 1.5V21l-4-1-4 1v-1.5l2-1.5v-4l-7 1.5z" />',
  },
  wifi: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />',
  },
  bluetooth: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M7 7l10 10-5 4V3l5 4L7 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />',
  },
  "bell-bold": {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />',
  },
  moon: {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    body: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />',
  },
  gear: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.8-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.2 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.8 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.8H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />',
  },
  lock: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />',
  },
  close: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />',
  },
  done: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />',
  },
  collapse: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M18 17l-5-5 5-5M11 17l-5-5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  "plus-round": {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  grid: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  video: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M4 6h12v12H4zM16 10l4-2v8l-4-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  folder: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M3 7h7l2 2h9v10H3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  "bell-round": {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  people: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  card: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M3 6h18v12H3zM3 10h18M7 15h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  receipt: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  menu: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />',
  },
  share: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M12 15V4M8 8l4-4 4 4M6 12v7h12v-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  more: {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    body: '<circle cx="6" cy="12" r="1.5" /> <circle cx="12" cy="12" r="1.5" /> <circle cx="18" cy="12" r="1.5" />',
  },
  home: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  radio: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M7 7a7 7 0 0 0 0 10M17 7a7 7 0 0 1 0 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  library: {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M5 4h4v16H5zM11 4h4v16h-4zM17 5l3 1-3 14-3-1z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  "search-thin": {
    viewBox: "0 0 24 24",
    fill: "none",
    body: '<path d="M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />',
  },
};

const SVG = "http://www.w3.org/2000/svg";

/** Replaces every [data-icon] placeholder in `root` with its SVG, keeping its classes. */
export function drawIcons(root: ParentNode = document): void {
  for (const slot of root.querySelectorAll<HTMLElement>("[data-icon]")) {
    const shape = ICONS[slot.dataset["icon"] ?? ""];
    if (!shape) continue;
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", shape.viewBox);
    if (shape.fill) svg.setAttribute("fill", shape.fill);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    if (slot.className) svg.setAttribute("class", slot.className);
    svg.innerHTML = shape.body;
    slot.replaceWith(svg);
  }
}
