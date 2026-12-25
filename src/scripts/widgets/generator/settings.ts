// One setting of a widget or of a part of it: a field that shows a value of the widget's HTML and writes it back.

import type { Setting } from "../../../lib/widgets/about/types";
import { num } from "./color";
import { actions, button, field, glyph, h, select, toggle, type Child } from "./dom";
import { colorField, focusPad, paintField, slider } from "./fields";
import { getStyle, isText, parse, setAttr, setStyle, swapClass } from "./html";
import { redraw } from "./icon-field";
import { edit, numberIn, S, twinOf, type EditOptions } from "./store";

/* ---- Where a value is kept ---- */

export function get(element: Element, setting: Setting): string | null {
  if (setting.has) return element.classList.contains(setting.has) ? "" : null;
  if (setting.class)
    return (
      Object.values(setting.class).find((name) => name && element.classList.contains(name)) ?? null
    );
  if (setting.attr) return element.getAttribute(setting.attr);
  return (setting.set && getStyle(element, setting.set)) || null;
}
function put(element: Element, setting: Setting, value: string | null): void {
  if (setting.has) element.classList.toggle(setting.has, value !== null);
  else if (setting.class) swapClass(element, Object.values(setting.class), value);
  else if (setting.attr) setAttr(element, setting.attr, value);
  else if (setting.set) setStyle(element, setting.set, value);
  if (setting.mirror) setStyle(element, setting.mirror, value);
}
export const tinted = (): boolean => S.widget.getAttribute("data-theme") === "tint";
/** Whether a setting makes sense here: some only on one kind of a part, some only while the widget looks as its page. */
export const fits = (element: Element, { when, unless, page }: Setting): boolean =>
  (!when || element.matches(when)) && !(unless && element.matches(unless)) && !(page && tinted());

/** What looks again after every change, until the panel is drawn anew. */
export const watching: (() => void)[] = [];

/* ---- Lists in an attribute ---- */

const listOf = (text: string | null): string[] => {
  const all = (text ?? "").trim();
  if (all.startsWith("["))
    try {
      return (JSON.parse(all) as unknown[]).map(String);
    } catch {
      return [];
    }
  return all ? all.split(",").map((item) => item.trim()) : [];
};
const listText = (all: readonly string[]): string =>
  all.some((item) => /[,"]/.test(item)) ? JSON.stringify(all) : all.join(", ");
const plain = (all: readonly string[]): string => all.map((text) => numberIn(text) ?? 0).join(", ");

/* ---- The settings ---- */

const ZONES = Intl.supportedValuesOf("timeZone");
const cityOf = (zone: string): string => (zone.split("/").at(-1) ?? zone).replaceAll("_", " ");
const MONEY = "USD EUR GBP IRR AED TRY JPY CNY INR CAD AUD CHF SEK".split(" ");
const FORMATS = [
  ["", "As they are: 12,400"],
  ["compact", "Short: 12K"],
  ["percent", "A share: 52%"],
  ["currency", "Money"],
] as const;

/** `row` is the row the setting belongs to, if it is one of a row. */
export function settingField(
  setting: Setting,
  element: Element,
  key: string,
  row?: Element,
): Child {
  const { label, help, unit = "", min = 0, max = 100 } = setting;
  const twin = setting.twin ? twinOf(element) : null;
  const now = get(element, setting);
  const write = (value: string | null, options: EditOptions = {}, after?: () => void): void => {
    edit(
      () => {
        put(element, setting, value);
        if (twin) put(twin, setting, value);
        if (value) {
          for (const [name, more] of Object.entries(setting.brings ?? {}))
            S.widget.setAttribute(name, more);
          for (const name of setting.drops ?? []) setStyle(S.widget, name, null);
        }
        after?.();
      },
      { key, ...options },
    );
  };
  switch (setting.as) {
    case "switch":
      return switchField(setting, element);
    case "choice": {
      const items = Object.entries(setting.class ?? setting.values ?? {}).map(
        ([name, value]) => [value ?? "", name] as const,
      );
      const panel = Boolean(setting.brings ?? setting.drops);
      return field(
        label,
        select(
          items,
          now ?? "",
          (value) => {
            write(value || null, { panel });
          },
          { other: "Another one" },
        ),
        { help },
      );
    }
    case "color":
      return colorField(label, {
        key,
        value: now ?? "",
        theme: true,
        help,
        set: write,
        reset: () => {
          write(null);
        },
      });
    case "paint":
      return paintField(label, key, now ?? "", help, (value, panel) => {
        write(value, { panel });
      });
    case "share": {
      const percent = (): number => Math.round((Number(get(element, setting)) || 0) * 100);
      const box = slider(label, {
        value: percent(),
        min,
        max,
        unit: "%",
        set: (v) => {
          write(num(v / 100, 2));
        },
      });
      // The number beside it can move it too.
      watching.push(() => {
        const [input, says] = [box.querySelector("input"), box.querySelector("output")];
        if (!input || !says || Number(input.value) === percent()) return;
        input.value = String(percent());
        says.textContent = `${percent()}%`;
      });
      return box;
    }
    case "number":
    case "length": {
      const rem = setting.as === "length";
      return slider(label, {
        value: now === null ? null : Number.parseFloat(now),
        min,
        max,
        step: setting.step ?? (rem ? 0.25 : 1),
        unit: rem ? " rem" : unit,
        auto: setting.auto,
        help,
        set: (value) => {
          write(rem ? `${num(value)}rem` : `${num(value, 2)}${unit}`);
        },
        reset: () => {
          write(null);
        },
      });
    }
    case "text":
    case "time": {
      const input = h("input", {
        class: "input input-sm",
        type: setting.as,
        value: now ?? "",
        on: {
          input: () => {
            write(input.value || null);
          },
        },
      });
      return field(label, input, { help });
    }
    case "moment": {
      const date = new Date(now ?? Date.now());
      const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
      const input = h("input", {
        class: "input input-sm",
        type: "datetime-local",
        value: Number.isNaN(local.getTime()) ? "" : local.toISOString().slice(0, 16),
        on: {
          change: () => {
            const moment = new Date(input.value);
            if (!Number.isNaN(moment.getTime())) write(moment.toISOString().replace(".000", ""));
          },
        },
      });
      return field(label, input, {
        help: "In your own time. The code has the same moment for everyone.",
      });
    }
    case "zone":
      return zoneField(label, now, row, write);
    case "days":
      return daysField(label, now, write);
    case "strip":
      return stripField(setting, element);
    case "focus": {
      const image = setting.of ? S.widget.querySelector(setting.of) : element;
      const name = image?.getAttribute("src");
      return name && focusPad(label, name, now ?? "", write);
    }
    case "format": {
      const money = now?.startsWith("currency:") ? now.slice(9) : "";
      return [
        field(
          label,
          select(FORMATS, money ? "currency" : (now ?? ""), (value) => {
            write(value === "currency" ? "currency:USD" : value || null, { panel: true });
          }),
        ),
        money &&
          field(
            "Currency",
            select(
              [...new Set([money, ...MONEY])].map((name) => [name, name] as const),
              money,
              (value) => {
                write(`currency:${value}`);
              },
            ),
          ),
      ];
    }
    case "series":
      return seriesField(element, key);
    case "grid":
      return gridField(element, key);
  }
}

/** On or off, with what comes and goes along: a dot, a word for a screen reader, another icon on a button. */
function switchField(setting: Setting, element: Element): HTMLElement {
  const { attr, has, value = "", one, turns } = setting;
  const adds = (setting.adds ?? []).map((piece) => {
    const made = parse(piece.html);
    const path = `${piece.in} > ${[made.localName, ...made.classList].join(".")}`;
    return { ...piece, there: () => element.querySelector(path) };
  });
  const now = attr || has ? get(element, setting) !== null : adds.some((piece) => piece.there());
  return toggle(setting.label, now, (on) => {
    edit(
      () => {
        if (on && one && attr)
          for (const other of S.widget.querySelectorAll(`[${attr}]`)) other.removeAttribute(attr);
        if (attr || has) put(element, setting, on ? value : null);
        for (const piece of adds) {
          if (!on) piece.there()?.remove();
          else if (!piece.there()) element.querySelector(piece.in)?.append(parse(piece.html));
        }
        const target = turns && element.querySelector(turns.on);
        if (!target) return;
        const [name, inside] = on ? turns.yes : turns.no;
        target.setAttribute("aria-label", name);
        const icon = target.querySelector("svg");
        if (icon) redraw(icon, inside, icon.cloneNode() as Element);
      },
      { panel: Boolean(one ?? turns) || adds.length > 0 },
    );
  });
}

type Write = (value: string | null, options?: EditOptions, after?: () => void) => void;

function zoneField(
  label: string,
  now: string | null,
  row: Element | undefined,
  write: Write,
): HTMLElement {
  const zones = [...new Set([...ZONES, now ?? "UTC"])].map((zone) => {
    const place = zone.includes("/") ? `, ${(zone.split("/")[0] ?? "").replaceAll("_", " ")}` : "";
    return [zone, `${cityOf(zone)}${place}`] as const;
  });
  const items = row ? zones : [["", "The reader's own time"] as const, ...zones];
  const pick = (zone: string): void => {
    write(zone || null, { panel: true }, () => {
      // The name of the city goes along, unless it is a name of your own.
      const text = (row ?? S.widget).querySelector(row ? "b" : ".widget-title")?.firstChild;
      if (zone && now && text && isText(text) && text.data === cityOf(now))
        text.data = cityOf(zone);
    });
  };
  return field(label, select(items, now ?? "", pick));
}

function daysField(label: string, now: string | null, write: Write): HTMLElement {
  const all = (now ?? "")
    .split(/[\s,]+/)
    .filter(Boolean)
    .sort();
  const save = (days: readonly string[]): void => {
    write([...new Set(days)].sort().join(" ") || null, { panel: true });
  };
  const say = (day: string): string => {
    const date = new Date(`${day}T12:00`);
    return Number.isNaN(date.getTime())
      ? day
      : date.toLocaleDateString("en", { day: "numeric", month: "short" });
  };
  const input = h("input", {
    class: "input input-sm",
    type: "date",
    "aria-label": "Add a day",
    on: {
      change: () => {
        if (input.value) save([...all, input.value]);
      },
    },
  });
  const chips = all.map((day) =>
    h(
      "button",
      {
        type: "button",
        class: "g-day",
        "aria-label": `Take ${say(day)} away`,
        on: {
          click: () => {
            save(all.filter((other) => other !== day));
          },
        },
      },
      say(day),
      glyph("cancel-01"),
    ),
  );
  return field(label, h("div", { class: "g-days" }, chips, input));
}

/** A row of days, each of which steps on with a press. */
function stripField({ label, on = "", attr = "", values = {} }: Setting, element: Element): Child {
  const strip = element.querySelector(on);
  if (!strip) return null;
  const [names, levels] = [Object.keys(values), Object.values(values)];
  const days = [...strip.children];
  const box = h(
    "div",
    { class: "g-strip", role: "group", "aria-label": label },
    days.map((day, i) => {
      const at = (): number => Math.max(0, levels.indexOf(day.getAttribute(attr)));
      const show = (): void => {
        press.dataset["level"] = day.getAttribute(attr) ?? "";
        press.title = names[at()] ?? "";
        press.setAttribute("aria-label", `Day ${i + 1}: ${press.title}`);
      };
      const press = h("button", {
        type: "button",
        on: {
          click: () => {
            edit(() => {
              setAttr(day, attr, levels[(at() + 1) % levels.length] ?? null);
            });
            show();
          },
        },
      });
      show();
      return press;
    }),
  );
  const change = (run: () => void): void => {
    edit(run, { panel: true });
  };
  const [first] = days;
  const fewer = (): void => {
    if (days.length > 1 && first)
      change(() => {
        first.remove();
      });
  };
  const more = (): void => {
    const day = first?.localName ?? "i";
    if (days.length < 40)
      change(() => {
        strip.prepend(parse(`<${day}></${day}>`));
      });
  };
  return field(label, box, {
    help: `Press a day to change it: ${names.join(", ").toLowerCase()}.`,
    says: h(
      "span",
      { class: "g-pair" },
      button("One day less", "minus-sign", fewer, { only: true }),
      button("One day more", "plus-sign", more, { only: true }),
    ),
  });
}

/* ---- The numbers of a chart ---- */

const cell = (
  value: string,
  name: string,
  type: (value: string) => void,
  more = "",
): HTMLInputElement => {
  const input = h("input", {
    class: more,
    value,
    "aria-label": name,
    on: {
      input: () => {
        type(input.value);
      },
    },
  });
  return input;
};

function seriesField(chart: Element, key: string): Child {
  const values = listOf(chart.getAttribute("data-values"));
  const names = listOf(chart.getAttribute("data-labels"));
  const colors = listOf(chart.getAttribute("data-colors"));
  const save = (panel = false): void => {
    edit(
      () => {
        const labels = values.map((_, i) => names[i] ?? "");
        const paints = values.map((_, i) => colors[i] ?? "");
        chart.setAttribute("data-values", plain(values));
        setAttr(chart, "data-labels", labels.some(Boolean) ? listText(labels) : null);
        setAttr(chart, "data-colors", paints.some(Boolean) ? paints.join(", ") : null);
      },
      { key: panel ? "" : `${key}:series`, panel },
    );
  };
  const typed = (list: string[], i: number, name: string): HTMLInputElement =>
    cell(
      list[i] ?? "",
      name,
      (value) => {
        list[i] = value;
        save();
      },
      "input input-sm",
    );
  const rows = values.map((_, i) => {
    const remove = button(
      `Remove ${names[i] || `number ${i + 1}`}`,
      "cancel-01",
      () => {
        if (values.length < 2) return;
        for (const list of [values, names, colors]) list.splice(i, 1);
        save(true);
      },
      { only: true },
    );
    return h(
      "li",
      {},
      typed(names, i, `Name ${i + 1}`),
      typed(values, i, `Number ${i + 1}`),
      remove,
    );
  });
  const add = (): void => {
    values.push(values.at(-1) ?? "10");
    if (names.length) names.push(`New ${values.length}`);
    save(true);
  };
  const open = `${key}:colors`;
  const each = h(
    "details",
    { class: "g-more", open: S.open.has(open) },
    h("summary", {}, "A color for each"),
    values.map((_, i) => {
      const paint = (color: string): void => {
        colors[i] = color;
        save();
      };
      return colorField(names[i] || `Number ${i + 1}`, {
        key: `${key}:${i}`,
        theme: true,
        value: colors[i] ?? "",
        set: paint,
        reset: () => {
          paint("");
        },
      });
    }),
  );
  each.addEventListener("toggle", () => {
    if (each.open) S.open.add(open);
    else S.open.delete(open);
  });
  return h(
    "div",
    { class: "g-field" },
    h("span", { class: "field-label" }, "Names and numbers"),
    h("ol", { class: "g-series" }, rows),
    actions(button("Add a number", "plus-sign", add, { look: "btn-soft" })),
    !chart.matches(".chart-line") && each,
  );
}

function gridField(chart: Element, key: string): Child {
  const columns = listOf(chart.getAttribute("data-columns"));
  const rows = listOf(chart.getAttribute("data-rows"));
  const values = listOf(chart.getAttribute("data-values"));
  const width = columns.length;
  const save = (panel = false): void => {
    edit(
      () => {
        chart.setAttribute("data-values", plain(values));
        chart.setAttribute("data-columns", listText(columns));
        chart.setAttribute("data-rows", listText(rows));
      },
      { key: panel ? "" : `${key}:grid`, panel },
    );
  };
  const typed = (list: string[], i: number, name: string): HTMLInputElement =>
    cell(list[i] ?? "", name, (value) => {
      list[i] = value;
      save();
    });
  /** From the last row to the first, so the places of the others stay right. */
  const eachRow = (run: (end: number) => void): void => {
    for (let row = rows.length; row > 0; row--) run(row * width);
  };
  const change = (label: string, icon: string | null, run: () => void): HTMLButtonElement =>
    button(
      label,
      icon,
      () => {
        run();
        save(true);
      },
      icon ? { look: "btn-soft" } : {},
    );
  const table = h(
    "table",
    {},
    h(
      "thead",
      {},
      h(
        "tr",
        {},
        h("td"),
        columns.map((_, i) => h("th", {}, typed(columns, i, `Name of column ${i + 1}`))),
      ),
    ),
    h(
      "tbody",
      {},
      rows.map((row, y) =>
        h(
          "tr",
          {},
          h("th", {}, typed(rows, y, `Name of row ${y + 1}`)),
          columns.map((column, x) =>
            h("td", {}, typed(values, y * width + x, `${row}, ${column}`)),
          ),
        ),
      ),
    ),
  );
  return h(
    "div",
    { class: "g-field" },
    h("span", { class: "field-label" }, "Numbers"),
    h(
      "div",
      { class: "g-grid", tabindex: 0, role: "region", "aria-label": "Numbers by row and column" },
      table,
    ),
    actions(
      change("Add a column", "plus-sign", () => {
        eachRow((end) => values.splice(end, 0, "0"));
        columns.push(String((Number(columns.at(-1)) || width) + 1));
      }),
      change("Add a row", "plus-sign", () => {
        rows.push(`Row ${rows.length + 1}`);
        values.push(...columns.map(() => "0"));
      }),
      width > 2 &&
        change("Remove the last column", null, () => {
          eachRow((end) => values.splice(end - 1, 1));
          columns.pop();
        }),
      rows.length > 1 &&
        change("Remove the last row", null, () => {
          values.splice(-width);
          rows.pop();
        }),
    ),
  );
}
