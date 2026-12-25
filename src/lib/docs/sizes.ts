import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { brotliCompressSync } from "node:zlib";
import { transform } from "lightningcss";
import { documentationPage, reading } from "../documentation-context";

/**
 * How much of Abgin a page loads. Everything is measured while this website is built, in the packages it uses, so a new
 * release brings its own numbers. Bytes are counted as a browser gets them: without spaces and comments, and packed.
 */
export type Size = readonly [name: string, bytes: number];

const { resolvePackage } = documentationPage(reading.id, "/docs/").context;
const read = (file: string) => readFileSync(resolvePackage(file), "utf8");
const packed = (text: string | Uint8Array) => brotliCompressSync(text).length;

/** Stylesheets as one file. The browsers are new enough to keep every color as it was written. */
function css(...files: readonly string[]) {
  const { code } = transform({
    filename: "abgin.css",
    code: Buffer.from(files.map(read).join("\n")),
    minify: true,
    targets: { chrome: 123 << 16, firefox: 120 << 16, safari: (17 << 16) | (5 << 8) },
  });
  return packed(code);
}

const base = ["layers", "tokens", "base"].map((name) => `@abgin/css/${name}.css`);
const page = (...components: readonly string[]) =>
  css(...base, ...components.map((name) => `@abgin/css/components/${name}.css`));

const bundle = dirname(resolvePackage("@abgin/abgin"));
const chunks = readdirSync(join(bundle, "chunks")).filter((name) => name.endsWith(".js"));
const script = (name: string) => readFileSync(join(bundle, name), "utf8");
const chunk = (name: string) =>
  `chunks/${chunks.find((file) => file.replace(/-[\w-]{8}\.js$/, "") === name)}`;

/** A script and everything it needs before it can run. */
function whole(start: string, seen = new Set<string>()) {
  if (seen.has(start)) return seen;
  seen.add(start);
  for (const [, name = ""] of script(start).matchAll(
    /(?:from|import)\s*"(?:\.\/)+([\w./-]+\.js)"/g,
  ))
    whole(name.startsWith("chunks/") ? name : `chunks/${name}`, seen);
  return seen;
}
const entry = whole("abgin.js");
const weight = (files: Iterable<string>) =>
  [...files].reduce((sum, file) => sum + packed(script(file)), 0);
/** What a script adds to a page that has the first one already. */
const added = (...names: readonly string[]) =>
  weight(new Set(names.flatMap((name) => [...whole(chunk(name))])).difference(entry));

const form = ["button", "field", "input", "textarea", "select", "checkbox", "radio", "toggle"];
const app = ["button", "navbar", "menu", "dropdown", "tabs", "card", "badge", "modal", "toast"];

export const sizes = {
  pages: (): readonly Size[] => [
    ["One button", page("button")],
    ["A form", page(...form)],
    ["An app with a menu, tabs, cards and dialogs", page(...app)],
    ["Every component", css("@abgin/css/standard.css")],
  ],
  styles: (): readonly Size[] =>
    ["Glass", "Neumorphism", "Clay", "Jelly", "Skeuo"].map((name) => [
      name,
      css(`@abgin/styles/${name.toLowerCase()}.css`),
    ]),
  scripts: (): readonly Size[] => [
    ["The one that finds the components", weight(entry)],
    ["Tabs", added("tabs")],
    ["Dialog", added("modal")],
    ["Calendar", added("calendar")],
    ["Data table", added("data-table")],
    ["Glass engine", added("glass", "engine", "optics", "webgl-backend")],
  ],
};
