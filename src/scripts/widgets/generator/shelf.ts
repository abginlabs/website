// The shelf: every widget as the real thing, small, in the look it would have if somebody took it now.
import { find } from "../../themes/generator/dom";
import { h } from "./dom";
import { setStyle } from "./html";
import { mirror, type Mirror } from "./mirror";
import { resolve } from "./pictures";
import { later, themeName } from "./screen";
import { aboutOf, choose, dressed, S, WIDGETS, type WidgetName } from "./store";

interface Place {
  readonly name: WidgetName;
  readonly box: HTMLElement;
  readonly press: HTMLButtonElement;
  readonly small: HTMLElement;
  readonly copy: Mirror;
}

export function mountShelf() {
  const list = find("#shelf");
  const search = find<HTMLInputElement>("#find");
  const none = find("#shelf-none");

  const places: readonly Place[] = WIDGETS.map((name) => {
    const small = h("div", { class: "shelf-small", inert: true, "aria-hidden": "true" });
    const { title, text } = aboutOf(name);
    const press = h(
      "button",
      {
        type: "button",
        title: text,
        on: {
          click: () => {
            choose(name);
          },
        },
      },
      title,
    );
    return {
      name,
      press,
      small,
      box: h("li", { class: "shelf-place" }, small, press),
      copy: mirror(small, resolve),
    };
  });
  const groups = [...new Set(WIDGETS.map((name) => aboutOf(name).group))].map((title) => {
    const own = places.filter(({ name }) => aboutOf(name).group === title);
    const box = h(
      "section",
      { class: "shelf-group" },
      h("h3", {}, title),
      h(
        "ul",
        {},
        own.map((place) => place.box),
      ),
    );
    return { own, box };
  });
  list.append(...groups.map(({ box }) => box));

  search.addEventListener("input", () => {
    const asked = search.value.trim().toLowerCase();
    for (const { name, box } of places) {
      const { title, group, text, find: words } = aboutOf(name);
      box.hidden = !`${title} ${group} ${text} ${words}`.toLowerCase().includes(asked);
    }
    for (const { own, box } of groups) box.hidden = own.every((place) => place.box.hidden);
    none.hidden = places.some(({ box }) => !box.hidden);
  });

  function dress() {
    for (const { name, copy, small } of places) {
      const widget = dressed(name);
      widget.classList.remove("widget-m", "widget-l");
      widget.classList.add("widget-s");
      for (const side of ["inline-size", "block-size"]) setStyle(widget, side, null);
      small.dataset["style"] = S.page.style;
      small.dataset["theme"] = themeName();
      copy.sync(widget);
    }
  }
  function mark() {
    for (const { name, box, press } of places) {
      box.toggleAttribute("data-on", name === S.name);
      press.setAttribute("aria-pressed", String(name === S.name));
    }
  }
  return { dress, dressLater: later(dress, 260), mark };
}
