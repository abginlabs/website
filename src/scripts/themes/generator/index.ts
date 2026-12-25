// The theme generator: brings the desk to life. The bench holds the theme; each module shows a part of it and changes it
// there. What a button does stands in its `data-do`.
import { createScope } from "@abgin/core/lifecycle";
import { createAnnouncer } from "@abgin/ui/announce";
import { autoInit } from "@abgin/ui/auto";
import { mountClipboard } from "@abgin/ui/clipboard";
import { firstTheme } from "../../../lib/themes/generator";
import { Bench, firstName, themeStart, type Start } from "./bench";
import { all, fill, find, isTyping, press } from "./dom";
import { decode, encode, nameFrom, read, startOf, tidy, type Draft, type Mode } from "./draft";
import { mountHandover } from "./handover";
import { mountReads } from "./reads";
import { mountShape } from "./shape";
import { styleLoader } from "./styles";
import { mountWheels } from "./wheels";

const storeKey = "abgin.themes.generator";
const desk = find("#desk");
const view = find("#view");
const note = find("#monitor-note");
const nameField = find<HTMLInputElement>("#theme-name");
const fileField = find<HTMLInputElement>("#theme-file");
const narrow = matchMedia("(max-width: 47.99rem)");
const scope = createScope();

// ---- What was on the bench: from a shared address, or else from the last visit ----

const asked = new URLSearchParams(location.search);
const kept = ((): { theme?: string; start?: Start; mode?: string; style?: string } => {
  try {
    return JSON.parse(localStorage.getItem(storeKey) ?? "{}") as object;
  } catch {
    return {};
  }
})();
const deskTheme = document.documentElement.dataset["theme"];
const isDark =
  deskTheme === "simin-dark" ||
  (deskTheme === "simin" && matchMedia("(prefers-color-scheme: dark)").matches);
const askedMode = asked.get("mode") ?? kept.mode;
const styles = all<HTMLInputElement>('input[name="style"]').map(({ value }) => value);
const askedStyle = asked.get("style") ?? kept.style ?? "";

/** A page that is loaded again has its own theme in the address, and still knows where that one started. */
function begin(): { draft: Draft; start: Start } {
  const address = asked.get("t") ?? kept.theme ?? "";
  const draft = decode(address) ?? startOf(firstTheme, firstName);
  if (draft.extends) return { draft, start: themeStart(draft.extends) };
  const start = address === kept.theme && kept.start && read(kept.start.draft).draft;
  return {
    draft,
    start: start
      ? { label: String(kept.start?.label), draft: start }
      : { label: "a link", draft: structuredClone(draft) },
  };
}
const bench = new Bench({
  ...begin(),
  mode: askedMode === "light" || askedMode === "dark" ? askedMode : isDark ? "dark" : "light",
  style: styles.includes(askedStyle) ? askedStyle : "standard",
});

const wheels = mountWheels(bench);
const shape = mountShape(bench);
const handover = mountHandover(bench);
mountReads(bench);

// ---- The monitor, the name, and the address ----

const sheets = styleLoader(
  JSON.parse(desk.dataset["styles"] ?? "{}") as Record<string, string | string[]>,
);
let hiding: ReturnType<typeof setTimeout> | undefined;
/** A line on the monitor. It goes by itself, unless it says what the monitor shows. */
function tell(words: string, stays = false) {
  clearTimeout(hiding);
  note.textContent = words;
  note.hidden = !words;
  if (words && !stays) hiding = setTimeout(() => (note.hidden = true), 5000);
}

let keeping: ReturnType<typeof setTimeout> | undefined;
function keepForLater() {
  const theme = encode(tidy(bench.draft));
  const { mode, style } = bench;
  const address = new URLSearchParams({ t: theme, mode, style });
  history.replaceState(null, "", `?${address}`);
  try {
    localStorage.setItem(storeKey, JSON.stringify({ theme, start: bench.start, mode, style }));
  } catch {
    // Storage can be blocked. The address still has it.
  }
}

bench.onShow(() => {
  const { draft, comparing } = bench;
  view.dataset["theme"] = bench.theme;
  view.dataset["style"] = bench.style;
  press("style", bench.style);
  press("mode", bench.mode);
  press("from", bench.from);
  for (const key of all<HTMLInputElement>('input[name="mode"]'))
    key.disabled = !bench.modes.includes(key.value as Mode);

  fill(nameField, draft.name);
  const problem = bench.nameProblem;
  nameField.setAttribute("aria-invalid", String(Boolean(problem)));
  nameField.parentElement?.toggleAttribute("data-wrong", Boolean(problem));
  find("#theme-origin").textContent = problem ?? `from ${bench.start.label}`;

  for (const button of all<HTMLButtonElement>('[data-do="undo"]')) button.disabled = !bench.canUndo;
  for (const button of all<HTMLButtonElement>('[data-do="redo"]')) button.disabled = !bench.canRedo;
  for (const button of all('.btn[data-do="compare"]'))
    button.setAttribute("aria-pressed", String(comparing));
  find('[data-do="together"]').hidden = bench.modes.length < 2;
  // A browser stops a page that writes its address too often, as a moving color would.
  clearTimeout(keeping);
  keeping = setTimeout(keepForLater, 250);
});

async function chooseStyle(style: string) {
  try {
    if (!(await sheets.wear(style))) return;
    bench.style = style;
  } catch {
    tell("That style could not be loaded. Check your connection and try again.");
  }
  bench.show();
}

// ---- What the buttons do ----

const said = createAnnouncer(scope);
const still = matchMedia("(prefers-reduced-motion: reduce)");

function compare() {
  bench.comparing = !bench.comparing;
  const { label } = bench.start;
  const where = /^[A-Z]/.test(label) ? label : label.replace("a ", "the ");
  tell(bench.comparing ? `Where you started: ${where}` : "", true);
  bench.show();
}
function toggle(name: "full" | "pick", on = !desk.hasAttribute(`data-${name}`)) {
  desk.toggleAttribute(`data-${name}`, on);
  for (const button of all(`[data-do="${name}"]`)) button.setAttribute("aria-pressed", String(on));
}

function openFile(file: File | undefined) {
  if (!file) return;
  void file.text().then((text) => {
    let input: unknown;
    try {
      input = JSON.parse(text);
    } catch {
      tell(`${file.name} is not a theme file. It ends in .theme.json.`);
      return;
    }
    const { draft, problems } = read(input);
    if (!draft) {
      tell(`${file.name}: ${problems[0]}.`);
      return;
    }
    bench.take(draft, "a file");
    tell(`${file.name} is open.`);
  });
}

const actions: Record<string, (button: HTMLElement) => void> = {
  undo: () => bench.undo(),
  redo: () => bench.redo(),
  shuffle() {
    let mood = "";
    const work = () => {
      mood = bench.shuffle();
    };
    if (still.matches || !("startViewTransition" in document)) work();
    else {
      view.style.viewTransitionName = "monitor";
      const { finished } = document.startViewTransition(work);
      void finished.finally(() => view.style.removeProperty("view-transition-name"));
    }
    requestAnimationFrame(() => said.announce(`Shuffled: ${mood}`));
  },
  compare,
  open: () => fileField.click(),
  pick() {
    toggle("pick");
    tell(desk.hasAttribute("data-pick") ? "Press anything to change its color." : "", true);
  },
  full: () => toggle("full"),
  together(button) {
    bench.together = !bench.together;
    button.setAttribute("aria-pressed", String(bench.together));
  },
  keep(button) {
    const what = button.dataset["keep"] ?? "";
    if (!bench.kept.delete(what)) bench.kept.add(what);
    button.setAttribute("aria-pressed", String(bench.kept.has(what)));
  },
  auto: (button) => wheels.auto(button),
  fit: () => wheels.fit(),
  pipette: () => void wheels.pipette(),
  settle: () => bench.change(() => bench.settleMoved()),
  glass: () => void chooseStyle("glass"),
  download: () => handover.download(),
};
document.addEventListener("click", (event) => {
  const button = (event.target as Element).closest<HTMLElement>("[data-do]");
  if (!button) return;
  actions[button.dataset["do"] ?? ""]?.(button);
  // A menu closes when something in it was chosen.
  button.closest<HTMLElement>("[role='menu'][popover]")?.hidePopover();
});

desk.addEventListener("change", (event) => {
  const { name, value } = event.target as HTMLInputElement;
  if (name === "style") void chooseStyle(value);
  else if (name === "mode") {
    bench.mode = value as Mode;
    bench.show();
  } else if (name === "from") bench.change(() => bench.startFrom(value));
  else if (name === "bank") wheels.choose(value);
  else if (name === "width") desk.dataset["width"] = value;
  else if (name === "tab") desk.dataset["tab"] = value;
});
// The styles are on their way before one is chosen.
find(".monitor-styles").addEventListener(
  "pointerenter",
  () => {
    for (const style of styles) sheets.load(style).catch(() => {});
  },
  { once: true },
);

nameField.addEventListener("change", () => {
  const typed = nameField.value.trim();
  bench.change((draft) => {
    draft.name = nameFrom(typed) || firstName;
    // "Ocean Blue" is a name for people. The one in the code is ocean-blue.
    if (typed !== draft.name && typed) draft.label = typed;
  });
  nameField.value = bench.draft.name;
});
nameField.addEventListener("keydown", (event) => {
  if (event.key === "Enter") nameField.blur();
});

fileField.addEventListener("change", () => {
  openFile(fileField.files?.[0]);
  fileField.value = "";
});
desk.addEventListener("dragover", (event) => {
  if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
});
desk.addEventListener("drop", (event) => {
  if (!event.dataTransfer?.files.length) return;
  event.preventDefault();
  openFile(event.dataTransfer.files[0]);
});

// ---- Picking a color by touching a piece of the monitor ----

const pieceAt = (event: Event) =>
  (event.target as Element).closest<HTMLElement>("[data-edit]") ?? view;
function mark(piece?: HTMLElement) {
  for (const one of all("[data-picked]")) delete one.dataset["picked"];
  if (piece && piece !== view) piece.dataset["picked"] = "";
}
view.addEventListener("pointerover", (event) => {
  if (desk.hasAttribute("data-pick")) mark(pieceAt(event));
});
view.addEventListener("pointerleave", () => mark());
view.addEventListener(
  "click",
  (event) => {
    if (!desk.hasAttribute("data-pick")) return;
    event.preventDefault();
    event.stopPropagation();
    const key = pieceAt(event).dataset["edit"] ?? "base-200";
    toggle("pick", false);
    toggle("full", false);
    tell("");
    mark();
    const tab = key === "field" ? "shape" : "color";
    desk.dataset["tab"] = tab;
    press("tab", tab);
    if (key === "field") shape.show("fields");
    else wheels.reveal(key);
  },
  { capture: true },
);

// ---- The keyboard ----

const shortcuts: Record<string, string> = { s: "shuffle", c: "compare", f: "full", p: "pick" };
document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (isTyping(event.target) || document.querySelector("dialog[open]")) return;
  if ((event.ctrlKey || event.metaKey) && (key === "z" || key === "y")) {
    event.preventDefault();
    if (key === "y" || event.shiftKey) bench.redo();
    else bench.undo();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (key === "escape") {
    if (desk.hasAttribute("data-pick")) actions["pick"]?.(desk);
    else toggle("full", false);
  }
  const action = shortcuts[key];
  if (!action || (narrow.matches && action === "pick")) return;
  event.preventDefault();
  actions[action]?.(desk);
});

// ---- On ----

mountClipboard(document, scope, {
  getText: (button) =>
    button.id === "color-copy" ? find<HTMLInputElement>("#color-code").value : undefined,
});
bench.show();
autoInit(scope);
void sheets
  .wear(bench.style)
  .catch(() => (bench.style = "standard"))
  // Once more, because only now the style can say how it mixes quiet text.
  .then(() => {
    bench.show();
    desk.dataset["ready"] = "";
  });
