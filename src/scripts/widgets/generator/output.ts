// What people copy beside the HTML: the stylesheets and the script that the widget and its page need.

import { about, code, S } from "./store";

/** The styles of the page and of the widget, without the one that Abgin's own stylesheet has. */
const stylesOf = (theme: string | null): { styles: string[]; themes: string[] } => ({
  styles: [...new Set([S.page.style, S.widget.getAttribute("data-style") ?? ""])].filter(
    (name) => name && name !== "standard",
  ),
  themes: [
    ...new Set([
      S.page.theme,
      theme && theme !== "tint" ? theme.replace(/-(light|dark)$/, "") : "",
    ]),
  ].filter(Boolean),
});

export function stylesheets(): string {
  const theme = S.widget.getAttribute("data-theme");
  const { styles, themes } = stylesOf(theme);
  const { needs } = about();
  const named = [...code().matchAll(/(?:src="|url\()([^")]+)/g)].map(([, name = ""]) => name);
  const pictures = [...new Set(named)].filter((name) => !/^(data:|https?:)/.test(name));
  const load = (name: string): string => `@import "${name}";`;
  return [
    "/* Once in your app */",
    load("@abgin/css"),
    ...styles.map((name) => load(`@abgin/styles/${name}.css`)),
    ...themes.map((name) => load(`@abgin/css/themes/${name}.css`)),
    load("@abgin/widgets/base.css"),
    ...(theme === "tint" ? styles.map((name) => load(`@abgin/widgets/materials/${name}.css`)) : []),
    "",
    "/* This widget */",
    load(`@abgin/widgets/${S.name}.css`),
    ...(needs.length
      ? [
          "",
          `/* If you load Abgin's CSS by component, it needs these too: ${["card", "skeleton", ...needs].join(", ")} */`,
        ]
      : []),
    ...(pictures.length
      ? [
          "",
          `/* Put ${pictures.length > 1 ? "these pictures" : "this picture"} beside your page: ${pictures.join(", ")} */`,
        ]
      : []),
  ].join("\n");
}

/** Empty for a widget that needs none. */
export function script(): string {
  const names = (about().script ?? "").split(" ").filter(Boolean);
  if (!names.length) return "";
  const auto = names.includes("autoInit");
  const own = names.filter((name) => name !== "autoInit");
  return [
    ...(auto ? ['import { autoInit } from "@abgin/ui/auto";'] : []),
    ...(own.length ? ['import { start } from "@abgin/widgets";'] : []),
    ...own.map((name) => `import { ${name} } from "@abgin/widgets/${S.name}";`),
    "",
    "// Once in your app, for all its widgets",
    ...(auto ? ["autoInit();"] : []),
    ...(own.length ? [`start(${own.join(", ")});`] : []),
  ].join("\n");
}

const escape = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
/** The code in color: <b> is a name, <u> an attribute, <s> a value and <i> what stands between them. */
export function painted(text: string, kind: string): string {
  const safe = escape(text);
  if (kind === "html")
    return safe.replace(
      /(&lt;\/?)([\w-]+)((?:[^&]|&(?!gt;))*?)(\/?&gt;)/g,
      (_, start: string, tag: string, attributes: string, end: string) =>
        `<i>${start}</i><b>${tag}</b>${attributes.replace(/([\w-]+)(=)("[^"]*")/g, "<u>$1</u><i>$2</i><s>$3</s>")}<i>${end}</i>`,
    );
  return safe.replace(
    /(\/\*[\s\S]*?\*\/|\/\/.*)|("[^"]*")|\b(import|from)\b/g,
    (all, note: string | undefined, value: string | undefined) =>
      note ? `<i>${note}</i>` : value ? `<s>${value}</s>` : `<b>${all}</b>`,
  );
}
