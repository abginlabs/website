// An icon of the widget: people choose another one, or paste the SVG of their own.

import { field, h } from "./dom";
import { opener } from "./fields";
import { clean, find, parse } from "./html";
import { ICONS, SVG } from "./icons";
import { edit } from "./store";

/** What the widget gave the icon: its size comes from the widget's CSS, its name from the widget. */
const KEPT = ["role", "aria-hidden", "aria-label", "class"];

/** Puts other shapes into the icon. `like` is an <svg> with the attributes the shapes need. */
export function redraw(
  svg: Element,
  inside: string,
  like: Element = parse(`<svg ${SVG}></svg>`),
): void {
  for (const { name } of [...svg.attributes]) if (!KEPT.includes(name)) svg.removeAttribute(name);
  for (const { name, value } of like.attributes)
    if (!KEPT.includes(name) && name !== "width" && name !== "height")
      svg.setAttribute(name, value);
  svg.replaceChildren(...parse(`<svg>${inside}</svg>`).childNodes);
}

/** `own` are the icons that fit this widget best: they come first. */
export function iconField(
  svg: Element,
  key: string,
  own: Readonly<Record<string, string>> = {},
): HTMLElement {
  const take = (inside: string, name = "", like?: Element): void => {
    edit(
      () => {
        redraw(svg, inside, like);
        if (name && svg.hasAttribute("aria-label")) svg.setAttribute("aria-label", name);
      },
      { panel: true },
    );
  };
  const all = [...Object.entries(own), ...ICONS];
  const grid = h("div", { class: "g-icons" });
  const show = (): void => {
    const asked = search.value.trim().toLowerCase();
    const found = all.filter(([name]) => name.toLowerCase().includes(asked));
    grid.replaceChildren(
      ...found.map(([name, inside]) => {
        const choice = h("button", {
          type: "button",
          title: name,
          "aria-label": name,
          on: {
            click: () => {
              take(inside, name);
            },
          },
        });
        choice.innerHTML = `<svg ${SVG} aria-hidden="true">${inside}</svg>`;
        return choice;
      }),
      ...(found.length
        ? []
        : [
            h(
              "p",
              { class: "field-hint" },
              "No icon with this name. Paste the SVG of your own below.",
            ),
          ]),
    );
  };
  const search = h("input", {
    type: "search",
    class: "input input-sm",
    placeholder: `Search ${all.length} icons`,
    "aria-label": "Search icons",
    on: { input: show },
  });
  const paste = h("textarea", {
    class: "textarea textarea-sm",
    rows: 2,
    spellcheck: "false",
    placeholder: "<svg …>…</svg>",
    on: {
      change: () => {
        const given = find(paste.value);
        paste.setAttribute(
          "aria-invalid",
          String(paste.value.trim() !== "" && given?.localName !== "svg"),
        );
        if (given?.localName === "svg") take(clean(given).innerHTML, "", given);
      },
    },
  });
  const editor = h("div", { class: "g-editor" }, search, grid, field("Your own icon", paste));
  const now = h("span", { class: "g-icon-now" }, document.importNode(svg, true));
  const label = h(
    "span",
    { class: "g-color-name" },
    h("span", {}, "Icon"),
    h("span", { class: "g-state" }, svg.getAttribute("aria-label") ?? "Change"),
  );
  const open = opener(`icon:${key}`, editor, now, label);
  // Two hundred drawings wait until they are asked for.
  const once = (): void => {
    if (!editor.hidden && !grid.childElementCount) show();
  };
  open.addEventListener("click", once);
  once();
  return h("div", { class: "g-field" }, h("div", { class: "g-color-row" }, open), editor);
}
