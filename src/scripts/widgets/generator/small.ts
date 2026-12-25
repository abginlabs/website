// A small widget to choose: the real one, in the look it would have if somebody took it now.
import { h } from "./dom";
import { setStyle } from "./html";
import { mirror } from "./mirror";
import { resolve } from "./pictures";
import { themeName } from "./screen";
import { aboutOf, choose, dressed, S, type WidgetName } from "./store";

export interface Small {
  readonly name: WidgetName;
  readonly box: HTMLElement;
  /** Draws it as it would look now. */
  readonly dress: () => void;
  /** Whether it is the one on the screen. */
  readonly mark: (on: boolean) => void;
}
export function small(name: WidgetName, label: string, hint = aboutOf(name).text): Small {
  const place = h("div", { class: "shelf-small", inert: true, "aria-hidden": "true" });
  const copy = mirror(place, resolve);
  const take = () => {
    choose(name);
  };
  const press = h(
    "button",
    { type: "button", title: hint, on: { click: take } },
    h("span", {}, label),
  );
  const box = h("li", { class: "shelf-place" }, place, press);
  return {
    name,
    box,
    dress: () => {
      const widget = dressed(name);
      widget.classList.remove("widget-m", "widget-l");
      widget.classList.add("widget-s");
      for (const side of ["inline-size", "block-size"]) setStyle(widget, side, null);
      place.dataset["style"] = S.page.style;
      place.dataset["theme"] = themeName();
      copy.sync(widget);
    },
    mark: (on) => {
      box.toggleAttribute("data-on", on);
      press.setAttribute("aria-pressed", String(on));
    },
  };
}
