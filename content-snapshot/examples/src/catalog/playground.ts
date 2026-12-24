// The component playground. Pick a component, change its color, size, state, and look, try its tokens, and copy the
// code for plain HTML, React, or Vue. The preview is a page of its own in a frame (playground-stage.html), so bars,
// sheets, and phone widths act the way they would on your page, and the code is written from the very elements the
// preview shows.
//
// Open a component with `?component=chip`. Add `&embed` to show the playground inside another page, such as a docs
// page: the page around it then gets a message with the height it needs, { abginPlayground: { height } }. `look`,
// `theme`, `dir`, and `width` set where the switches start, for example `&look=glass&theme=dark`.

import { createScope } from "@abgin/core/lifecycle";
import registry from "@abgin/css/components.json" with { type: "json" };
import { mountClipboard } from "@abgin/ui/clipboard";
import { drawIcons } from "./icons.ts";
import { reactSnippet, toHtml, vueSnippet } from "./playground-code.ts";
import { SPECIMENS, type Specimen } from "./playground-specimens.ts";

interface Component {
  readonly name: string;
  readonly base: string;
  readonly category: string;
  readonly modifiers: {
    readonly color: boolean;
    readonly size: readonly string[];
    readonly variant: readonly string[];
    readonly shape: readonly string[];
    readonly layout: readonly string[];
    readonly own: readonly string[];
  };
  readonly defaults: Readonly<Record<string, string>>;
  readonly javascript: string;
  readonly module: string | null;
  readonly css: string;
  readonly glass: string | null;
  readonly optional?: boolean;
}

/** What the frame offers the playground (playground-stage.ts). */
interface Stage {
  refresh(): Promise<void>;
  style(css: string): void;
}

const COLORS = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "error"];
const TITLES: Readonly<Record<string, string>> = {
  appbar: "App bar",
  join: "Button group",
  kbd: "Keyboard key",
  list: "Grouped list",
  search: "Search field",
  segmented: "Segmented control",
  shell: "Application shell",
  swipe: "Swipe actions",
  tabbar: "Tab bar",
};
const CATEGORIES: Readonly<Record<string, string>> = {
  actions: "Actions",
  forms: "Forms",
  navigation: "Navigation",
  overlays: "Overlays",
  feedback: "Feedback",
  data: "Content",
  layout: "Layout",
};
/** How tall a phone screen is in the preview. */
const PHONE = { width: 390, height: 720 };

const components = (registry.components as readonly Component[]).filter((c) => SPECIMENS[c.name]);
const params = new URLSearchParams(location.search);
const embedded = params.has("embed");
const scope = createScope();

const find = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element as T;
};
const title = (name: string): string =>
  TITLES[name] ?? (name.charAt(0).toUpperCase() + name.slice(1)).replace(/-/g, " ");
const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
const pascal = (name: string): string =>
  title(name).replace(/(^|\s)(\w)/g, (_, __, letter: string) => letter.toUpperCase());

const picker = find<HTMLSelectElement>("component");
const options = find<HTMLFormElement>("options");
const box = find("frame");
const snippet = find("snippet");
const rows = find("token-rows");

// The frame. It is made here and not written in the HTML: the docs website accepts no frames in an example page.
const frame = document.createElement("iframe");
frame.title = "Preview";
frame.src = "./playground-stage.html";
box.append(frame);
let stage: Stage | null = null;
let stageDocument: Document | null = null;
let contentHeight = 0;

// ---- What is chosen ----

interface Choice {
  color: string;
  size: string;
  variant: string;
  shape: string;
  options: Set<string>;
  state: string;
}

let component =
  components.find((c) => c.name === params.get("component")) ?? components.find((c) => c.name === "button")!;
let specimen: Specimen = SPECIMENS[component.name]!;
/** The markup as written, with its icons drawn. */
let source = document.createElement("template");
/** What the markup starts with; a family the person hasn't touched keeps the markup as written. */
let initial: Choice = blank();
let choice: Choice = blank();
const tokens = new Map<string, string>();
const systemTheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const view = {
  look: params.get("look") === "glass" ? "glass" : "standard",
  theme: params.get("theme") ?? systemTheme,
  dir: params.get("dir") === "rtl" ? "rtl" : "ltr",
  width: params.get("width") ?? "",
  code: "html",
};

function blank(): Choice {
  return { color: "", size: "", variant: "", shape: "", options: new Set(), state: "" };
}

const bases = (root: ParentNode, c: Component): Element[] => Array.from(root.querySelectorAll(`[class~="${c.base}"]`));

/** Reads the color, size, variant, shape, and options the markup is written with, from its first component. */
function read(c: Component, root: ParentNode): Choice {
  const first = bases(root, c)[0];
  const has = (word: string): boolean => !!first?.classList.contains(`${c.base}-${word}`);
  const m = c.modifiers;
  return {
    color: m.color ? (COLORS.find(has) ?? c.defaults["color"] ?? "none") : "",
    size: m.size.find(has) ?? (m.size.includes("md") ? "md" : ""),
    variant: m.variant.find(has) ?? "",
    shape: m.shape.find(has) ?? "",
    options: new Set(offered(c).filter(has)),
    state: "",
  };
}

const offered = (c: Component): string[] => [...(specimen.options ?? [...c.modifiers.layout, ...c.modifiers.own])];

// ---- The markup ----

function markup(): DocumentFragment {
  const c = component;
  const root = source.content.cloneNode(true) as DocumentFragment;
  const m = c.modifiers;
  const swap = (element: Element, family: readonly string[], word: string, plain: readonly string[]): void => {
    for (const each of family) element.classList.remove(`${c.base}-${each}`);
    if (word && !plain.includes(word)) element.classList.add(`${c.base}-${word}`);
  };
  for (const element of bases(root, c)) {
    if (choice.color !== initial.color) swap(element, COLORS, choice.color, [c.defaults["color"] ?? "none", "none"]);
    if (choice.size !== initial.size) swap(element, m.size, choice.size, ["md"]);
    if (choice.variant !== initial.variant) swap(element, m.variant, choice.variant, []);
    if (choice.shape !== initial.shape) swap(element, m.shape, choice.shape, []);
    for (const option of offered(c)) {
      if (choice.options.has(option) !== initial.options.has(option))
        element.classList.toggle(`${c.base}-${option}`, choice.options.has(option));
    }
  }
  specimen.states?.[choice.state]?.(root);
  return root;
}

/** Your CSS: what the markup needs, then the tokens you changed. */
function css(): string {
  const changed = [...tokens].filter(([, value]) => value.trim());
  const rule = changed.length
    ? `.${component.base},\n.${component.base} * {\n${changed.map(([name, value]) => `  ${name}: ${value.trim()};`).join("\n")}\n}\n`
    : "";
  return [specimen.css ? `${specimen.css}\n` : "", rule].filter(Boolean).join("\n");
}

// ---- The switches ----

function chips(
  legend: string,
  name: string,
  values: readonly string[],
  chosen: string | Set<string>,
  labels: (v: string) => string,
  colored = false,
): HTMLFieldSetElement {
  const set = document.createElement("fieldset");
  set.className = "chip-group";
  set.dataset["family"] = name;
  const caption = document.createElement("legend");
  caption.textContent = legend;
  set.append(caption);
  const multiple = chosen instanceof Set;
  for (const value of values) {
    const label = document.createElement("label");
    label.className = colored && COLORS.includes(value) ? `chip chip-sm chip-${value}` : "chip chip-sm";
    const input = document.createElement("input");
    input.type = multiple ? "checkbox" : "radio";
    input.name = name;
    input.value = value;
    input.checked = multiple ? chosen.has(value) : chosen === value;
    label.append(input, ` ${labels(value)}`);
    set.append(label);
  }
  return set;
}

function buildOptions(): void {
  const c = component;
  const m = c.modifiers;
  const groups: HTMLFieldSetElement[] = [];
  if (m.color) {
    const none = !c.defaults["color"] || c.defaults["color"] === "none";
    groups.push(
      chips(
        "Color",
        "color",
        none ? ["none", ...COLORS] : COLORS,
        choice.color,
        (v) => (v === "none" ? "None" : capital(v)),
        true,
      ),
    );
  }
  if (m.size.length) groups.push(chips("Size", "size", m.size, choice.size, (v) => v.toUpperCase()));
  if (m.variant.length)
    groups.push(chips("Variant", "variant", ["", ...m.variant], choice.variant, (v) => (v ? capital(v) : "Default")));
  if (m.shape.length)
    groups.push(chips("Shape", "shape", ["", ...m.shape], choice.shape, (v) => (v ? capital(v) : "Default")));
  const extra = offered(c);
  if (extra.length)
    groups.push(chips("Options", "options", extra, choice.options, (v) => capital(v.replace(/-/g, " "))));
  const states = Object.keys(specimen.states ?? {});
  if (states.length)
    groups.push(chips("State", "state", ["", ...states], choice.state, (v) => (v ? capital(v) : "Normal")));
  options.replaceChildren(...groups);
  options.hidden = !groups.length;
}

scope.listen(options, "change", (event) => {
  const input = event.target as HTMLInputElement;
  const name = input.name as keyof Choice;
  if (name === "options") {
    if (input.checked) choice.options.add(input.value);
    else choice.options.delete(input.value);
  } else if (name in choice) (choice as unknown as Record<string, string>)[name] = input.value;
  void render();
});

// ---- The frame ----

function look(): void {
  document.documentElement.dataset["theme"] = view.theme;
  const width = phone() ? "phone" : "wide";
  const radio = document.querySelector<HTMLInputElement>(`#view input[name="width"][value="${width}"]`);
  if (radio) radio.checked = true;
  const html = stageDocument?.documentElement;
  if (html) {
    html.dataset["style"] = view.look;
    html.dataset["theme"] = view.theme;
    html.dataset["layout"] = specimen.layout ?? "center";
    html.dataset["width"] = width;
    html.dir = view.dir;
  }
  resize();
}

function phone(): boolean {
  return view.width ? view.width === "phone" : !!specimen.phone;
}

function resize(): void {
  const narrow = phone();
  frame.dataset["width"] = narrow ? "phone" : "wide";
  let height: number;
  if (narrow) height = PHONE.height;
  else if (specimen.layout === "page") height = specimen.height ?? 480;
  else height = Math.max(contentHeight, specimen.height ?? 0, 160);
  frame.style.blockSize = `${String(height)}px`;
  frame.style.inlineSize = narrow ? `min(100%, ${String(PHONE.width)}px)` : "100%";
}

for (const name of ["look", "theme", "dir", "width"] as const) {
  const input = document.querySelector<HTMLInputElement>(
    `#view input[name="${name}"][value="${name === "width" ? view.width || "wide" : view[name]}"]`,
  );
  if (input) input.checked = true;
}
scope.listen(find("view"), "change", (event) => {
  const input = event.target as HTMLInputElement;
  (view as Record<string, string>)[input.name] = input.value;
  look();
  address();
});

// ---- Code ----

function showCode(fragment: DocumentFragment): void {
  const name = `${pascal(component.name)}Example`;
  const text =
    view.code === "react"
      ? reactSnippet(fragment.childNodes, name)
      : view.code === "vue"
        ? vueSnippet(fragment.childNodes)
        : view.code === "css"
          ? css() || "/* Nothing to add: the Abgin stylesheets have it all. */\n"
          : `${toHtml(fragment.childNodes).trim()}\n`;
  snippet.textContent = text;
}

function setup(): string {
  const c = component;
  const parts: string[] = [];
  if (c.optional) {
    parts.push(`Load <code>@abgin/css/${c.css}</code> next to <code>abgin.css</code>.`);
    if (c.glass) parts.push(`For Glass, add <code>@abgin/css/${c.glass}</code> too.`);
  }
  // A script autoInit() doesn't load: the look switcher's names the styles, so it is in @abgin/styles; the countdown's
  // waits for the owner to decide whether autoInit() should take it on.
  const byHand = c.module !== null && (!c.module.startsWith("@abgin/ui/") || c.module === "@abgin/ui/countdown");
  if (c.javascript === "none") parts.push("It needs no JavaScript.");
  else if (byHand)
    parts.push(
      c.javascript === "required"
        ? `It needs JavaScript from <code>${c.module ?? ""}</code>, which you start yourself.`
        : `It works without JavaScript. The rest is in <code>${c.module ?? ""}</code>, which you start yourself.`,
    );
  else if (c.javascript === "required")
    parts.push(
      `It needs JavaScript: <code>autoInit()</code> from <code>@abgin/ui/auto</code> loads <code>${c.module ?? ""}</code> when the page has one.`,
    );
  else
    parts.push(
      `It works without JavaScript. <code>autoInit()</code> from <code>@abgin/ui/auto</code> adds the rest from <code>${c.module ?? ""}</code>.`,
    );
  parts.push("React and Vue use the same markup: call <code>autoInit()</code> once, at the root of your app.");
  return parts.join(" ");
}

let lastFragment: DocumentFragment | null = null;
scope.listen(find("code"), "change", (event) => {
  const input = event.target as HTMLInputElement;
  if (input.name !== "code") return;
  view.code = input.value;
  if (lastFragment) showCode(lastFragment);
});

// ---- Tokens ----

/** Finds `var(--name, fallback)` in a value and yields the name and the fallback. */
function* variables(value: string, prefixes: readonly string[]): Generator<[string, string]> {
  for (let at = value.indexOf("var(--"); at !== -1; at = value.indexOf("var(--", at + 4)) {
    let depth = 1;
    let end = at + 4;
    while (end < value.length && depth) {
      if (value[end] === "(") depth++;
      else if (value[end] === ")") depth--;
      end++;
    }
    const inner = value.slice(at + 4, end - 1);
    const comma = inner.indexOf(",");
    const name = (comma === -1 ? inner : inner.slice(0, comma)).trim();
    if (prefixes.some((prefix) => name.startsWith(prefix)))
      yield [name, comma === -1 ? "" : inner.slice(comma + 1).trim()];
  }
}

/** The custom properties of a component, in the order its stylesheet sets them, with their defaults. */
function tokensOf(doc: Document, c: Component): Map<string, string> {
  const prefixes = [...new Set([c.base, c.name])].map((word) => `--ab-${word}-`);
  const own = new RegExp(`\\.${c.base}(?![\\w-])`);
  const declared = new Map<string, { value: string; own: boolean }>();
  const fallbacks = new Map<string, string>();
  const order: string[] = [];
  const note = (name: string): void => {
    if (!order.includes(name)) order.push(name);
  };
  const visit = (list: CSSRuleList): void => {
    for (const rule of Array.from(list)) {
      if (rule instanceof doc.defaultView!.CSSStyleRule) {
        const mine = own.test(rule.selectorText);
        for (const property of Array.from(rule.style)) {
          if (!prefixes.some((prefix) => property.startsWith(prefix))) continue;
          note(property);
          const value = rule.style.getPropertyValue(property).trim();
          const known = declared.get(property);
          if (!known || (mine && !known.own)) declared.set(property, { value, own: mine });
        }
        // The text of the rule, because a shorthand that uses var() leaves its longhands empty.
        for (const [name, fallback] of variables(rule.style.cssText, prefixes)) {
          note(name);
          if (fallback && !fallbacks.has(name)) fallbacks.set(name, fallback);
        }
      }
      if (rule instanceof doc.defaultView!.CSSImportRule && rule.styleSheet) visit(rule.styleSheet.cssRules);
      else if ("cssRules" in rule) visit((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(doc.styleSheets)) {
    try {
      visit(sheet.cssRules);
    } catch {
      // A stylesheet from another origin cannot be read; Abgin's are always local.
    }
  }
  const result = new Map<string, string>();
  for (const name of order) {
    const value = declared.get(name)?.value;
    result.set(name, value && value !== "initial" ? value : (fallbacks.get(name) ?? "not set"));
  }
  return result;
}

function buildTokens(): void {
  if (!stageDocument) return;
  const list = tokensOf(stageDocument, component);
  rows.replaceChildren(
    ...[...list].map(([name, fallback]) => {
      const row = document.createElement("tr");
      const token = document.createElement("th");
      token.scope = "row";
      const code = document.createElement("code");
      code.textContent = name;
      token.append(code);
      const value = document.createElement("td");
      const shown = document.createElement("code");
      shown.textContent = fallback;
      value.append(shown);
      const cell = document.createElement("td");
      const input = document.createElement("input");
      input.className = "input input-sm";
      input.type = "text";
      input.dataset["token"] = name;
      input.setAttribute("aria-label", name);
      input.spellcheck = false;
      input.autocomplete = "off";
      input.value = tokens.get(name) ?? "";
      cell.append(input);
      row.append(token, value, cell);
      return row;
    }),
  );
  find("tokens").hidden = !list.size;
}

scope.listen(rows, "input", (event) => {
  const input = event.target as HTMLInputElement;
  const name = input.dataset["token"];
  if (!name) return;
  tokens.set(name, input.value);
  stage?.style(css());
  if (view.code === "css" && lastFragment) showCode(lastFragment);
});
scope.listen(find("reset"), "click", () => {
  tokens.clear();
  for (const input of rows.querySelectorAll("input")) input.value = "";
  stage?.style(css());
  if (lastFragment) showCode(lastFragment);
});

// ---- Putting it together ----

let pending = 0;
async function render(): Promise<void> {
  const ticket = ++pending;
  const fragment = markup();
  lastFragment = fragment;
  showCode(fragment);
  if (!stage || !stageDocument) return;
  stage.style(css());
  stageDocument.getElementById("stage")!.innerHTML = toHtml(fragment.childNodes);
  await stage.refresh();
  if (ticket !== pending) return;
  document.documentElement.dataset["ready"] = "";
}

function open(next: Component): void {
  // A component made for phones starts on a phone, unless the address asked for a width.
  if (next !== component) view.width = "";
  component = next;
  specimen = SPECIMENS[next.name]!;
  source = document.createElement("template");
  source.innerHTML = specimen.html;
  drawIcons(source.content);
  initial = read(next, source.content);
  choice = { ...initial, options: new Set(initial.options) };
  tokens.clear();
  find("title").textContent = title(next.name);
  document.title = `${title(next.name)} · Abgin playground`;
  const hint = find("hint");
  hint.textContent = specimen.hint ?? "";
  hint.hidden = !specimen.hint;
  find("setup").innerHTML = setup();
  picker.value = next.name;
  buildOptions();
  delete document.documentElement.dataset["ready"];
  look();
  void render().then(buildTokens);
}

// The list of components, by group.
for (const [category, label] of Object.entries(CATEGORIES)) {
  const group = document.createElement("optgroup");
  group.label = label;
  for (const c of components
    .filter((each) => each.category === category)
    .sort((a, b) => title(a.name).localeCompare(title(b.name))))
    group.append(new Option(title(c.name), c.name));
  if (group.children.length) picker.append(group);
}
scope.listen(picker, "change", () => {
  const next = components.find((c) => c.name === picker.value);
  if (!next) return;
  open(next);
  address();
});

/** Keeps the address in step with the screen, so a copied link opens the same view. */
function address(): void {
  const parts = [`component=${component.name}`];
  if (embedded) parts.push("embed");
  if (view.look !== "standard") parts.push(`look=${view.look}`);
  if (view.theme !== systemTheme || params.has("theme")) parts.push(`theme=${view.theme}`);
  if (view.dir !== "ltr") parts.push(`dir=${view.dir}`);
  if (view.width) parts.push(`width=${view.width}`);
  history.replaceState(null, "", `?${parts.join("&")}`);
}

if (embedded) {
  document.documentElement.dataset["embed"] = "";
  find("title").classList.add("visually-hidden");
  find("pick").hidden = true;
  // Tell the page around the playground how tall it is.
  const size = new ResizeObserver(() => {
    parent.postMessage({ abginPlayground: { height: Math.ceil(document.documentElement.scrollHeight) } }, "*");
  });
  size.observe(document.body);
  scope.onDispose(() => size.disconnect());
}

mountClipboard(document, scope);

scope.listen(frame, "load", () => {
  const win = frame.contentWindow as (Window & { abginStage?: Stage }) | null;
  stage = win?.abginStage ?? null;
  stageDocument = frame.contentDocument;
  if (!win || !stage) return;
  scope.listen(win, "abgin:stage-size", (event) => {
    contentHeight = (event as CustomEvent<number>).detail;
    resize();
  });
  open(component);
});
// Until the frame is there, the switches and the code already work.
open(component);
addEventListener("pagehide", () => scope.dispose());
