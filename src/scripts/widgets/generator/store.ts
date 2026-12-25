// The state: the widget's HTML, what the page around it looks like, and the way back.

import { ABOUTS, type About, type WidgetName } from "@abgin/widgets/about";
import { num } from "./color";
import { find, getStyle, parse, print, setAttr, setStyle, styles, swapClass } from "./html";
import { LOOK, LOOK_ATTRIBUTES, LOOK_CLASSES, SIZES } from "./parts";

export type { About, WidgetName };
export const WIDGETS = Object.keys(ABOUTS) as WidgetName[];
export const aboutOf = (name: WidgetName): About => ABOUTS[name];
export const about = (): About => ABOUTS[S.name];
/** The widget that a design belongs to. */
export const kindOf = (name: WidgetName): WidgetName =>
  (aboutOf(name).design?.of as WidgetName | undefined) ?? name;
/** All designs of a widget, its first one included. */
export const designsOf = (name: WidgetName): readonly WidgetName[] =>
  WIDGETS.filter((other) => kindOf(other) === kindOf(name));
/** The name that the file of the widget gives a part. */
export const ownName = (part: Element): string | undefined =>
  Object.entries(about().names ?? {}).find(([match]) => part.matches(match))?.[1];

export interface PageLook {
  style: string;
  theme: string;
  /** Empty: as the device is set. */
  mode: "" | "light" | "dark";
  dir: "" | "rtl";
  /** Where the screen shows it: on a page, on a photo, or among others. */
  scene: string;
}

const month = new Date().toISOString().slice(0, 7);
/** The widget as its file shows it, in the look of the page. */
export const sample = (name: WidgetName): Element =>
  parse(ABOUTS[name].html.replaceAll("{month}", month));

export const S = {
  name: "number" as WidgetName,
  widget: sample("number"),
  page: { style: "standard", theme: "", mode: "", dir: "", scene: "page" } as PageLook,
  /** The look was changed by hand, so it goes along to the next widget. */
  mine: false,
  /** The widgets people changed and left, by name. */
  kept: {} as Partial<Record<WidgetName, string>>,
  /** The pictures people brought, by file name. */
  pictures: {} as Record<string, string>,
  /** What "Surprise me" leaves alone. */
  locks: new Set<string>(),
  /** Parts that were taken out, to put them back as they were. */
  stash: new Map<string, string[]>(),
  /** Which folds of the panel are open. */
  open: new Set<string>(),
  /** The preview works as on a page, instead of opening the panel. */
  trial: false,
};

export interface Change {
  /** The fields of the panel are others now. */
  readonly panel?: boolean;
  /** The look changed. */
  readonly look?: boolean;
  /** It is another widget. */
  readonly name?: boolean;
  /** Only the page around the widget changed. */
  readonly page?: boolean;
}
const listeners: ((change: Change) => void)[] = [];
export const onChange = (run: (change: Change) => void): void => void listeners.push(run);
function tell(change: Change): void {
  for (const run of listeners) run(change);
  save();
}

export const bodyOf = (widget: Element): Element => widget.querySelector(".widget-body") ?? widget;

/* ---- The look of a widget goes along to another one ---- */

export function takeLook(from: Element, to: Element): Element {
  swapClass(to, LOOK_CLASSES, null);
  for (const name of LOOK_CLASSES) if (from.classList.contains(name)) to.classList.add(name);
  for (const name of LOOK_ATTRIBUTES) setAttr(to, name, from.getAttribute(name));
  for (const name of styles(to).keys()) if (LOOK.test(name)) setStyle(to, name, null);
  for (const [name, value] of styles(from)) if (LOOK.test(name)) setStyle(to, name, value);
  setStyle(bodyOf(to), "--ab-inset", getStyle(bodyOf(from), "--ab-inset"));
  // The sky of the weather is a color too.
  if (getStyle(to, "--ab-widget-color")) to.removeAttribute("data-sky");
  return to;
}
/** The widget in the look its file gives it. */
function ownLook(name: WidgetName): Element {
  const widget = sample(name);
  const { look } = aboutOf(name);
  if (!look) return widget;
  const [how, color, turn] = look;
  widget.setAttribute("data-theme", "tint");
  setStyle(widget, "--ab-widget-color", color);
  if (how === "tint") return widget;
  widget.classList.add(`widget-${how}`);
  if (turn !== 50) setStyle(widget, "--ab-widget-turn", String(turn));
  return widget;
}
/** How a widget would look if people chose it now. */
export function dressed(name: WidgetName): Element {
  const widget = S.mine ? takeLook(S.widget, sample(name)) : ownLook(name);
  if (name !== S.name && kindOf(name) === kindOf(S.name)) takeWords(S.widget, widget, name);
  return widget;
}

/* ---- The words of a widget go along to its other designs ---- */

const HEAD = [".widget-title", ".widget-value", ".widget-note"];
const NUMBERS = ["data-values", "data-labels", "data-format"];
const rowsOf = (widget: Element): Element[] => [...widget.querySelectorAll(".widget-rows > li")];
/** The name and the number of a row, wherever a design has them. */
const wordsIn = (row: Element | undefined): (Element | null)[] =>
  ["span:not(.avatar, .widget-ring)", "b"].map(
    (part) => row?.querySelector(`:scope > ${part}`) ?? null,
  );
const nameIn = (row: Element | undefined): string =>
  wordsIn(row)[0]?.textContent.trim().split(/\s/)[0] ?? "";
/** What people changed in a widget goes to where another design of it says the same. */
function takeWords(from: Element, to: Element, name: WidgetName): void {
  const [was, own] = [sample(S.name), sample(name)];
  let took = false;
  const take = (
    now: Element | null | undefined,
    before: Element | null | undefined,
    there?: Element | null,
  ): void => {
    if (!now || !there || now.innerHTML === before?.innerHTML) return;
    there.replaceChildren(...[...now.childNodes].map((node) => node.cloneNode(true)));
    took = true;
  };
  for (const part of HEAD)
    take(from.querySelector(part), was.querySelector(part), to.querySelector(part));
  const [now, before, there] = [from, was, to].map((widget) =>
    widget.querySelector(".chart[data-values]"),
  );
  if (now && there && !now.matches(".chart-heat"))
    for (const part of NUMBERS)
      if (now.getAttribute(part) !== before?.getAttribute(part)) {
        setAttr(there, part, now.getAttribute(part));
        took = true;
      }
  // Rows go along only between designs whose samples tell of the same things.
  if (nameIn(rowsOf(was)[0]) === nameIn(rowsOf(own)[0])) {
    const [rows, first] = [rowsOf(from), rowsOf(was)];
    rowsOf(to).forEach((row, i) => {
      const [mine, sampled] = [wordsIn(rows[i]), wordsIn(first[i])];
      wordsIn(row).forEach((part, at) => {
        take(mine[at], sampled[at], part);
      });
    });
  }
  if (took) follow(to, name);
}

/* ---- Every change goes through here ---- */

interface Step {
  readonly name: WidgetName;
  readonly html: string;
  readonly mine: boolean;
  readonly style: string;
}
const past: Step[] = [];
const next: Step[] = [];
const MOST = 200;
let last = { key: "", at: 0 };
const now = (): Step => ({
  name: S.name,
  html: S.widget.outerHTML,
  mine: S.mine,
  style: S.page.style,
});
export const canUndo = (): boolean => past.length > 0;
export const canRedo = (): boolean => next.length > 0;

/** Changes with the same key in a row are one step, such as the letters of a word. */
function remember(key = ""): void {
  const at = Date.now();
  if (!key || key !== last.key || at - last.at > 1500) past.push(now());
  if (past.length > MOST) past.shift();
  next.length = 0;
  last = { key, at };
}

export interface EditOptions {
  readonly key?: string;
  readonly panel?: boolean;
  readonly look?: boolean;
  /** A number changed that a bar may follow. */
  readonly numbers?: boolean;
  /** It finishes the change before it, so one step back undoes both. */
  readonly along?: boolean;
}
export function edit(
  run: () => void,
  { key = "", panel = false, look = false, numbers = false, along = false }: EditOptions = {},
): void {
  if (!along) remember(key);
  run();
  if (look) S.mine = true;
  if (numbers) follow();
  lean();
  tell({ panel, look });
}
function go(from: Step[], to: Step[]): void {
  const step = from.pop();
  if (!step) return;
  to.push(now());
  Object.assign(S, { name: step.name, mine: step.mine, widget: parse(step.html) });
  S.page.style = step.style;
  last = { key: "", at: 0 };
  tell({ panel: true, look: true, name: true });
}
export const undo = (): void => {
  go(past, next);
};
export const redo = (): void => {
  go(next, past);
};

export function choose(name: WidgetName): void {
  if (name === S.name) return;
  remember();
  S.kept[S.name] = S.widget.outerHTML;
  const before = S.widget;
  const kept = S.kept[name];
  S.widget = kept ? parse(kept) : S.mine ? sample(name) : ownLook(name);
  if (kindOf(name) === kindOf(S.name)) takeWords(before, S.widget, name);
  if (S.mine) takeLook(before, S.widget);
  else {
    // The size stays, also when nothing else does.
    swapClass(S.widget, SIZES, SIZES.find((size) => before.classList.contains(size)) ?? null);
    for (const side of ["inline-size", "block-size"])
      setStyle(S.widget, side, getStyle(before, side));
  }
  S.name = name;
  for (const key of [...S.open]) if (key.startsWith("row:")) S.open.delete(key);
  tell({ panel: true, look: true, name: true });
}
/** Another widget in place of this one, such as a pasted one. */
export function place(name: WidgetName, widget: Element): void {
  remember();
  Object.assign(S, { name, widget, mine: true });
  // A widget with a style of its own is shown in it.
  S.page.style = widget.getAttribute("data-style") ?? S.page.style;
  tell({ panel: true, look: true, name: true });
}
export function startOver(): void {
  remember();
  Object.assign(S, { kept: {}, mine: false, widget: ownLook(S.name) });
  tell({ panel: true, look: true, name: true });
}
export function setPage(page: Partial<PageLook>): void {
  Object.assign(S.page, page);
  tell({ page: true });
}
export const code = (): string => print(S.widget);

/* ---- Bars that follow the number beside them ---- */

const DIGITS = ["۰۱۲۳۴۵۶۷۸۹", "٠١٢٣٤٥٦٧٨٩"];
const latin = (text: string): string =>
  text.replace(/[۰-۹٠-٩]/g, (digit) =>
    String(DIGITS.map((digits) => digits.indexOf(digit)).find((value) => value >= 0) ?? digit),
  );
const TIMES: Readonly<Record<string, number>> = { k: 1e3, m: 1e6, b: 1e9 };
/** The first number of a text, such as 12400 for "$12.4K", in the digits of any of the languages. */
export function numberIn(text: string): number | null {
  const [, digits, times = ""] =
    /([-−]?\d+(?:[.٫]\d+)?)\s*([kKmMbB](?![a-z]))?/.exec(
      latin(text).replace(/(\d)[,٬\s\u00a0](?=\d{3})/g, "$1"),
    ) ?? [];
  if (digits === undefined) return null;
  return Number(digits.replace("−", "-").replace("٫", ".")) * (TIMES[times.toLowerCase()] ?? 1);
}
const share = (value: number): string =>
  String(Math.round(Math.min(1, Math.max(0, value)) * 100) / 100);
/** The thing that belongs to a row, such as its ring: it stands at the same place in a list of its own. */
export function twinOf(row: Element, widget = S.widget, name = S.name): Element | null {
  const { twins } = aboutOf(name);
  const at = [...(row.parentElement?.children ?? [])].indexOf(row);
  return twins ? (widget.querySelectorAll(twins)[at] ?? null) : null;
}
function fill(target: Element | null, to: string, value: string): void {
  if (!target) return;
  if (to.startsWith("--")) {
    setStyle(target, to, value);
    return;
  }
  target.setAttribute("value", value);
  if (getStyle(target, "--ab-meter-value")) setStyle(target, "--ab-meter-value", value);
}
function follow(widget = S.widget, name = S.name): void {
  for (const rule of aboutOf(name).follow ?? []) {
    const rows = rule.in ? [...widget.querySelectorAll(rule.in)] : [widget];
    const read = (row: Element, selector: string): number => {
      const value = numberIn(row.querySelector(selector)?.textContent ?? "");
      return value ?? Number.NaN;
    };
    if (rule.by === "scale") {
      const ends = rows.map((row) => [read(row, rule.low[0]), read(row, rule.high[0])] as const);
      const least = Math.min(...ends.flat());
      const span = Math.max(...ends.flat()) - least || 1;
      if (Number.isNaN(least)) continue;
      rows.forEach((row, i) => {
        const [low, high] = ends[i] ?? [least, least];
        fill(row.querySelector(rule.to), rule.low[1], share((low - least) / span));
        fill(row.querySelector(rule.to), rule.high[1], share((high - least) / span));
      });
      continue;
    }
    const { to, by, set = to } = rule;
    const letters = (row: Element): number =>
      (row.querySelector(rule.read)?.textContent ?? "").trim().length;
    const all = rows.map((row) => (by === "letters" ? letters(row) : read(row, rule.read)));
    if (all.some(Number.isNaN)) continue;
    const put = (row: Element, i: number, value: string): void => {
      if (to.includes("#")) fill(row.parentElement, to.replace("#", String(i + 1)), value);
      else
        fill(
          to === "twin"
            ? twinOf(row, widget, name)
            : to.startsWith("--")
              ? row
              : row.querySelector(to),
          set,
          value,
        );
    };
    if (by === "number" || by === "letters") {
      rows.forEach((row, i) => {
        put(row, i, num(all[i] ?? 0, 2));
      });
      continue;
    }
    const whole = {
      percent: 100,
      sum: all.reduce((a, b) => a + b, 0),
      first: all[0] ?? 0,
      most: Math.max(...all),
    }[by];
    if (!(whole > 0)) continue;
    rows.forEach((row, i) => {
      put(row, i, share((all[i] ?? 0) / whole));
    });
  }
}
/** A band leans in to the one after it. */
function lean(): void {
  for (const { next: from, set } of about().rows ?? []) {
    if (!from || !set) continue;
    const rows = [...S.widget.querySelectorAll(".widget-rows > *")];
    rows.forEach((row, i) => {
      const after = rows[i + 1];
      setStyle(row, from, after ? getStyle(after, set) : null);
    });
  }
}

/* ---- The last design is still here when people come back ---- */

const KEY = "abgin.widgets.generator";
type Saved = Partial<
  Pick<typeof S, "name" | "mine" | "page" | "kept" | "pictures"> & { html: string }
>;
let saver = 0;
function save(): void {
  const { name, mine, page, kept, pictures } = S;
  const all: Saved = { name, html: S.widget.outerHTML, mine, page, kept, pictures };
  clearTimeout(saver);
  saver = window.setTimeout(() => {
    // There may be no room for the pictures, or no storage at all.
    for (const attempt of [all, { ...all, pictures: {} }])
      try {
        localStorage.setItem(KEY, JSON.stringify(attempt));
        return;
      } catch {
        continue;
      }
  }, 400);
}
function saved(): Saved | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
  } catch {
    return null;
  }
}
export function load(): void {
  S.widget = ownLook(S.name);
  const was = saved();
  const widget = was?.html ? find(was.html) : null;
  if (!was?.name || !widget || !WIDGETS.includes(was.name)) return;
  Object.assign(S, {
    name: was.name,
    widget,
    mine: was.mine ?? false,
    page: { ...S.page, ...was.page },
    kept: was.kept ?? {},
    pictures: was.pictures ?? {},
  });
}
