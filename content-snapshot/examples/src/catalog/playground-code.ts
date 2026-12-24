// The code of the playground. The preview and every snippet come from the same elements: the markup is written out as
// plain HTML, as JSX for React, and as a Vue template, so what you copy is what you see.

const SVG = "http://www.w3.org/2000/svg";
const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);

/** Attributes that are on or off. Written without a value in HTML. */
const BOOLEAN = new Set([
  "autofocus",
  "checked",
  "disabled",
  "formnovalidate",
  "hidden",
  "inert",
  "multiple",
  "novalidate",
  "open",
  "readonly",
  "required",
  "selected",
  "switch",
]);

/** The ones React knows; others, such as `switch`, are written as `switch=""` so React keeps them. */
const REACT_BOOLEAN = new Set([
  "autoFocus",
  "disabled",
  "formNoValidate",
  "hidden",
  "inert",
  "multiple",
  "noValidate",
  "open",
  "readOnly",
  "required",
]);

/** React's names for HTML attributes. Names with a dash, other than aria-* and data-*, become camel case. */
const REACT_NAMES: Readonly<Record<string, string>> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  colspan: "colSpan",
  rowspan: "rowSpan",
  datetime: "dateTime",
  enterkeyhint: "enterKeyHint",
  inputmode: "inputMode",
  novalidate: "noValidate",
  formnovalidate: "formNoValidate",
  popovertarget: "popoverTarget",
  popovertargetaction: "popoverTargetAction",
  commandfor: "commandFor",
  spellcheck: "spellCheck",
};

const escapeText = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttribute = (text: string): string => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function inPre(node: Node): boolean {
  return !!node.parentElement?.closest("pre");
}

/** Starts a line inside <pre>, which must not be indented. */
const KEEP = "\u0000";

function html(nodes: ArrayLike<Node>): string {
  let out = "";
  for (const node of Array.from(nodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = escapeText(node.textContent ?? "");
      out += inPre(node) ? text.replaceAll("\n", `\n${KEEP}`) : text;
    } else if (node.nodeType === Node.COMMENT_NODE) out += `<!--${node.textContent ?? ""}-->`;
    else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const tag = element.localName;
      const attributes = Array.from(element.attributes, ({ name, value }) =>
        value === "" && (BOOLEAN.has(name) || name === "popover") ? ` ${name}` : ` ${name}="${escapeAttribute(value)}"`,
      ).join("");
      const children = tag === "template" ? (element as HTMLTemplateElement).content.childNodes : element.childNodes;
      // An empty element inside an <svg> closes itself, as SVG is written.
      const closed = VOID.has(tag) || (element.namespaceURI === SVG && !children.length);
      out += closed ? `<${tag}${attributes} />` : `<${tag}${attributes}>${html(children)}</${tag}>`;
    }
  }
  return out;
}

/** Plain HTML, as the docs write it: void elements end with ` />`, boolean attributes have no value. */
export function toHtml(nodes: ArrayLike<Node>): string {
  return html(nodes).replaceAll(KEEP, "");
}

function reactName(name: string): string {
  const known = REACT_NAMES[name];
  if (known) return known;
  if (name.startsWith("aria-") || name.startsWith("data-") || !name.includes("-")) return name;
  return name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

function jsxText(node: Node): string {
  const text = node.textContent ?? "";
  if (inPre(node) && text.includes("\n")) return `{${JSON.stringify(text)}}`;
  return escapeText(text).replace(/[{}]/g, (brace) => `{"${brace}"}`);
}

function jsxAttributes(element: Element): string {
  const tag = element.localName;
  const parts: string[] = [];
  for (const { name, value } of Array.from(element.attributes)) {
    // Fields that people change start from a value; React calls that the default value.
    let key = reactName(name);
    if (key === "checked" && tag === "input") key = "defaultChecked";
    if (key === "value" && tag === "input") key = "defaultValue";
    if (key === "selected") continue;
    if (value === "" && (REACT_BOOLEAN.has(key) || key === "defaultChecked")) parts.push(` ${key}`);
    else parts.push(` ${key}="${escapeAttribute(value)}"`);
  }
  if (tag === "select") {
    const chosen = element.querySelector("option[selected]");
    if (chosen) parts.push(` defaultValue="${escapeAttribute((chosen as HTMLOptionElement).value)}"`);
  }
  if (tag === "textarea" && element.textContent) parts.push(` defaultValue=${JSON.stringify(element.textContent)}`);
  return parts.join("");
}

/** JSX for React. */
export function toJsx(nodes: ArrayLike<Node>): string {
  let out = "";
  for (const node of Array.from(nodes)) {
    if (node.nodeType === Node.TEXT_NODE) out += jsxText(node);
    else if (node.nodeType === Node.COMMENT_NODE) out += `{/*${node.textContent ?? ""}*/}`;
    else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const tag = element.localName;
      const attributes = jsxAttributes(element);
      const empty = VOID.has(tag) || tag === "textarea" || !element.childNodes.length;
      out += empty ? `<${tag}${attributes} />` : `<${tag}${attributes}>${toJsx(element.childNodes)}</${tag}>`;
    }
  }
  return out;
}

const indent = (text: string, by: string): string =>
  text
    .split("\n")
    .map((line) => (line.startsWith(KEEP) ? line.slice(1) : line.trim() ? by + line : ""))
    .join("\n");

/** Elements at the top, without the white space between them. */
const topElements = (nodes: ArrayLike<Node>): Node[] =>
  Array.from(nodes).filter((node) => node.nodeType !== Node.TEXT_NODE || node.textContent?.trim());

/** A React component that returns the markup. */
export function reactSnippet(nodes: ArrayLike<Node>, name: string): string {
  const jsx = toJsx(nodes).trim();
  const single = topElements(nodes).length === 1;
  const body = single ? indent(jsx, "    ") : `    <>\n${indent(jsx, "      ")}\n    </>`;
  return `export function ${name}() {\n  return (\n${body}\n  );\n}\n`;
}

/** A Vue single-file component with the markup as its template. */
export function vueSnippet(nodes: ArrayLike<Node>): string {
  return `<template>\n${indent(html(nodes).trim(), "  ")}\n</template>\n`;
}
