// The bench: the theme on it, the look of the monitor, and what was done so far. Every module of the desk reads from here
// and changes the theme through here, so undo, the address and the monitor never miss a change.
import { fitTo, formatOklch, painted, parseColor, type Oklch } from "./color";
import {
  resolveThemeFile,
  themeFileCss,
  type ResolvedTheme,
  type ThemeFile,
} from "@abgin/css/theme-file";
import { dealt as dealtColors } from "../../../lib/themes/generator";
import {
  data,
  file,
  labelOf,
  modes,
  modesOf,
  nameProblem,
  ready,
  same,
  startOf,
  tidy,
  type Colors,
  type Draft,
  type Mode,
} from "./draft";
import { deal, MOODS, settle } from "./shuffle";

/** Names on the monitor only. The theme's own name could be one that the desk wears too. */
const shown = "abgin-monitor";
const before = "abgin-before";
const steps = 100;

/** Where a theme came from. Compare shows it again. */
export interface Start {
  /** After "from": Zaferan, Shuffle, a file, a link. */
  label: string;
  draft: Draft;
}
/**
 * Abgin 0.5 also lets the style of the page around a theme choose how its fields look. The desk is Skeuo, and the
 * monitor has a style of its own, so that style alone may choose.
 */
const nested = /(\[data-style="[\w-]+"\] \[data-theme="[\w-]+"\])(?=[,\s{])/g;
const css = (theme: ThemeFile) =>
  themeFileCss(theme, data, { themes: ready }).replace(nested, "$1:not([data-style])");

/**
 * Writes changed CSS into a sheet rule by rule, so a browser works out again only what those rules touch and a wheel
 * turns lightly. The answer is false when the rules are not the same ones any more.
 */
function rewrite(live: CSSStyleSheet | CSSGroupingRule, next: CSSStyleSheet | CSSGroupingRule) {
  if (live.cssRules.length !== next.cssRules.length) return false;
  for (const [index, rule] of [...live.cssRules].entries()) {
    const other = next.cssRules[index];
    if (!other || rule.cssText === other.cssText) continue;
    if (rule instanceof CSSStyleRule && other instanceof CSSStyleRule) {
      if (rule.selectorText !== other.selectorText) return false;
      rule.style.cssText = other.style.cssText;
    } else if (rule instanceof CSSGroupingRule && other instanceof CSSGroupingRule) {
      if (!rewrite(rule, other)) return false;
    } else return false;
  }
  return true;
}

/** One of Abgin's themes as the start. */
export const themeStart = (from: string | undefined): Start => ({
  label: labelOf(from),
  draft: startOf(from, "start"),
});

export interface Look {
  draft: Draft;
  start: Start;
  mode: Mode;
  style: string;
}

export class Bench {
  draft: Draft;
  start: Start;
  mode: Mode;
  style: string;
  /** Changes a color in the light and the dark theme together. */
  together = true;
  /** Shows the theme it started from instead. */
  comparing = false;
  /** What Shuffle leaves as it is. */
  readonly kept = new Set<string>();
  made: ResolvedTheme;

  readonly #past: string[] = [];
  readonly #future: string[] = [];
  #last: string;
  #frame = 0;
  #lastDeal: { mood: string; hue: number } | undefined;
  readonly #sheet = document.createElement("style");
  readonly #next = new CSSStyleSheet();
  /** Wears the theme where nobody sees it, to ask the browser for a color. */
  readonly #probe = document.createElement("i");
  readonly #listeners = new Set<() => void>();

  constructor({ draft, start, mode, style }: Look) {
    this.draft = draft;
    this.start = start;
    this.mode = mode;
    this.style = style;
    this.#last = this.#state();
    this.made = this.#make();
    this.#probe.hidden = true;
    document.body.append(this.#probe);
  }

  /** The theme on the monitor, by the name it has there. */
  get theme() {
    return `${this.comparing ? before : shown}-${this.mode}`;
  }
  /** The theme file as it stands. */
  get file(): ThemeFile {
    return file(tidy(this.draft));
  }
  get modes() {
    return modesOf(this.draft);
  }
  /** The theme of Abgin that this one starts from, if it does: "" is the one that is built in. */
  get from() {
    if (this.draft.extends) return this.draft.extends;
    return this.start.label === labelOf(undefined) ? "" : undefined;
  }
  get canUndo() {
    return this.#past.length > 0;
  }
  get canRedo() {
    return this.#future.length > 0;
  }
  get nameProblem() {
    return nameProblem(this.draft.name);
  }

  onShow(listener: () => void) {
    this.#listeners.add(listener);
  }

  #state() {
    return JSON.stringify({ draft: tidy(this.draft), start: this.start });
  }
  #make() {
    return resolveThemeFile({ ...this.file, name: shown }, data, { themes: ready });
  }

  show() {
    cancelAnimationFrame(this.#frame);
    if (!this.modes.includes(this.mode)) this.mode = this.modes[0] ?? "light";
    this.made = this.#make();
    // A theme comes after every stylesheet of Abgin, also after one that was fetched later.
    if (this.#sheet !== document.head.lastElementChild) document.head.append(this.#sheet);
    const text =
      css({ ...this.file, name: shown }) +
      (this.comparing ? css({ ...file(this.start.draft), name: before }) : "");
    this.#next.replaceSync(text);
    if (!this.#sheet.sheet || !rewrite(this.#sheet.sheet, this.#next))
      this.#sheet.textContent = text;
    for (const listener of this.#listeners) listener();
  }

  /** A change that undo can take back. */
  change(work: (draft: Draft) => void) {
    work(this.draft);
    this.keep();
  }
  /** A change while something still moves. It counts for undo when `keep` is called at its end. */
  preview(work: (draft: Draft) => void) {
    work(this.draft);
    this.comparing = false;
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() => this.show());
  }
  keep() {
    const now = this.#state();
    if (now !== this.#last) {
      this.#past.push(this.#last);
      if (this.#past.length > steps) this.#past.shift();
      this.#future.length = 0;
      this.#last = now;
    }
    this.comparing = false;
    this.show();
  }
  undo() {
    this.#travel(this.#past, this.#future);
  }
  redo() {
    this.#travel(this.#future, this.#past);
  }
  #travel(from: string[], to: string[]) {
    const state = from.pop();
    if (state === undefined) return;
    to.push(this.#last);
    this.#last = state;
    const { draft, start } = JSON.parse(state) as { draft: Draft; start: Start };
    this.draft = draft;
    this.start = start;
    this.comparing = false;
    this.show();
  }

  // ---- Colors ----

  /** The color as the theme shows it. */
  value(key: string, mode = this.mode) {
    return this.made.modes[mode]?.values.get(`--ab-color-${key}`) ?? "";
  }
  color(key: string, mode = this.mode): Oklch {
    return parseColor(this.value(key, mode)) ?? this.#worn(key, mode);
  }
  /** Each style mixes quiet text and strong lines its own way, as long as the theme doesn't give them. */
  #worn(key: string, mode: Mode) {
    this.#probe.dataset["theme"] = `${shown}-${mode}`;
    this.#probe.dataset["style"] = this.style;
    this.#probe.style.color = `var(--ab-color-${key})`;
    return painted(getComputedStyle(this.#probe).color);
  }
  /** Set by the visitor, given by the theme it started from, or worked out from the other colors. */
  source(key: string): "set" | "start" | "auto" {
    const given = (this.draft[this.mode] || {})[key];
    if (given !== undefined)
      return !this.draft.extends && key === "primary" && same(given, startMain(this.mode))
        ? "start"
        : "set";
    return this.draft.extends && this.made.given[this.mode]?.has(key as never) ? "start" : "auto";
  }

  /** The colors that the theme gives a mode. */
  #colors(mode: Mode): Colors {
    return (this.draft[mode] ||= {});
  }
  /**
   * Gives a color. The other mode gets the same hue and strength when both go together, and keeps how light it is
   * there: a dark theme needs a lighter blue for the same button.
   */
  paint(key: string, color: Oklch) {
    this.#colors(this.mode)[key] = formatOklch(color);
    const other = modes.find((mode) => mode !== this.mode);
    if (!this.together || !other || !this.modes.includes(other)) return;
    const { l, alpha } = this.color(key, other);
    this.#colors(other)[key] = formatOklch(fitTo({ ...color, l, alpha }));
  }
  /** Fixes a color as it is now, so that it no longer follows the others. */
  fix(key: string) {
    for (const mode of this.#touched())
      this.#colors(mode)[key] = formatOklch(this.color(key, mode));
  }
  /** Lets go of a color: it is worked out again, or comes from the theme it started from. */
  release(key: string) {
    for (const mode of this.#touched()) delete this.#colors(mode)[key];
  }
  #touched() {
    return this.together ? this.modes : [this.mode];
  }

  /** The colors that Abgin moved a little, because words on them could not be read. */
  get moved() {
    return Object.entries(this.draft[this.mode] || {})
      .filter(([key, value]) => parseColor(value) && !same(value, this.value(key)))
      .map(([key]) => key);
  }
  /** Writes the moved colors into the theme as they are shown. */
  settleMoved() {
    const colors = this.#colors(this.mode);
    for (const key of this.moved) colors[key] = formatOklch(this.color(key));
  }

  // ---- The whole theme ----

  /** Starts from another theme. The shape stays, as it was set for this theme and not for its colors. */
  startFrom(name: string) {
    this.start = themeStart(name || undefined);
    const { light, dark, extends: from } = startOf(name || undefined, this.draft.name);
    this.#replace({ light, dark, extends: from });
  }
  /** Both modes, or only one, which then keeps the colors that were given for it. */
  setModes(only: Mode | "both") {
    for (const mode of modes) {
      if (only !== "both" && mode !== only) this.draft[mode] = false;
      else if (this.draft[mode] === false) delete this.draft[mode];
    }
    if (only !== "both") this.mode = only;
  }
  #replace(parts: Partial<Record<keyof Draft, unknown>>) {
    for (const [key, value] of Object.entries(parts)) {
      if (value === undefined) delete this.draft[key as keyof Draft];
      else Object.assign(this.draft, { [key]: value });
    }
  }

  /** Puts another theme on the bench, one that didn't start from Abgin's own. */
  take(draft: Draft, label: string) {
    this.draft = draft;
    this.start = draft.extends
      ? themeStart(draft.extends)
      : { label, draft: tidy(structuredClone(draft)) };
    this.keep();
  }

  /** Deals a new theme around what is kept, and returns the name of its mood. */
  shuffle() {
    const current = Object.fromEntries(
      this.modes.map((mode) => [
        mode,
        // A color that is kept can also be one that the theme started with.
        Object.fromEntries(
          dealtColors.map((key) => [key, formatOklch(this.color(key, mode))]),
        ) as Colors,
      ]),
    );
    const dealt = deal({
      modes: this.modes,
      shown: this.mode,
      current,
      locked: this.kept,
      status: statusColors,
      ...(this.#lastDeal ? { last: this.#lastDeal } : {}),
    });
    this.#lastDeal = { mood: dealt.mood.id, hue: dealt.hue };
    const next = structuredClone(this.draft);
    delete next.extends;
    for (const mode of this.modes) next[mode] = { ...dealt.colors[mode] };
    if (dealt.shape) {
      next.radius = dealt.shape.radius;
      next.border = { ...next.border, ...dealt.shape.border };
      next.depth = dealt.shape.depth;
      next.field = dealt.shape.field;
      if (next.field === "box") delete next.field;
    }
    if (untyped.has(next.name)) next.name = dealt.mood.id;
    // Abgin moves a color that words can't be read on. It goes there now, so nothing is left to fix afterwards.
    settle({ light: next.light || undefined, dark: next.dark || undefined }, () =>
      resolveThemeFile(file(tidy(next)), data, { themes: ready }),
    );
    this.take(next, "Shuffle");
    return dealt.mood.label;
  }
}

/** The name a new theme has until somebody gives it one. Shuffle changes only these. */
export const firstName = "my-theme";
const untyped = new Set([firstName, ...MOODS.map(({ id }) => id)]);

const startMain = (mode: Mode) => (startOf(undefined, "")[mode] || {})["primary"];

const statusColors = Object.fromEntries(
  modes.map((mode) => [
    mode,
    ["info", "success", "warning", "error"].flatMap(
      (key) => parseColor(data.themes[mode].tokens[`--ab-color-${key}`] ?? "") ?? [],
    ),
  ]),
) as unknown as Record<Mode, readonly Oklch[]>;
