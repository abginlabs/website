// The fields of the panel: a color, a number, a point in a picture, a picture.

import { code, num, read, type Oklch } from "./color";
import { button, field, glyph, h, toggle, type Child } from "./dom";
import { add, SAMPLES, urlOf } from "./pictures";
import { S } from "./store";

/** The small way back beside a name, there only while something is set. */
const back = (label: string, set: boolean, run: () => void): HTMLButtonElement => {
  const element = button(`${label}: back to its own`, "refresh", run, {
    only: true,
    look: "btn-ghost g-reset",
  });
  element.hidden = !set;
  return element;
};
/** A part of the panel that opens under its button, and stays open when the panel is drawn again. */
export function opener(key: string, editor: HTMLElement, ...children: Child[]): HTMLButtonElement {
  editor.hidden = !S.open.has(key);
  const element = h(
    "button",
    {
      type: "button",
      class: "g-color",
      "aria-expanded": String(!editor.hidden),
      on: {
        click: () => {
          editor.hidden = !editor.hidden;
          element.setAttribute("aria-expanded", String(!editor.hidden));
          if (editor.hidden) S.open.delete(key);
          else S.open.add(key);
        },
      },
    },
    children,
  );
  return element;
}

/* ---- Color ---- */

type Named = readonly (readonly [name: string, color: string])[];
const READY: Named = [
  ["Raspberry", "oklch(52% 0.2 355)"],
  ["Red", "oklch(55% 0.2 25)"],
  ["Orange", "oklch(72% 0.17 52)"],
  ["Yellow", "oklch(88% 0.148 88)"],
  ["Lime", "oklch(86% 0.17 125)"],
  ["Green", "oklch(48% 0.12 155)"],
  ["Teal", "oklch(45% 0.085 200)"],
  ["Sky", "oklch(80% 0.1 225)"],
  ["Blue", "oklch(50% 0.19 258)"],
  ["Violet", "oklch(48% 0.2 295)"],
  ["Pink", "oklch(79% 0.15 355)"],
  ["Lilac", "oklch(94.5% 0.035 300)"],
  ["Sand", "oklch(90% 0.05 85)"],
  ["Night", "oklch(28% 0.06 270)"],
];
/** The colors of the page's theme: a widget that uses one changes with the theme. */
const THEME: Named = [
  ["Main", "var(--ab-color-primary)"],
  ["Second", "var(--ab-color-secondary)"],
  ["Accent", "var(--ab-color-accent)"],
  ["Info", "var(--ab-color-info)"],
  ["Good", "var(--ab-color-success)"],
  ["Warning", "var(--ab-color-warning)"],
  ["Bad", "var(--ab-color-error)"],
];
const GRAY: Oklch = { l: 0.6, c: 0.15, h: 260, alpha: 1 };

export interface ColorField {
  /** Unique in the panel: it says which of them are open. */
  readonly key: string;
  readonly value: string;
  readonly set: (value: string) => void;
  readonly reset?: () => void;
  /** What it says while no color is set. */
  readonly none?: string;
  /** Offers the colors of the theme too. */
  readonly theme?: boolean;
  /** Always open: it is what the section is about. */
  readonly open?: boolean;
  readonly help?: string | undefined;
  readonly extra?: Child;
}
/** A color: a swatch that opens three sliders, a field for its code, and ready colors. */
export function colorField(
  label: string,
  {
    key,
    value,
    set,
    reset,
    none = "By itself",
    theme = false,
    open = false,
    help,
    extra,
  }: ColorField,
): HTMLElement {
  let now = value;
  const where = (): Element => document.querySelector("#stage .widget") ?? document.body;
  const seen = (): Oklch => read(now, where()) ?? GRAY;
  const well = h("span", { class: "g-well" });
  const says = h("span", { class: "g-state" });
  const undo =
    reset &&
    back(label, now !== "", () => {
      now = "";
      reset();
      show();
    });
  const slide = (
    name: string,
    max: number,
    step: number,
    change: (value: number) => Partial<Oklch>,
  ) => {
    const input = h("input", {
      type: "range",
      class: "range range-sm",
      min: 0,
      max,
      step,
      "aria-label": `${label}: ${name}`,
      on: {
        input: () => {
          write(code({ ...seen(), ...change(Number(input.value)) }), input);
        },
      },
    });
    return { input, row: h("label", { class: "g-slide" }, h("span", {}, name), input) };
  };
  // Black, gray and white have no color to turn, so they get some first.
  const hue = slide("Color", 360, 1, (h) => {
    const { l, c } = seen();
    return c < 0.02 ? { h, c: 0.12, l: Math.min(Math.max(l, 0.35), 0.85) } : { h };
  });
  const strength = slide("Strength", 0.37, 0.002, (v) => ({ c: v }));
  const light = slide("Light", 100, 0.5, (v) => ({ l: v / 100 }));
  const text = h("input", {
    class: "input input-sm g-code-field",
    spellcheck: "false",
    autocomplete: "off",
    "aria-label": `${label}: code`,
    placeholder: "oklch, hex or a name",
    on: {
      change: () => {
        const typed = text.value.trim();
        if (!typed) return reset?.();
        const color = read(typed, where());
        text.setAttribute("aria-invalid", String(!color));
        if (color) write(typed.startsWith("var(") ? typed : code(color));
      },
    },
  });
  const ready = theme ? [...THEME, ...READY.slice(0, 7)] : READY;
  const dots = ready.map(([name, color]) =>
    h("button", {
      type: "button",
      class: "g-dot",
      style: `--c: ${color}`,
      "aria-label": name,
      title: name,
      on: {
        click: () => {
          write(color);
        },
      },
    }),
  );
  const editor = h(
    "div",
    { class: "g-editor" },
    h("div", { class: "g-dots", role: "group", "aria-label": `${label}: ready colors` }, dots),
    h("div", { class: "g-slides" }, hue.row, strength.row, light.row),
    text,
    extra,
  );
  /** Everything but the slider in hand, which already says it. */
  function show(hand?: HTMLInputElement): void {
    const color = seen();
    well.style.setProperty("--c", now || "transparent");
    well.toggleAttribute("data-none", !now);
    says.textContent = now ? (THEME.find(([, value]) => value === now)?.[0] ?? now) : none;
    if (undo) undo.hidden = !now;
    if (hand !== hue.input) hue.input.value = String(color.h);
    if (hand !== strength.input) strength.input.value = String(color.c);
    if (hand !== light.input) light.input.value = String(color.l * 100);
    // Each track shows what the slider would make of the color.
    const track = ({ input }: typeof hue, at: (share: number) => Partial<Oklch>): void => {
      const stops = Array.from({ length: 13 }, (_, i) =>
        code({ ...color, alpha: 1, ...at(i / 12) }),
      );
      input.style.setProperty("--g-track", `linear-gradient(90deg, ${stops.join(", ")})`);
    };
    const clear = { l: Math.min(0.8, Math.max(0.5, color.l)), c: Math.max(0.09, color.c) };
    track(hue, (share) => ({ ...clear, h: share * 359.9 }));
    track(strength, (share) => ({ c: share * 0.37 }));
    track(light, (share) => ({ l: share }));
    if (document.activeElement !== text) text.value = now;
    dots.forEach((dot, i) => {
      dot.setAttribute("aria-pressed", String(ready[i]?.[1] === now));
    });
  }
  function write(color: string, hand?: HTMLInputElement): void {
    now = color;
    text.removeAttribute("aria-invalid");
    set(color);
    show(hand);
  }
  show();
  const name = h("span", { class: "g-color-name" }, h("span", {}, label), says);
  return h(
    "div",
    { class: "g-field" },
    !open && h("div", { class: "g-color-row" }, opener(`color:${key}`, editor, well, name), undo),
    editor,
    help && h("p", { class: "field-hint" }, help),
  );
}

const FADE = /^linear-gradient\(\s*((?:oklch|var)\([^()]*\))\s*,\s*((?:oklch|var)\([^()]*\))\s*\)$/;
/** A color, or one that fades into a second one. */
export function paintField(
  label: string,
  key: string,
  value: string,
  help: string | undefined,
  put: (value: string | null, panel: boolean) => void,
): Child {
  let [, first = value, second = ""] = FADE.exec(value) ?? [];
  const save = (panel = false): void => {
    put(first ? (second ? `linear-gradient(${first}, ${second})` : first) : null, panel);
  };
  const fade = toggle("Fade into a second color", second !== "", (on) => {
    const color = read(first) ?? { l: 0.7, c: 0.12, h: 240, alpha: 1 };
    first ||= code(color);
    second = on ? code({ ...color, l: Math.max(0.12, color.l - 0.18), alpha: 1 }) : "";
    save(true);
  });
  return [
    colorField(label, {
      key,
      value: first,
      help,
      extra: fade,
      set: (color) => {
        first = color;
        save();
      },
      reset: () => {
        first = second = "";
        save(true);
      },
    }),
    second &&
      colorField(`${label}, below`, {
        key: `${key}:below`,
        value: second,
        set: (color) => {
          second = color;
          save();
        },
      }),
  ];
}

/* ---- Numbers ---- */

export interface SliderField {
  /** Null while it is left alone. */
  readonly value: number | null;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly unit?: string;
  /** Where the slider stands while it is left alone. */
  readonly auto?: number | undefined;
  readonly none?: string;
  readonly help?: string | undefined;
  readonly set: (value: number) => void;
  readonly reset?: () => void;
}
export function slider(
  label: string,
  {
    value,
    min,
    max,
    step = 1,
    unit = "",
    auto = (min + max) / 2,
    none = "By itself",
    help,
    set,
    reset,
  }: SliderField,
): HTMLDivElement {
  const show = (now: number | null): string => (now === null ? none : `${num(now, 2)}${unit}`);
  const says = h("output", { class: "g-state" }, show(value));
  const input = h("input", {
    type: "range",
    class: "range range-sm",
    min,
    max,
    step,
    value: String(value ?? auto),
    on: {
      input: () => {
        says.textContent = show(Number(input.value));
        if (undo) undo.hidden = false;
        set(Number(input.value));
      },
    },
  });
  const undo: HTMLButtonElement | undefined =
    reset &&
    back(label, value !== null, () => {
      reset();
      if (undo) undo.hidden = true;
      says.textContent = none;
      input.value = String(auto);
    });
  return field(label, input, { says, reset: undo, help });
}

/* ---- Pictures ---- */

/** The point of a picture that always shows, set by a press, a pull or the arrow keys. */
export function focusPad(
  label: string,
  name: string,
  value: string,
  set: (value: string) => void,
): HTMLElement {
  const [, across = "50", down = "50"] = /([\d.]+)%\s+([\d.]+)%/.exec(value) ?? [];
  let [x, y] = [Number(across), Number(down)];
  const dot = h("i");
  const pad = h(
    "div",
    {
      class: "g-pad",
      tabindex: 0,
      role: "group",
      "aria-roledescription": "Point in a picture",
      "aria-label": `${label}. Move with the arrow keys.`,
    },
    h("img", { src: urlOf(name), alt: "", draggable: "false" }),
    dot,
  );
  const show = (): void => {
    dot.style.left = `${x}%`;
    dot.style.top = `${y}%`;
  };
  const go = (right: number, bottom: number): void => {
    [x, y] = [right, bottom].map((at) => Math.round(Math.min(100, Math.max(0, at)))) as [
      number,
      number,
    ];
    show();
    set(`${x}% ${y}%`);
  };
  const at = (event: PointerEvent): void => {
    const box = pad.getBoundingClientRect();
    go(
      ((event.clientX - box.left) / box.width) * 100,
      ((event.clientY - box.top) / box.height) * 100,
    );
  };
  pad.addEventListener("pointerdown", (event) => {
    pad.setPointerCapture(event.pointerId);
    at(event);
  });
  pad.addEventListener("pointermove", (event) => {
    if (pad.hasPointerCapture(event.pointerId)) at(event);
  });
  const STEPS: Readonly<Record<string, readonly [number, number]>> = {
    ArrowLeft: [-4, 0],
    ArrowRight: [4, 0],
    ArrowUp: [0, -4],
    ArrowDown: [0, 4],
  };
  pad.addEventListener("keydown", (event) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    go(x + step[0], y + step[1]);
  });
  show();
  return field(label, pad);
}

/** Choose a picture, or drop one here. */
export function pictureChooser(
  label: string,
  name: string,
  take: (name: string) => void,
): HTMLElement {
  const wrong = h("p", { class: "field-error", role: "alert" });
  const got = (file: File | undefined): void => {
    if (!file) return;
    wrong.textContent = "";
    zone.setAttribute("aria-busy", "true");
    add(file)
      .then(take)
      .catch((error: unknown) => {
        wrong.textContent = error instanceof Error ? error.message : String(error);
      })
      .finally(() => {
        zone.removeAttribute("aria-busy");
      });
  };
  const input = h("input", {
    type: "file",
    class: "visually-hidden",
    accept: "image/*",
    "aria-label": label,
    on: {
      change: () => {
        got(input.files?.[0]);
        input.value = "";
      },
    },
  });
  const over = (event: DragEvent, on: boolean): void => {
    event.preventDefault();
    zone.toggleAttribute("data-over", on);
  };
  const zone = h(
    "label",
    {
      class: "g-drop",
      on: {
        dragover: (event) => {
          over(event, true);
        },
        dragleave: (event) => {
          over(event, false);
        },
        drop: (event) => {
          over(event, false);
          got(event.dataTransfer?.files[0]);
        },
      },
    },
    name ? h("img", { src: urlOf(name), alt: "" }) : glyph("image-01"),
    h(
      "span",
      {},
      h("b", {}, name ? "Change the picture" : "Choose a picture"),
      h("small", {}, name || "or drop one here"),
    ),
    input,
  );
  return h("div", { class: "g-field" }, zone, wrong);
}
export const samplePictures = (now: string, take: (name: string) => void): HTMLElement =>
  h(
    "div",
    { class: "g-samples", role: "group", "aria-label": "Pictures to try" },
    Object.entries(SAMPLES).map(([name, src]) =>
      h(
        "button",
        {
          type: "button",
          "aria-label": `Use ${name}`,
          "aria-pressed": String(name === now),
          on: {
            click: () => {
              take(name);
            },
          },
        },
        h("img", { src, alt: "" }),
      ),
    ),
  );
