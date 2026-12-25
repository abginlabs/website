// The words, numbers, icons, pictures and rows of a widget, found in its HTML. No widget is named here: what one of them
// has of its own is in its file of @abgin/widgets/about.

import type { Setting } from "@abgin/widgets/about";
import { actions, button, field, h, nodes, segmented, select, type Child } from "./dom";
import { pictureChooser } from "./fields";
import { isElement, isText, parse, setAttr } from "./html";
import { iconField } from "./icon-field";
import { iconOf } from "./icons";
import { LISTS, NAMES, PARTS, SHOW, type List } from "./parts";
import { fits, settingField } from "./settings";
import { about, bodyOf, edit, ownName, S, sample } from "./store";

/** The field that changes a piece of the widget: a press on the piece in the preview leads to it. */
export const fields = new WeakMap<Node, HTMLElement>();
export interface Row {
  readonly box: HTMLDetailsElement;
  /** Makes the fields of a closed row. */
  readonly open: () => void;
}
/** The row that a piece of the widget is in. */
export const rowOf = new WeakMap<Node, Row>();

const written = (element: Element): boolean =>
  (about().written ?? []).some((what) => !what.startsWith("--") && element.matches(what));
const nameOf = (element: Element): string =>
  ownName(element) ??
  Object.entries(NAMES).find(([match]) => element.matches(match))?.[1] ??
  "Words";
/** Where a piece is in the widget, such as 0.1.2: it names its field while the panel is drawn again. */
function keyOf(node: Node): string {
  const path: number[] = [];
  for (let at = node; at !== S.widget && at.parentNode; at = at.parentNode)
    path.unshift([...at.parentNode.childNodes].indexOf(at as ChildNode));
  return path.join(".");
}

/* ---- One piece ---- */

/** A name for a screen reader that says the same as a text changes with it. */
function retell(from: string, to: string, near: Element): void {
  const row = near.closest("li");
  const box = row ?? S.widget;
  const twins = row && about().twins;
  for (const element of [
    box,
    ...box.querySelectorAll("[aria-label]"),
    ...(twins ? S.widget.querySelectorAll(twins) : []),
  ])
    if (from && element.getAttribute("aria-label") === from) element.setAttribute("aria-label", to);
}
function textField(node: Text, element: Element): HTMLElement {
  const [, start = "", text = "", end = ""] = /^(\s*)([\s\S]*?)(\s*)$/.exec(node.data) ?? [];
  let was = text;
  const type = (): void => {
    const now = input.value.replace(/\s+/g, " ").trim();
    edit(
      () => {
        node.data = `${start}${now}${end}`;
        retell(was, now, element);
      },
      { key: `text:${keyOf(node)}`, numbers: true },
    );
    was = now;
  };
  const long = element.matches(".widget-text");
  const input =
    long || text.length > 44
      ? h("textarea", {
          class: "textarea textarea-sm",
          rows: long ? 4 : 2,
          value: text,
          on: { input: type },
        })
      : h("input", {
          class: "input input-sm",
          value: text,
          autocomplete: "off",
          on: { input: type },
        });
  const box = field(nameOf(element), input);
  fields.set(node, box);
  if (!fields.has(element)) fields.set(element, box);
  return box;
}
/** A title or a value that the widget's script writes, until people write one. */
function autoField(element: Element): HTMLElement {
  const input = h("input", {
    class: "input input-sm",
    placeholder: "Written by itself",
    autocomplete: "off",
    on: {
      change: () => {
        const text = input.value.trim();
        if (text)
          edit(
            () => {
              element.replaceChildren(text);
            },
            { panel: true },
          );
      },
    },
  });
  const box = field(nameOf(element), input);
  fields.set(element, box);
  return box;
}
function imageField(image: Element): HTMLElement {
  const face = image.closest(".avatar");
  const choose = pictureChooser("Choose a picture", image.getAttribute("src") ?? "", (name) => {
    edit(
      () => {
        image.setAttribute("src", name);
      },
      { panel: true },
    );
  });
  const alt = h("input", {
    class: "input input-sm",
    value: image.getAttribute("alt") ?? "",
    placeholder: "Leave empty if it only decorates",
    on: {
      input: () => {
        edit(
          () => {
            image.setAttribute("alt", alt.value);
          },
          { key: `alt:${keyOf(image)}` },
        );
      },
    },
  });
  const box = h(
    "div",
    { class: "g-field" },
    h("span", { class: "field-label" }, face ? "Face" : "Picture"),
    choose,
    face
      ? button("Back to initials", "arrow-turn-backward", () => {
          edit(
            () => {
              face.replaceChildren("AB");
            },
            { panel: true },
          );
        })
      : field("What it shows, for a screen reader", alt),
  );
  fields.set(image, box);
  return box;
}
const photoField = (face: Element): HTMLElement =>
  pictureChooser("A photo in place of the initials", "", (name) => {
    edit(
      () => {
        const image = parse('<img alt="" />');
        image.setAttribute("src", name);
        face.replaceChildren(image);
      },
      { panel: true },
    );
  });

const settingsOf = (
  element: Element,
  settings: readonly Setting[] = [],
  key: string,
  row?: Element,
): Child[] =>
  settings
    .filter((setting) => fits(element, setting))
    .map((setting) => {
      const target =
        setting.on && setting.as !== "strip" ? element.querySelector(setting.on) : element;
      return target && settingField(setting, target, `${key}:${setting.label}`, row);
    });

/** The marks of a chart have a table of their own. */
const SKIPPED =
  ".widget-message, .widget-stamp, .visually-hidden, .widget-art:not(img), .chart > i";
/** Every field of a part of the widget, in the order it is read. */
function walk(element: Element, row?: Element): Child[] {
  if (element.matches(SKIPPED) || written(element)) return [];
  const list = LISTS.find(({ match }) => element.matches(match));
  if (list && element !== row) return [rowsField(element, list)];
  const key = keyOf(element);
  if (element.localName === "svg") {
    const box = iconField(element, key, about().icons);
    fields.set(element, box);
    return [box];
  }
  const out: Child[] = [];
  if (element.localName === "img") out.push(imageField(element));
  if (element.matches(".widget-title, .widget-value, .widget-note") && !element.childNodes.length)
    out.push(autoField(element));
  for (const node of element.childNodes) {
    if (isElement(node)) out.push(...walk(node, row));
    else if (isText(node) && node.data.trim()) out.push(textField(node, element));
  }
  if (
    element.matches(".avatar") &&
    !element.querySelector("img") &&
    !element.closest(".avatar-group")
  )
    out.push(photoField(element));
  const { without = [] } = about();
  const own = nodes(
    PARTS.filter(({ match }) => element.matches(match)).flatMap(({ options }) =>
      settingsOf(
        element,
        options.filter(({ label }) => !without.includes(label)),
        key,
        row,
      ),
    ),
  );
  const [first] = own;
  if (first instanceof HTMLElement && !fields.has(element)) fields.set(element, first);
  return [...out, ...own];
}

/* ---- Rows ---- */

/** The next row of the sample, while it has one that isn't here yet. */
function sampleRow(list: Element): Element | null {
  const home = [...sample(S.name).querySelectorAll(list.localName)].find(
    (other) => other.className === list.className,
  );
  const row = home?.children[list.childElementCount];
  return row && row.innerHTML !== list.lastElementChild?.innerHTML ? row : null;
}
/** What a closed row says: its first two texts, without the initials of a face. */
function wordsOf(row: Element): string[] {
  const texts: string[] = [];
  const read = (element: Element): void => {
    if (element.matches(".visually-hidden, svg") || written(element)) return;
    for (const node of element.childNodes) {
      if (isElement(node)) read(node);
      else if (isText(node) && node.data.trim()) texts.push(node.data.trim());
    }
  };
  read(row);
  const initials = row.querySelector(".avatar") && texts.length > 1 && (texts[0]?.length ?? 0) < 4;
  return initials ? texts.slice(1) : texts;
}
function rowsField(list: Element, { one, many, own = false, fixed = false }: List): HTMLElement {
  const rows = [...list.children];
  const at = keyOf(list);
  const { twins: twin, rows: settings, most = Infinity, show = {} } = about();
  const twins = twin && list.matches(".widget-rows") ? [...S.widget.querySelectorAll(twin)] : [];
  const change = (run: () => void): void => {
    edit(run, { panel: true, numbers: true });
  };
  const move = (i: number, by: 1 | -1): void => {
    change(() => {
      for (const all of [rows, twins]) {
        const [row, other] = [all[i], all[i + by]];
        if (!row || !other) continue;
        if (by < 0) other.before(row);
        else other.after(row);
      }
      S.open.delete(`row:${at}:${i}`);
      S.open.add(`row:${at}:${i + by}`);
    });
  };
  const boxes = rows.map((row, i) => {
    const key = `row:${at}:${i}`;
    const [first, second] = wordsOf(row);
    const inside = h("div", { class: "g-row-body" });
    const fill = (): void => {
      if (inside.childElementCount) return;
      const mine = twins[i];
      inside.append(
        ...nodes([
          walk(row, row),
          settingsOf(row, own ? settings : [], key, row),
          mine && walk(mine, row),
          actions(
            !fixed &&
              i > 0 &&
              button("Up", "arrow-up-02", () => {
                move(i, -1);
              }),
            !fixed &&
              i < rows.length - 1 &&
              button("Down", "arrow-down-02", () => {
                move(i, 1);
              }),
            !fixed &&
              rows.length > 1 &&
              button("Remove", "delete-02", () => {
                change(() => {
                  row.remove();
                  mine?.remove();
                  S.open.delete(key);
                });
              }),
          ),
        ]),
      );
    };
    const box = h(
      "details",
      { class: "g-row", open: S.open.has(key) },
      h(
        "summary",
        {},
        h("b", {}, first ?? row.getAttribute("aria-label") ?? `${one} ${i + 1}`),
        second && h("span", {}, second),
      ),
      inside,
    );
    box.addEventListener("toggle", () => {
      if (box.open) S.open.add(key);
      else S.open.delete(key);
      if (box.open) fill();
    });
    if (box.open) fill();
    const open = (): void => {
      box.open = true;
      fill();
    };
    for (const piece of [row, ...row.querySelectorAll("*"), ...(twins[i] ? [twins[i]] : [])])
      rowOf.set(piece, { box, open });
    return box;
  });
  const add = (): void => {
    change(() => {
      const row = sampleRow(list) ?? (rows.at(-1)?.cloneNode(true) as Element | undefined);
      if (!row) return;
      row.removeAttribute("aria-current");
      list.append(row);
      const mine = twins.at(-1);
      mine?.after(mine.cloneNode(true));
      S.open.add(`row:${at}:${rows.length}`);
    });
  };
  const name = Object.entries(show).find(([part]) => list.matches(part))?.[1] ?? many;
  return h(
    "div",
    { class: "g-field" },
    h(
      "div",
      { class: "g-field-head" },
      h("span", { class: "field-label" }, name),
      h("span", { class: "g-state" }, String(rows.length)),
    ),
    h("div", { class: "g-rows" }, boxes),
    !fixed &&
      !(own && rows.length >= most) &&
      actions(button(`Add a ${one}`, "plus-sign", add, { look: "btn-soft" })),
  );
}

/* ---- Parts people may leave out ---- */

/** The parts the sample has, each under its closest name: a badge in the note is a badge, not a note. */
function mayGo(): [match: string, name: string][] {
  const whole = sample(S.name);
  const seen = new Set<Element>();
  const parts = Object.entries({ ...SHOW, ...about().show }).reverse();
  return parts
    .filter(([match]) => {
      const there = [...whole.querySelectorAll(match)];
      if (!there.length || there.some((part) => seen.has(part))) return false;
      there.forEach((part) => seen.add(part));
      return true;
    })
    .reverse();
}
const like = (a: Element, b: Element): boolean =>
  a.localName === b.localName &&
  (a.classList[0] ?? "") === (b.classList[0] ?? "") &&
  ["data-unit", "data-for"].every((name) => a.getAttribute(name) === b.getAttribute(name));
/** Puts a part of the sample back where it stood: under the same parents, before what came after it. */
function lay(part: Element, html: string, from: Element, to: Element): void {
  const path: Element[] = [];
  for (let up = part.parentElement; up && up !== from; up = up.parentElement) path.unshift(up);
  const home = path.reduce(
    (at, step) => [...at.children].find((child) => like(child, step)) ?? at,
    to,
  );
  let before: ChildNode | undefined;
  for (let after = part.nextSibling; after && !before; after = after.nextSibling) {
    const next = after;
    before = [...home.childNodes].find((child) =>
      isElement(next) ? isElement(child) && like(child, next) : isText(child),
    );
  }
  home.insertBefore(parse(html), before ?? null);
}
function show(match: string, on: boolean): void {
  const key = `${S.name} ${match}`;
  if (!on) {
    const gone = [...S.widget.querySelectorAll(match)];
    S.stash.set(
      key,
      gone.map((part) => part.outerHTML),
    );
    gone.forEach((part) => {
      part.remove();
    });
    return;
  }
  const whole = sample(S.name);
  const kept = [...(S.stash.get(key) ?? [])];
  const put = (part: Element, from: Element, to: Element): void => {
    lay(part, kept.shift() ?? part.outerHTML, from, to);
  };
  const parts = [...whole.querySelectorAll(match)];
  for (const part of parts.filter((one) => !one.closest("li") || one.matches("li")))
    put(part, whole, S.widget);
  // In a row: every row of the widget gets the part, as the row of the sample at its place has it.
  const lists = new Set(
    parts.flatMap((part) => (part.matches("li") ? [] : (part.closest("li")?.parentElement ?? []))),
  );
  for (const list of lists) {
    const inRows = parts.filter(
      (part) => part.closest("li")?.parentElement === list && !part.matches("li"),
    );
    for (const home of [...S.widget.querySelectorAll(list.localName)].filter((other) =>
      like(other, list),
    ))
      [...home.children].forEach((row, i) => {
        const part = inRows[Math.min(i, inRows.length - 1)];
        const from = part?.closest("li");
        if (part && from && !row.querySelector(match)) put(part, from, row);
      });
  }
}
const chip = ([match, name]: [string, string]): HTMLElement => {
  const on = S.widget.querySelector(match) !== null;
  return h(
    "button",
    {
      type: "button",
      class: "g-chip",
      "aria-pressed": String(on),
      on: {
        click: () => {
          edit(
            () => {
              show(match, !on);
            },
            { panel: true },
          );
        },
      },
    },
    name,
  );
};

/* ---- States ---- */

const STATES = { Normal: "", Loading: "loading", Empty: "empty", Error: "error", Old: "old" };
/** The icon of the message, by its name among the icons people choose from. */
const SIGNS: Readonly<Record<string, string>> = { empty: "Inbox", error: "Wifi disconnected" };
const setState = (state: string): void => {
  edit(
    () => {
      const [widget, body] = [S.widget, bodyOf(S.widget)];
      const key = (name: string): string => `${S.name} says ${name}`;
      for (const said of body.querySelectorAll(".widget-message, .widget-stamp")) {
        S.stash.set(key(said.getAttribute("data-for") ?? "old"), [said.outerHTML]);
        said.remove();
      }
      setAttr(widget, "data-state", state || null);
      setAttr(widget, "aria-busy", state === "loading" ? "true" : null);
      const [kept] = S.stash.get(key(state)) ?? [];
      if (state === "old")
        body.append(parse(kept ?? '<p class="widget-note widget-stamp">Updated 2 hours ago</p>'));
      if (state !== "empty" && state !== "error") return;
      const message = parse(
        kept ??
          `<div class="widget-message" data-for="${state}">${iconOf(SIGNS[state] ?? "")}<span></span></div>`,
      );
      if (!kept) message.lastElementChild?.append(about()[state] ?? "");
      body.append(message);
    },
    { panel: true },
  );
};

/* ---- Language ---- */

const LANGUAGES = [
  ["", "The page's own"],
  ["en", "English"],
  ["fa", "فارسی"],
  ["ar", "العربية"],
  ["tr", "Türkçe"],
  ["de", "Deutsch"],
  ["fr", "Français"],
  ["es", "Español"],
  ["it", "Italiano"],
  ["pt", "Português"],
  ["ru", "Русский"],
  ["hi", "हिन्दी"],
  ["zh", "中文"],
  ["ja", "日本語"],
  ["ko", "한국어"],
  ["he", "עברית"],
  ["ur", "اردو"],
] as const;
const FROM_RIGHT = ["fa", "ar", "he", "ur"];
/** What the script of a widget reads from its language, as the browser writes it: fa-u-ca-persian-hc-h23. */
const HOURS = [
  ["", "As the language says"],
  ["h23", "24 hours"],
  ["h12", "12 hours, am and pm"],
] as const;
const CALENDARS = [
  ["", "As the language says"],
  ["gregory", "Gregorian"],
  ["persian", "Persian"],
  ["islamic-umalqura", "Islamic"],
  ["buddhist", "Buddhist"],
  ["hebrew", "Hebrew"],
  ["japanese", "Japanese"],
] as const;
function language(): Child {
  const [base = "", more = ""] = (S.widget.getAttribute("lang") ?? "").split("-u-");
  const speaks = about().speaks ?? [];
  const now = {
    base,
    hours: /hc-(\w+)/.exec(more)?.[1] ?? "",
    calendar: /ca-([a-z-]+?)(?:-hc|$)/.exec(more)?.[1] ?? "",
  };
  const write = (change: Partial<typeof now>): void => {
    edit(
      () => {
        const next = { ...now, ...change };
        const extra = [
          next.calendar && `ca-${next.calendar}`,
          next.hours && `hc-${next.hours}`,
        ].filter(Boolean);
        const lang = extra.length ? `${next.base || "en"}-u-${extra.join("-")}` : next.base;
        setAttr(S.widget, "lang", lang || null);
        if (change.base !== undefined)
          setAttr(
            S.widget,
            "dir",
            next.base ? (FROM_RIGHT.includes(next.base) ? "rtl" : "ltr") : null,
          );
      },
      { panel: true },
    );
  };
  return [
    field(
      "Language",
      select(LANGUAGES, base, (value) => {
        write({ base: value });
      }),
      {
        help: base
          ? "It sets the direction, and how the script writes numbers and dates. The words are yours."
          : undefined,
      },
    ),
    speaks.includes("hours") &&
      field(
        "Hours",
        select(HOURS, now.hours, (hours) => {
          write({ hours });
        }),
      ),
    speaks.includes("calendar") &&
      field(
        "Calendar",
        select(CALENDARS, now.calendar, (calendar) => {
          write({ calendar });
        }),
      ),
  ];
}

const section = (title: string, ...children: Child[]): Child => {
  const all = nodes(children);
  return (
    all.length > 0 &&
    h("section", { class: "g-section" }, h("h2", { class: "g-heading" }, title), all)
  );
};
export function content(): Child {
  const body = bodyOf(S.widget);
  const art = S.widget.querySelector(":scope > img.widget-art");
  const state = S.widget.getAttribute("data-state") ?? "";
  const message = body.querySelector(".widget-message, .widget-stamp");
  const parts = mayGo();
  const { title, options } = about();
  return [
    section(title, art && walk(art), walk(body)),
    section(
      "What it shows",
      parts.length > 0 &&
        h(
          "div",
          { class: "g-chips", role: "group", "aria-label": "What it shows" },
          parts.map(chip),
        ),
    ),
    section(`Settings of ${title.toLowerCase()}`, settingsOf(S.widget, options, "own")),
    section(
      "State",
      segmented("State", STATES, state, setState, "segmented-xs"),
      message &&
        [...message.childNodes].map((node) =>
          isElement(node) ? walk(node) : isText(node) && textField(node, message),
        ),
    ),
    section("Language", language()),
  ];
}
