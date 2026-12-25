// The widget's own HTML is the whole state of the generator: every choice reads it and writes it, and the code people
// copy is that same HTML, printed nicely. Nothing here knows a widget by name.

const paper = document.implementation.createHTMLDocument("");
const EMPTY = new Set(["img", "input", "br", "hr", "source"]);
/** Attributes that are there or not. So is every data attribute without a value. */
const BARE = new Set(["checked", "disabled", "hidden", "inert"]);
const WIDE = 120;

export const isText = (node: Node): node is Text => node.nodeType === Node.TEXT_NODE;
export const isElement = (node: Node | null): node is Element =>
  node?.nodeType === Node.ELEMENT_NODE;

/** Line breaks of a formatter are no content. */
function tidy(element: Element): void {
  for (const node of [...element.childNodes]) {
    if (isElement(node)) tidy(node);
    else if (!isText(node)) node.remove();
    else {
      let text =
        node.data.trim() || !node.data.includes("\n") ? node.data.replace(/\s+/g, " ") : "";
      if (!node.previousSibling) text = text.trimStart();
      if (!node.nextSibling) text = text.trimEnd();
      if (text) node.data = text;
      else node.remove();
    }
  }
}

/** HTML as elements of a document of its own, where no picture loads and no script runs. */
function parseAll(html: string): Element[] {
  const box = paper.createElement("template");
  box.innerHTML = html.trim();
  const all = [...box.content.children];
  all.forEach(tidy);
  return all;
}
/** The first element of the HTML, or null when there is none. */
export const find = (html: string): Element | null => parseAll(html)[0] ?? null;
/** HTML that this page wrote itself, so it has an element. */
export function parse(html: string): Element {
  const element = find(html);
  if (!element) throw new Error(`no element in ${html}`);
  return element;
}

/* ---- Styles, kept as people write them: a browser would rewrite the colors and the lengths ---- */

/** The declarations of a style. A semicolon inside url() or quotes ends none. */
export function split(css: string): string[] {
  const all: string[] = [];
  let [deep, quote, now] = [0, "", ""];
  for (const letter of `${css};`) {
    if (quote) quote = letter === quote ? "" : quote;
    else if (letter === '"' || letter === "'") quote = letter;
    else if (letter === "(") deep++;
    else if (letter === ")") deep--;
    if (letter === ";" && deep <= 0 && !quote) {
      if (now.trim()) all.push(now.trim());
      now = "";
    } else now += letter;
  }
  return all;
}
export const declarations = (css: string): Map<string, string> =>
  new Map(
    split(css).map((text) => {
      const at = text.indexOf(":");
      return [text.slice(0, at).trim(), text.slice(at + 1).trim()];
    }),
  );
export const styles = (element: Element): Map<string, string> =>
  declarations(element.getAttribute("style") ?? "");
export const getStyle = (element: Element, name: string): string => styles(element).get(name) ?? "";
export function setStyle(element: Element, name: string, value: string | null): void {
  const all = styles(element);
  if (value) all.set(name, value);
  else all.delete(name);
  if (all.size) element.setAttribute("style", [...all].map((pair) => pair.join(": ")).join("; "));
  else element.removeAttribute("style");
}
export function setAttr(element: Element, name: string, value: string | null): void {
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}
/** Takes one class of several in place of the others. */
export function swapClass(element: Element, all: readonly string[], chosen: string | null): void {
  element.classList.remove(...all.filter(Boolean));
  if (chosen) element.classList.add(chosen);
}

/* ---- The code ---- */

const escape = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
/** Single quotes in a style read better than what HTML makes of double ones. */
const quoted = (name: string, value: string): string =>
  (name === "style" && !value.includes("'") ? value.replaceAll('"', "'") : value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;");
const written = ({ name, value }: { name: string; value: string }): string =>
  value === "" && (BARE.has(name) || name.startsWith("data-"))
    ? name
    : `${name}="${quoted(name, value)}"`;
/** The class first and the style last; an empty one is nothing. */
function attributes(element: Element): { name: string; value: string }[] {
  const place = (name: string): number => (name === "class" ? 0 : name === "style" ? 2 : 1);
  return [...element.attributes]
    .filter(({ name, value }) => value.trim() || (name !== "class" && name !== "style"))
    .map(({ name, value }) => ({ name, value }))
    .sort((a, b) => place(a.name) - place(b.name));
}
const opening = (element: Element): string =>
  [`<${element.localName}`, ...attributes(element).map(written)].join(" ");
const inside = (element: Element): string =>
  [...element.childNodes]
    .map((node) => (isElement(node) ? line(node) : escape(node.textContent ?? "")))
    .join("");
function line(element: Element): string {
  const kids = inside(element);
  const shape = element instanceof SVGElement || element.namespaceURI?.endsWith("svg");
  if (EMPTY.has(element.localName) || (shape && element.localName !== "svg" && !kids))
    return `${opening(element)} />`;
  return `${opening(element)}>${kids}</${element.localName}>`;
}

/** The HTML as people would write it: short things on one line, long ones on several. */
export function print(element: Element, depth = 0): string {
  const pad = "  ".repeat(depth);
  const one = pad + line(element);
  const open =
    element.matches("article, .widget-body, ul, ol, .countdown") && element.children.length > 0;
  if (!open && one.length <= WIDE) return one;
  let start = pad + opening(element);
  let end = "";
  if (start.length > WIDE && element.localName !== "svg") {
    end = `\n${pad}`;
    start = `${pad}<${element.localName}${attributes(element)
      .map((attribute) => {
        const parts =
          attribute.name === "style" && attribute.value.length > 72 ? split(attribute.value) : [];
        return parts.length > 1
          ? `\n${pad}  style="${parts.map((part) => `\n${pad}    ${quoted("style", part)};`).join("")}\n${pad}  "`
          : `\n${pad}  ${written(attribute)}`;
      })
      .join("")}`;
  }
  if (EMPTY.has(element.localName)) return `${start}${end || " "}/>`;
  const speaks = [...element.childNodes].some(isText);
  if (speaks || !element.children.length)
    return `${start}${end}>${inside(element)}</${element.localName}>`;
  const kids = [...element.children].map((child) => print(child, depth + 1)).join("\n");
  return `${start}${end}>\n${kids}\n${pad}</${element.localName}>`;
}

const RUNS = "script, style, link, iframe, object, embed, foreignObject, base, meta, form";
/** Takes away what could run: a widget or an icon that people paste may come from anywhere. */
export function clean(element: Element): Element {
  for (const bad of element.querySelectorAll(RUNS)) bad.remove();
  for (const node of [element, ...element.querySelectorAll("*")])
    for (const { name, value } of [...node.attributes])
      if (
        /^on/i.test(name) ||
        (/^(href|src|xlink:href|action|formaction)$/i.test(name) &&
          /^\s*(javascript|data:text)/i.test(value))
      )
        node.removeAttribute(name);
  return element;
}
