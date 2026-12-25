// Small helpers that build the panel from Abgin's components.

import { drawGlyph } from "./glyphs";

export type Child = Node | string | null | undefined | false | readonly Child[];
type Listeners = {
  readonly [K in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[K]) => void;
};
type Value = string | number | boolean | null | undefined;
interface Props {
  readonly on?: Listeners;
  readonly [attribute: string]: Value | Listeners;
}

/** What is left of children: a condition that is false adds nothing. */
export const nodes = (children: readonly Child[]): (Node | string)[] =>
  children.flatMap((child) => {
    if (!child) return [];
    return typeof child === "string" || child instanceof Node ? [child] : nodes(child);
  });

/** An element with its attributes and its listeners; true is an attribute without a value, and null or false is none. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  { on, ...attributes }: Props = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes) as [string, Value][])
    if (value !== null && value !== undefined && value !== false)
      element.setAttribute(name, value === true ? "" : String(value));
  // The value of an input is no attribute: a text of its own would win over it.
  if ("value" in element && typeof attributes["value"] === "string")
    element.value = attributes["value"];
  for (const [type, run] of Object.entries(on ?? {}))
    element.addEventListener(type, run as (event: Event) => void);
  element.append(...nodes(children));
  return element;
}

let count = 0;
const uid = (): string => `g${++count}`;

/** The element of the page with this id. */
export function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
}

export function glyph(name: string): HTMLElement {
  const box = h("span", { class: "g-glyph", "aria-hidden": "true" });
  box.innerHTML = drawGlyph(name);
  return box;
}

export interface ButtonLook {
  readonly look?: string;
  /** Only the icon is seen; the label is its name. */
  readonly only?: boolean;
  readonly pressed?: boolean;
}
export const button = (
  label: string,
  icon: string | null,
  run: () => void,
  { look = "btn-ghost", only = false, pressed }: ButtonLook = {},
): HTMLButtonElement =>
  h(
    "button",
    {
      type: "button",
      class: `btn btn-sm ${look}${only ? " btn-circle" : ""}`,
      "aria-label": only && label,
      title: only && label,
      "aria-pressed": pressed === undefined ? null : String(pressed),
      on: { click: run },
    },
    icon && glyph(icon),
    !only && label,
  );

/** One of a few, all in sight. */
export function segmented(
  label: string,
  items: Readonly<Record<string, string>>,
  now: string,
  pick: (value: string) => void,
  more = "",
): HTMLFieldSetElement {
  const name = uid();
  return h(
    "fieldset",
    { class: `segmented segmented-block segmented-sm ${more}`, "aria-label": label },
    Object.entries(items).map(([text, value]) =>
      h(
        "label",
        { class: "segmented-item" },
        h("input", {
          type: "radio",
          name,
          value,
          checked: value === now,
          on: {
            change: () => {
              pick(value);
            },
          },
        }),
        text,
      ),
    ),
  );
}

/** One of several, by the name people read. A value that is none of them shows as `other`. */
export function select(
  items: readonly (readonly [value: string, label: string])[],
  now: string,
  pick: (value: string) => void,
  { other, label }: { other?: string; label?: string } = {},
): HTMLSelectElement {
  const known = items.some(([value]) => value === now);
  const element = h(
    "select",
    {
      class: "select select-sm",
      "aria-label": label,
      on: {
        change: () => {
          pick(element.value);
        },
      },
    },
    items.map(([value, text]) => h("option", { value }, text)),
    !known && other && h("option", { value: now }, other),
  );
  element.value = now;
  return element;
}

export const toggle = (
  label: string,
  on: boolean,
  pick: (on: boolean) => void,
): HTMLLabelElement => {
  const input = h("input", {
    type: "checkbox",
    role: "switch",
    class: "toggle toggle-sm",
    checked: on,
    on: {
      change: () => {
        pick(input.checked);
      },
    },
  });
  return h(
    "label",
    { class: "field-inline g-switch" },
    h("span", { class: "field-label" }, label),
    input,
  );
};

/** A name over its control, with what it says now and a small way back beside the name. */
export function field(
  label: string,
  control: HTMLElement,
  { help, says, reset }: { help?: string | undefined; says?: Child; reset?: Child } = {},
): HTMLDivElement {
  const input = control.matches("input, select, textarea");
  if (input) control.id ||= uid();
  return h(
    "div",
    { class: "g-field" },
    h(
      "div",
      { class: "g-field-head" },
      h(input ? "label" : "span", { class: "field-label", for: input && control.id }, label),
      says,
      reset,
    ),
    control,
    help && h("p", { class: "field-hint" }, help),
  );
}
export const actions = (...children: Child[]): HTMLDivElement =>
  h("div", { class: "g-actions" }, children);
