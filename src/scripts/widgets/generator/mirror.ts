// The preview: a copy of the widget's HTML that lives, so scripts may turn its clocks and draw its charts. When a value
// changes, only that value changes in the copy; when parts come or go, the copy is made again.

import { declarations, isElement, isText } from "./html";

interface Seen {
  attributes: Map<string, string>;
  readonly children: readonly ChildNode[];
}

export interface Mirror {
  /** Shows the widget as it is now. */
  readonly sync: (from: Element) => void;
  /** The living copy of a piece of the HTML. */
  readonly live: (from: Node) => Node | undefined;
  /** The piece of the HTML that a piece of the preview is a copy of. */
  readonly from: (node: Node | null) => Node | null;
  readonly root: () => HTMLElement | null;
}

/** `resolve` makes the address of a picture from its name. */
export function mirror(place: Element, resolve: (value: string) => string): Mirror {
  let twins = new WeakMap<Node, Node>();
  let origins = new WeakMap<Node, Node>();
  let seen = new WeakMap<Element, Seen>();
  let texts = new WeakMap<Text, string>();
  let shown: Element | null = null;

  const put = (live: Element, name: string, value: string | null, before = ""): void => {
    if (name === "style") {
      const { style } = live as HTMLElement;
      const now = declarations(value ?? "");
      for (const key of declarations(before).keys()) if (!now.has(key)) style.removeProperty(key);
      for (const [key, text] of now) style.setProperty(key, resolve(text));
    } else if (value === null) live.removeAttribute(name);
    else live.setAttribute(name, name === "src" ? resolve(value) : value);
    if (name === "checked") (live as HTMLInputElement).checked = value !== null;
  };
  const read = (from: Element): Map<string, string> =>
    new Map([...from.attributes].map((a) => [a.name, a.value]));

  const pair = (from: Node, live: Node): void => {
    twins.set(from, live);
    origins.set(live, from);
    if (isText(from)) texts.set(from, from.data);
    if (!isElement(from) || !isElement(live)) return;
    seen.set(from, { attributes: read(from), children: [...from.childNodes] });
    for (const name of ["src", "style"]) {
      const value = from.getAttribute(name);
      if (value === null) continue;
      live.removeAttribute(name);
      put(live, name, value);
    }
    const copies = [...live.childNodes];
    from.childNodes.forEach((child, i) => {
      const copy = copies[i];
      if (copy) pair(child, copy);
    });
  };
  const draw = (from: Element): void => {
    [twins, origins, seen, texts] = [new WeakMap(), new WeakMap(), new WeakMap(), new WeakMap()];
    const live = document.importNode(from, true);
    pair(from, live);
    shown = from;
    place.replaceChildren(live);
  };
  /** Brings the changes over, or says that the parts are others now. */
  const same = (from: Node): boolean => {
    const live = twins.get(from);
    if (!live) return false;
    if (isText(from)) {
      if (texts.get(from) === from.data) return true;
      // A script wrote over this text.
      if (!live.isConnected) return false;
      (live as Text).data = from.data;
      texts.set(from, from.data);
      return true;
    }
    if (!isElement(from) || !isElement(live)) return true;
    const was = seen.get(from);
    const children = [...from.childNodes];
    if (
      !was ||
      children.length !== was.children.length ||
      children.some((child, i) => child !== was.children[i])
    )
      return false;
    const now = read(from);
    for (const [name, value] of now) {
      const before = was.attributes.get(name);
      if (before !== value) put(live, name, value, before);
    }
    for (const [name, value] of was.attributes) if (!now.has(name)) put(live, name, null, value);
    was.attributes = now;
    return children.every(same);
  };

  return {
    sync: (from) => {
      if (from !== shown || !same(from)) draw(from);
    },
    live: (from) => twins.get(from),
    from: (node) => {
      for (let at = node; at && at !== place; at = at.parentNode) {
        const origin = origins.get(at);
        if (origin) return origin;
      }
      return null;
    },
    root: () => (shown ? ((twins.get(shown) as HTMLElement | undefined) ?? null) : null),
  };
}
