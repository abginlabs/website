// The widget generator: brings the workbench to life. The widget's own HTML is all there is to keep; each part of the
// bench shows a side of it and changes it there. What a widget offers comes from its file, so nothing here names one.
import { createScope } from "@abgin/core/lifecycle";
import { createAnnouncer } from "@abgin/ui/announce";
import { autoInit } from "@abgin/ui/auto";
import { mountClipboard } from "@abgin/ui/clipboard";
import { start } from "@abgin/widgets";
import { all, chosen, find, isTyping, press } from "../../themes/generator/dom";
import { tellSteps, type Step } from "../../themes/generator/steps";
import { SCRIPTS } from "../scripts";
import { content, fields, rowOf } from "./content";
import { color, ground, holdMaterial, setMaterial, setSize, style, surprise } from "./dress";
import { clean, find as findIn, parse } from "./html";
import { mirror } from "./mirror";
import { painted, script, stylesheets } from "./output";
import { mountPaint } from "./paint";
import { resolve } from "./pictures";
import { mountScreen, themeName } from "./screen";
import { watching } from "./settings";
import { mountShape } from "./shape";
import { mountShelf } from "./shelf";
import {
  about,
  aboutOf,
  kindOf,
  canRedo,
  canUndo,
  choose,
  code,
  load,
  onChange,
  place,
  redo,
  S,
  setPage,
  startOver,
  undo,
  WIDGETS,
  type Change,
} from "./store";

const desk = find("#desk");
const panel = find("#panel");
const side = find(".bench-panel");
const liveCode = find("#live-code");
const scope = createScope();
const said = createAnnouncer(scope);

// ---- The panel: what the widget says, or its code ----

const CONTROLS = "button, input, select, textarea, summary";
/** Draws the fields again. The panel stays where it was, and so does the focus. */
function drawPanel() {
  const top = panel.scrollTop;
  const focus = [...panel.querySelectorAll(CONTROLS)].indexOf(document.activeElement ?? panel);
  watching.length = 0;
  panel.replaceChildren(...[content()].flat(3).filter((part) => part instanceof Node));
  panel.scrollTop = top;
  if (focus >= 0)
    panel.querySelectorAll<HTMLElement>(CONTROLS)[focus]?.focus({ preventScroll: true });
}
function showSide(name: string) {
  side.dataset["panel"] = name;
  press("panel", name);
  panel.hidden = name !== "content";
  liveCode.hidden = name !== "code";
}
function reveal(piece: Node) {
  showSide("content");
  tab("content");
  const row = rowOf.get(piece);
  row?.open();
  const box =
    fields.get(piece) ??
    [...piece.childNodes].map((child) => fields.get(child)).find(Boolean) ??
    row?.box;
  if (!box) return;
  // The rows open first, then the panel knows how far to go.
  requestAnimationFrame(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    box.classList.remove("g-flash");
    box.getBoundingClientRect();
    box.classList.add("g-flash");
    const control = box.querySelector<HTMLElement>(
      "input:not([type=file]), textarea, select, button, summary",
    );
    (control ?? box).focus({ preventScroll: true });
  });
}

const screen = mountScreen(reveal);
const shelf = mountShelf();
const paint = mountPaint();
const shape = mountShape();
const pads = find(".module-material");
const tray = find("#tray");
const trayLive = find(".scene-live", tray);
const trayCopy = mirror(trayLive, resolve);

/** A phone shows one part of the bench at a time. */
function tab(name: string) {
  desk.dataset["tab"] = name;
  press("tab", name);
}

// ---- The code ----

const install = (text: string): Step => [
  "Run ",
  `npm install ${[...new Set(text.match(/@abgin\/[a-z]+/g))].join(" ")}`,
  " if you don’t have it yet.",
];
/** What to do with each kind of code. */
const steps = (kind: string, text: string, moves: boolean): readonly Step[] =>
  kind === "html"
    ? [
        ["Paste it where the widget goes in your page. Only what you changed is in it."],
        [`The first time, take ${moves ? "the CSS files and the script" : "the CSS files"} too.`],
      ]
    : kind === "css"
      ? [install(text), ["Paste these lines into your app’s main stylesheet, once."]]
      : [install(text), ["Paste it into the script your app starts with, once."]];
const how = find("#get-how");
const pages = JSON.parse(how.dataset["pages"] ?? "{}") as Readonly<Record<string, string>>;
const reading = find<HTMLAnchorElement>("a", how);

function drawCode() {
  const live = script();
  const keys = all<HTMLInputElement>('input[name="as"]');
  for (const key of keys) {
    const useful = key.value !== "js" || live !== "";
    key.disabled = !useful;
    (key.closest(".segmented-item") as HTMLElement).hidden = !useful;
  }
  if (chosen("as") === "js" && !live) press("as", "html");
  const kind = chosen("as") || "html";
  const text = kind === "html" ? code() : kind === "css" ? stylesheets() : live;
  find("#code").innerHTML = painted(text, kind);
  tellSteps(how, steps(kind, text, live !== ""));
  const page = pages[kindOf(S.name)];
  if (page) {
    reading.href = page;
    reading.textContent = `${aboutOf(kindOf(S.name)).title} in the docs`;
  }
  find("code", liveCode).innerHTML = painted(code(), "html");
  const lines = code().split("\n").length;
  find("#lines").textContent = `${lines} lines of HTML`;
}

// ---- The style pads: six pieces of what the widget is made of ----

function drawPads() {
  press("material", S.page.style, pads);
  find('[data-do="hold"]', pads).setAttribute(
    "aria-pressed",
    String(S.widget.hasAttribute("data-style")),
  );
  const kind = ground();
  const tint = kind !== "page" && kind !== "theme";
  const theme = tint ? "tint" : kind === "page" ? themeName() : S.widget.getAttribute("data-theme");
  for (const piece of all("[data-piece]", pads)) {
    piece.classList.toggle("widget-sweep", kind === "sweep");
    piece.classList.toggle("widget-glow", kind === "glow");
    piece.dataset["theme"] = theme ?? "";
    for (const [name, value] of [
      ["--ab-widget-color", tint ? color() : ""],
      ["--ab-widget-turn", style("--ab-widget-turn")],
      ["--ab-widget-bg", kind === "picture" || kind === "gradient" ? style("--ab-widget-bg") : ""],
    ] as const)
      if (value) piece.style.setProperty(name, resolve(value));
      else piece.style.removeProperty(name);
  }
}

// ---- Every change comes by here ----

function draw({ panel: others, look, name: another, page }: Change) {
  screen.drawPage();
  if (!page) screen.draw();
  trayCopy.sync(S.widget);
  tray.dataset["style"] = S.page.style;
  tray.dataset["theme"] = themeName();
  trayLive.dataset["size"] = find("#stage").dataset["size"];
  drawCode();
  drawPads();
  paint.show();
  shape.show();
  if (look || page) shelf.dressLater();
  else shelf.dressDesignsLater();
  if (others) drawPanel();
  else for (const again of watching) again();
  for (const [name, can] of [
    ["undo", canUndo()],
    ["redo", canRedo()],
  ] as const)
    for (const button of all<HTMLButtonElement>(`[data-do="${name}"]`)) button.disabled = !can;
  for (const lock of all("[data-keep]"))
    lock.setAttribute("aria-pressed", String(S.locks.has(lock.dataset["keep"] ?? "")));
  if (!another) return;
  find("#name").textContent = about().title;
  find("#about").textContent = about().text;
  shelf.mark();
}

// ---- What the buttons do ----

const dialog = find<HTMLDialogElement>("#paste-box");
const given = find<HTMLTextAreaElement>("#paste-text");
const wrong = find("#paste-wrong");
dialog.addEventListener("close", () => {
  given.value = "";
  wrong.textContent = "";
});
function paste() {
  const widget = findIn(`<div>${given.value}</div>`)?.querySelector(".widget");
  const name = WIDGETS.find((known) => widget?.classList.contains(`widget-${known}`));
  if (!name || !widget?.querySelector(".widget-body")) {
    wrong.textContent =
      'There is no Abgin widget in this HTML. It begins with <article class="card widget …">.';
    return;
  }
  place(name, parse(clean(widget).outerHTML));
  dialog.close();
}
function toggleOn(button: HTMLElement) {
  const on = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(on));
  return on;
}
const actions: Readonly<Record<string, (button: HTMLElement) => void>> = {
  undo,
  redo,
  over: startOver,
  shuffle: () => {
    surprise();
    said.announce("Another look");
  },
  mend: screen.mend,
  paste,
  hold: (button) => {
    holdMaterial(button.getAttribute("aria-pressed") !== "true");
  },
  keep: ({ dataset }) => {
    const key = dataset["keep"] ?? "";
    if (!S.locks.delete(key)) S.locks.add(key);
    draw({});
  },
  try: (button) => {
    S.trial = toggleOn(button);
    find("#scene").toggleAttribute("data-trial", S.trial);
    screen.outline(null);
  },
  full: (button) => {
    desk.toggleAttribute("data-full", toggleOn(button));
  },
};
document.addEventListener("click", ({ target }) => {
  const button = (target as Element).closest<HTMLElement>("[data-do]");
  if (button) actions[button.dataset["do"] ?? ""]?.(button);
});
document.addEventListener("change", ({ target }) => {
  const { name, id, value } = target as HTMLInputElement;
  if (name === "size") setSize(chosen("size"));
  else if (name === "scene") setPage({ scene: value });
  else if (name === "mode") setPage({ mode: value as "light" | "dark" });
  else if (name === "material") setMaterial(value);
  else if (name === "panel") showSide(value);
  else if (name === "tab") {
    tab(value);
    if (value === "content") showSide("content");
  } else if (name === "as") drawCode();
  else if (id === "page-theme") setPage({ theme: value === "abgineh" ? "" : value });
});
addEventListener("keydown", (event) => {
  if (isTyping(event.target) || find<HTMLDialogElement>("#get-widget").open || dialog.open) return;
  const key = event.key.toLowerCase();
  if (event.metaKey || event.ctrlKey) {
    if (key !== "z") return;
    event.preventDefault();
    if (event.shiftKey) redo();
    else undo();
  } else if (key === "s") actions["shuffle"]?.(desk);
  else if (key === "f") find('[data-do="full"]').click();
});

// ---- Go ----

const deskTheme = document.documentElement.dataset["theme"];
const isDark =
  deskTheme === "simin-dark" ||
  (deskTheme === "simin" && matchMedia("(prefers-color-scheme: dark)").matches);
load();
// The widgets page sends people here with a widget, and maybe a style: ?widget=weather&style=clay
const address = new URLSearchParams(location.search);
const asked = address.get("widget");
const material = address.get("style");
const wanted = WIDGETS.find((name) => name === asked);
if (wanted) choose(wanted);
if (wanted && material && all(`input[name="material"][value="${CSS.escape(material)}"]`).length)
  S.page.style = material;
S.page.mode ||= isDark ? "dark" : "light";
draw({ panel: true, name: true, look: true });
shelf.dress();
onChange(draw);
desk.dataset["ready"] = "";

mountClipboard(document, scope, {});
void autoInit(scope);

start(...SCRIPTS);
