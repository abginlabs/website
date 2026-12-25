// What people can change in Abgin's own parts, said once for all widgets: a badge is the same badge in every one. A
// widget made of these parts says nothing about them in its file of @abgin/widgets/about.

import type { Setting } from "@abgin/widgets/about";

const ROLES = {
  Main: "primary",
  Second: "secondary",
  Accent: "accent",
  Neutral: "neutral",
  Info: "info",
  Good: "success",
  Warning: "warning",
  Bad: "error",
} as const;
const color = (part: string, label = "Color"): Setting => ({
  label,
  as: "choice",
  class: {
    "As the page": "",
    ...Object.fromEntries(Object.entries(ROLES).map(([name, role]) => [name, `${part}-${role}`])),
  },
  page: true,
});

export interface Part {
  readonly match: string;
  readonly options: readonly Setting[];
}
export const PARTS: readonly Part[] = [
  {
    match: ".badge",
    options: [
      color("badge"),
      {
        label: "Look",
        as: "choice",
        class: { Filled: "", Soft: "badge-soft", Outline: "badge-outline" },
        page: true,
      },
    ],
  },
  {
    match: ".avatar",
    options: [color("avatar"), { label: "Square", as: "switch", has: "avatar-square" }],
  },
  {
    match: ".status",
    options: [
      {
        label: "State",
        as: "choice",
        class: {
          Works: "status-online",
          Slow: "status-away",
          Down: "status-busy",
          Off: "status-offline",
        },
      },
    ],
  },
  {
    match: ".meter",
    options: [
      { label: "How full", as: "share", attr: "value", mirror: "--ab-meter-value" },
      {
        label: "Color",
        as: "color",
        set: "--ab-meter-color",
        page: true,
        unless: "[style*='--ab-rings-color']",
      },
      {
        label: "Thickness of the ring",
        as: "length",
        set: "--ab-meter-thickness",
        min: 0.1,
        max: 2,
        step: 0.05,
        when: ".meter-circle",
      },
      {
        label: "Thickness of the bar",
        as: "length",
        set: "--ab-meter-size",
        min: 0.1,
        max: 1,
        step: 0.05,
        when: ":not(.meter-circle)",
      },
    ],
  },
  {
    match: ".progress",
    options: [
      { label: "How far", as: "share", attr: "value" },
      { label: "Color", as: "color", set: "--ab-progress-color", page: true },
    ],
  },
  {
    match: ".checkbox",
    options: [{ label: "Done", as: "switch", attr: "checked" }, color("checkbox")],
  },
  { match: ".toggle", options: [{ label: "On", as: "switch", attr: "checked" }, color("toggle")] },
  { match: ".timeline > li", options: [color("timeline")] },
  {
    match: ".tile",
    options: [
      color("tile"),
      {
        label: "Look",
        as: "choice",
        class: { Filled: "", Soft: "tile-soft", Outline: "tile-outline" },
        page: true,
      },
    ],
  },
  {
    match: ".btn",
    options: [
      {
        label: "Look",
        as: "choice",
        class: {
          "Main, filled": "btn-primary",
          Soft: "btn-soft",
          Outline: "btn-outline",
          Quiet: "btn-ghost",
        },
      },
      { label: "Name for a screen reader", as: "text", attr: "aria-label", when: "[aria-label]" },
    ],
  },
  { match: ".indicator-item", options: [color("indicator", "Color of the dot")] },
  {
    match: ".steps",
    options: [{ label: "Color of the steps", as: "color", set: "--ab-steps-color" }],
  },
  {
    match: ".steps > li",
    options: [
      { label: "It is here now", as: "switch", attr: "aria-current", value: "step", one: true },
    ],
  },
  {
    match: ".calendar",
    options: [{ label: "Color of today", as: "color", set: "--ab-calendar-color", page: true }],
  },
  {
    match: ".countdown",
    options: [
      { label: "Counts to", as: "moment", attr: "data-countdown-to" },
      { label: "Goes on after zero", as: "switch", attr: "data-countdown-after", value: "up" },
    ],
  },
  {
    match: ".chart",
    options: [
      { label: "Names and numbers", as: "series", when: "[data-values]:not([data-columns])" },
      { label: "Numbers", as: "grid", when: "[data-columns]" },
      { label: "Numbers are", as: "format", attr: "data-format", when: "[data-values]" },
      {
        label: "The strong bar",
        as: "choice",
        attr: "data-current",
        values: { "The last one": "last", None: null },
        when: "[data-values].chart-bars",
      },
      {
        label: "Line of the average",
        as: "switch",
        attr: "data-average",
        value: "Average",
        when: "[data-values]:is(.chart-bars, .chart-line):not(.chart-plain, .chart-sm, .chart-xs)",
      },
      {
        label: "A number on each bar",
        as: "switch",
        has: "chart-values",
        when: "[data-values].chart-bars",
      },
      {
        label: "Lowest number of the scale",
        as: "text",
        attr: "data-min",
        when: "[data-values]:is(.chart-bars, .chart-line)",
      },
      {
        label: "Highest number of the scale",
        as: "text",
        attr: "data-max",
        when: "[data-values]:is(.chart-bars, .chart-line)",
      },
      { label: "Color", as: "color", set: "--ab-chart-color", when: "[data-values]" },
      {
        label: "Width of a bar",
        as: "length",
        set: "--ab-chart-bar",
        min: 0.25,
        max: 4,
        when: "[data-values].chart-bars",
      },
      {
        label: "Thickness of the line",
        as: "number",
        set: "--ab-chart-line",
        min: 1,
        max: 6,
        step: 0.5,
        unit: "px",
        auto: 2,
        when: ".chart-line",
      },
      {
        label: "Thickness of the bar",
        as: "length",
        set: "--ab-chart-thickness",
        min: 0.5,
        max: 4,
        when: ".chart-split",
      },
      {
        label: "Corners",
        as: "length",
        set: "--ab-chart-radius",
        min: 0,
        max: 1.25,
        when: "[data-values]:not(.chart-line)",
      },
    ],
  },
  {
    match: "[role='img'][aria-label]",
    options: [{ label: "What it shows, for a screen reader", as: "text", attr: "aria-label" }],
  },
  {
    match: ".widget-cover, .widget-picture",
    options: [{ label: "The part that always shows", as: "focus", set: "object-position" }],
  },
];

/** How a part is called when the widget has no better name for it. The first that fits wins. */
export const NAMES: Readonly<Record<string, string>> = {
  ".widget-title": "Title",
  ".widget-value": "Value",
  ".badge": "Badge",
  ".widget-note": "Note",
  ".widget-text": "Text",
  ".avatar": "Initials",
  ".btn": "Button",
  ".list-title": "Title",
  ".list-subtitle": "Second line",
  ".list-trailing": "At the end",
  ".tile-label": "Name",
  ".countdown-label": "Word",
  time: "Time",
  strong: "Text",
  small: "Second line",
  b: "Number",
  span: "Name",
  li: "Text",
};

/** What people may leave out. A widget adds its own with `show`. */
export const SHOW: Readonly<Record<string, string>> = {
  ".widget-value": "Value",
  ".widget-note": "Note",
  ".widget-note .badge": "Badge",
  ".list-leading": "Faces",
  ".list-subtitle": "Second line",
  ".timeline-icon": "Icons",
  ".timeline time": "Times",
  "li small": "Second line",
  ".steps": "Steps",
  ".indicator-item": "Dots",
  ".countdown-unit[data-unit='days']": "Days",
  ".countdown-unit[data-unit='hours']": "Hours",
  ".countdown-unit[data-unit='minutes']": "Minutes",
  ".countdown-unit[data-unit='seconds']": "Seconds",
};

export interface List {
  readonly match: string;
  readonly one: string;
  readonly many: string;
  /** The rows that the file of a widget speaks of. */
  readonly own?: boolean;
  /** As many as there are parts of the picture, in the same order. */
  readonly fixed?: boolean;
}
/** Things that people add to, take from and put in order. */
export const LISTS: readonly List[] = [
  { match: ".widget-rows, .steps", one: "row", many: "Rows", own: true },
  { match: ".widget-week", one: "day", many: "Days", own: true },
  { match: ".chart-legend", one: "name", many: "Names", fixed: true },
  { match: "ul, ol", one: "row", many: "Rows" },
  { match: ".avatar-group", one: "face", many: "Faces in small" },
  { match: ".widget-actions", one: "button", many: "Buttons" },
];

export const STYLES: Readonly<Record<string, string>> = {
  standard: "Standard",
  glass: "Glass",
  clay: "Clay",
  jelly: "Jelly",
  skeuo: "Skeuo",
  neumorphism: "Neumorphism",
};
/** The look of a widget: what every widget has, so it can go along to another one. */
export const LOOK =
  /^(--ab-widget-|--ab-card-|--ab-color-|border$|border-width$|font-family$|inline-size$|block-size$)/;
export const LOOK_ATTRIBUTES = ["data-theme", "data-style", "lang", "dir"] as const;
export const SIZES = ["widget-s", "widget-m", "widget-l"] as const;
export const LOOK_CLASSES = [...SIZES, "widget-sweep", "widget-glow"] as const;
