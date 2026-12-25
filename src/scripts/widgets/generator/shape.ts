// The knobs of the shape, and the finer settings behind the other keys. A dial that nobody touched says "Auto": the
// style of the widget decides. A press on its number gives it back.
import { parts } from "../../../lib/widgets/generator";
import { all, chosen, find, press } from "../../themes/generator/dom";
import { code, num, read } from "./color";
import { h } from "./dom";
import {
  act,
  color,
  FONTS,
  number,
  put,
  readEdge,
  SHADOW,
  shadowOf,
  SHADOWS,
  SHINES,
  style,
  turn,
  WHITE,
  writeEdge,
} from "./dress";
import { colorField } from "./fields";
import { getStyle, setStyle } from "./html";
import { tinted } from "./settings";
import { bodyOf, S } from "./store";

interface Setting {
  /** Null while the style decides. */
  read(): number | null;
  write(value: number | null): void;
  /** Where the dial stands while the style decides. */
  readonly auto: number;
  say(value: number): string;
  /** Not every widget has the part it is about. */
  there?(): boolean;
}
const rem = (value: number) => `${num(value, 2)} rem`;
const px = (value: number) => (value ? `${num(value, 1)} px` : "None");
const percent = (value: number) => (value ? `${Math.round(value)}%` : "None");

/** A shadow in numbers: sideways, down, softness, spread, and its color. */
const FIRST = "0px 10px 24px -10px oklch(0% 0 0 / 0.35)";
type Lengths = [number, number, number, number];
function shadow() {
  const found = SHADOW.exec(style("--ab-card-depth"));
  if (!found) return null;
  const lengths = found.slice(1, 5).map(Number) as Lengths;
  return { lengths, paint: read(found[5] ?? "") ?? { l: 0, c: 0, h: 0, alpha: 0.35 } };
}
function changeShadow(change: (now: NonNullable<ReturnType<typeof shadow>>) => void) {
  if (!shadow()) put("--ab-card-depth", FIRST);
  const now = shadow();
  if (!now) return;
  change(now);
  const lengths = now.lengths.map((value) => `${num(value, 1)}px`).join(" ");
  put("--ab-card-depth", `${lengths} ${code(now.paint)}`);
}
const shadowPart = (index: 0 | 1 | 2 | 3, auto: number): Setting => ({
  auto,
  read: () => shadow()?.lengths[index] ?? null,
  write: (value) => {
    if (value === null) put("--ab-card-depth", null);
    else changeShadow((now) => (now.lengths[index] = value));
  },
  say: (value) => `${num(value, 1)} px`,
});

const shineStrength = () => Number(/\/ ([\d.]+)\)/.exec(style("--ab-widget-gloss"))?.[1] ?? 0.3);
const shineName = () =>
  Object.keys(SHINES).find(
    (name) => SHINES[name]?.(shineStrength()) === style("--ab-widget-gloss"),
  );

const textOf = (name: string) => bodyOf(S.widget).querySelector(`.widget-${name}`);
const textSize = (name: string, auto: number): Setting => ({
  auto,
  there: () => textOf(name) !== null,
  read: () => {
    const text = textOf(name);
    return text && number(getStyle(text, "font-size"));
  },
  write: (value) => {
    const text = textOf(name);
    if (text) setStyle(text, "font-size", value === null ? null : `${num(value)}rem`);
  },
  say: rem,
});

const SETTINGS: Readonly<Record<string, Setting>> = {
  corners: {
    auto: 1.5,
    read: () => number(style("--ab-card-radius")),
    write: (value) => {
      put("--ab-card-radius", value === null ? null : `${num(value)}rem`);
    },
    say: rem,
  },
  room: {
    auto: 1.25,
    read: () => number(getStyle(bodyOf(S.widget), "--ab-inset")),
    write: (value) => {
      setStyle(bodyOf(S.widget), "--ab-inset", value === null ? null : `${num(value)}rem`);
    },
    say: rem,
  },
  edge: {
    auto: 0,
    read: () => readEdge()?.width ?? null,
    write: (value) => {
      writeEdge(value ? { width: value, color: readEdge()?.color ?? WHITE(0.5) } : null);
    },
    say: px,
  },
  shadow: {
    auto: 35,
    read: () => {
      if (style("--ab-card-depth") === "0 0 transparent") return 0;
      const now = shadow();
      return now && Math.round(now.paint.alpha * 100);
    },
    write: (value) => {
      if (value === null) put("--ab-card-depth", null);
      else if (value === 0) put("--ab-card-depth", "0 0 transparent");
      else changeShadow((now) => (now.paint = { ...now.paint, alpha: value / 100 }));
    },
    say: percent,
  },
  // How high the widget floats: its shadow falls lower and gets softer.
  lift: {
    auto: 10,
    read: () => shadow()?.lengths[1] ?? null,
    write: (value) => {
      if (value === null) put("--ab-card-depth", null);
      else
        changeShadow((now) => {
          now.lengths = [
            now.lengths[0],
            value,
            Math.round(value * 2.2 + 2),
            -Math.round(value * 0.6),
          ];
        });
    },
    say: (value) => `${value} px`,
  },
  shine: {
    auto: 0,
    there: tinted,
    read: () => {
      const now = style("--ab-widget-gloss");
      return now === "" ? null : now === "none" ? 0 : Math.round(shineStrength() * 100);
    },
    write: (value) => {
      const kind = shineName();
      const name = !kind || /^(As|None)/.test(kind) ? "Light from above" : kind;
      put(
        "--ab-widget-gloss",
        value === null ? null : value === 0 ? "none" : (SHINES[name]?.(value / 100) ?? null),
      );
    },
    say: percent,
  },
  sideways: shadowPart(0, 0),
  softness: shadowPart(2, 24),
  spread: shadowPart(3, -10),
  title: textSize("title", 0.9),
  value: textSize("value", 2.5),
  note: textSize("note", 0.85),
  weight: {
    auto: 700,
    there: () => textOf("value") !== null,
    read: () => {
      const text = textOf("value");
      return text && number(getStyle(text, "font-weight"));
    },
    write: (value) => {
      const text = textOf("value");
      if (text) setStyle(text, "font-weight", value === null ? null : String(value));
    },
    say: String,
  },
};

const plate = () => (tinted() ? "--ab-widget-plate" : "--ab-card-bg");

export function mountShape() {
  const module = find(".module-shape");
  const dials = all<HTMLInputElement>("[data-dial]", module);
  const card = find("#part-card");
  const kinds = {
    shadow: find<HTMLSelectElement>("#shadow-kind"),
    shine: find<HTMLSelectElement>("#shine-kind"),
    font: find<HTMLSelectElement>("#font-kind"),
  };
  const fillIn = (select: HTMLSelectElement, items: readonly (readonly [string, string])[]) => {
    select.append(...items.map(([value, label]) => h("option", { value }, label)));
    select.append(h("option", { value: "your own", hidden: true }, "Your own"));
  };
  fillIn(kinds.shadow, SHADOWS);
  fillIn(
    kinds.shine,
    Object.keys(SHINES).map((name) => [name, name] as const),
  );
  fillIn(
    kinds.font,
    FONTS.filter(([value]) => value !== "own"),
  );
  const pick = (select: HTMLSelectElement, value: string) => {
    select.value = value;
    if (select.selectedIndex < 0) select.value = "your own";
  };

  function show() {
    for (const dial of dials) {
      const setting = SETTINGS[dial.dataset["dial"] ?? ""];
      if (!setting) continue;
      const value = setting.read();
      const says = value === null ? "Auto" : setting.say(value);
      const box = dial.parentElement;
      box?.toggleAttribute("data-auto-on", value === null);
      dial.disabled = setting.there?.() === false;
      dial.setAttribute("aria-valuetext", says);
      const said = box?.querySelector<HTMLElement>(".knob-value, output");
      if (said) said.textContent = says;
      const at = value ?? setting.auto;
      if (Number(dial.value) !== at) {
        dial.value = String(at);
        // Abgin's knob turns its hand when it hears of a new value.
        dial.dispatchEvent(new CustomEvent("input", { bubbles: false }));
      }
    }
    pick(kinds.shadow, style("--ab-card-depth"));
    pick(kinds.shine, shineName() ?? "your own");
    kinds.shine.disabled = !tinted();
    pick(kinds.font, style("font-family"));
    for (const key of all("[data-tint]", module)) {
      const name = key.dataset["tint"] === "plate" ? plate() : (key.dataset["tint"] ?? "");
      const now = style(name);
      key.style.setProperty("--ink", now || "transparent");
      key.toggleAttribute("data-auto-on", !now);
      find("small", key).textContent = now ? "Yours" : "Auto";
    }
  }

  module.addEventListener("input", ({ target }) => {
    const { dataset, value } = target as HTMLInputElement;
    const name = dataset["dial"] ?? "";
    if (SETTINGS[name])
      act(`dial ${name}`, () => {
        SETTINGS[name]?.write(Number(value));
      });
  });
  module.addEventListener("click", ({ target }) => {
    const button = (target as Element).closest<HTMLElement>("button");
    const name = button?.dataset["auto"] ?? "";
    if (SETTINGS[name])
      act("", () => {
        SETTINGS[name]?.write(null);
      });
  });
  module.addEventListener("change", ({ target }) => {
    const { name } = target as HTMLInputElement;
    if (name === "shape-page")
      for (const part of all("[data-shape]", module))
        part.hidden = part.dataset["shape"] !== chosen("shape-page");
    else if (target === kinds.shadow)
      turn(() => {
        put("--ab-card-depth", shadowOf(kinds.shadow.value));
      });
    else if (target === kinds.shine)
      turn(() => {
        put("--ab-widget-gloss", SHINES[kinds.shine.value]?.(0.3) ?? null);
      });
    else if (target === kinds.font)
      turn(() => {
        put("font-family", kinds.font.value);
      });
  });

  // ---- The color of one part, on a card ----

  for (const key of all("[data-tint]", module))
    key.addEventListener(
      "click",
      () => {
        const name = key.dataset["tint"] === "plate" ? plate() : (key.dataset["tint"] ?? "");
        const [, label = ""] = parts.find(([value]) => value === key.dataset["tint"]) ?? [];
        const write = (value: string | null) => {
          act(name, () => {
            put(name, value);
          });
        };
        card.replaceChildren(
          h("h2", {}, label),
          colorField(label, {
            key: "part",
            open: true,
            theme: !tinted(),
            value: style(name) || color(),
            set: write,
          }),
          h(
            "button",
            {
              type: "button",
              class: "btn btn-sm",
              on: {
                click: () => {
                  write(null);
                  card.hidePopover();
                },
              },
            },
            "Back to auto",
          ),
        );
      },
      { capture: true },
    );

  return {
    show,
    press: (page: string) => {
      press("shape-page", page, module);
    },
  };
}
