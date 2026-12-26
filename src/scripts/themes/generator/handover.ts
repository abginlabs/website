// The window that hands the theme over: the label of the cartridge, and the theme as a stylesheet, as a file, or as
// JavaScript, to copy or to download.
import { COLOR_FORMATS, type ColorFormat } from "@abgin/css/theme";
import { themeFileIn, writeThemeFile } from "@abgin/css/theme-file";
import type { Bench } from "./bench";
import { formatOklch } from "./color";
import { all, chosen, fill, find, press } from "./dom";
import { data, ready, type Mode } from "./draft";
import { fileOf, type FileKind } from "./export";
import { tellSteps } from "./steps";

type Shape = "css" | "json" | "js";
const camel = (name: string) => name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
const types: Record<Shape, string> = {
  css: "text/css",
  json: "application/json",
  js: "text/javascript",
};
const storeKey = "abgin.themes.generator.code";

export function mountHandover(bench: Bench) {
  const dialog = find<HTMLDialogElement>("#get-theme");
  const code = find("#theme-code");
  const how = find("#get-how");

  /** The device remembers how somebody likes their code. */
  try {
    const kept = JSON.parse(localStorage.getItem(storeKey) ?? "{}") as Record<string, string>;
    for (const name of ["as", "much", "format"])
      if (dialog.querySelector(`input[name="${name}"][value="${CSS.escape(kept[name] ?? "")}"]`))
        press(name, kept[name] ?? "", dialog);
  } catch {
    // Storage can be blocked. The window then opens as it is.
  }

  function write() {
    const kind = (chosen("much") || "simple") as FileKind;
    const shape = (chosen("as") || "css") as Shape;
    const format =
      COLOR_FORMATS.find((one) => one === chosen("format")) ?? ("oklch" as ColorFormat);
    const file = fileOf(kind, bench.file, data, ready);
    const { name } = file;
    const written = themeFileIn(file, format).file;
    if (shape === "css") {
      // The stylesheet has everything in it, whatever the file says, so there is nothing to choose.
      const { css } = writeThemeFile(bench.file, data, { themes: ready, format });
      return { text: css, name: `${name}.css`, shape, theme: name };
    }
    if (shape === "json") {
      const schema = "./node_modules/@abgin/css/dist/theme.schema.json";
      const text = JSON.stringify({ $schema: schema, ...written }, null, 2) + "\n";
      return { text, name: `${name}.theme.json`, shape, theme: name };
    }
    const from = written.extends;
    const lines = [
      `import { applyTheme } from "@abgin/css/theme-file";`,
      `import tokens from "@abgin/css/tokens.json" with { type: "json" };`,
      from &&
        `import ${camel(from)} from "@abgin/css/themes/${from}.theme.json" with { type: "json" };`,
      "",
      `applyTheme(${JSON.stringify(written, null, 2)}, tokens${from ? `, { themes: { ${camel(from)} } }` : ""});`,
      `document.documentElement.dataset.theme = "${name}";`,
      "",
    ];
    const text = lines.filter((line) => line !== undefined).join("\n");
    return { text, name: `${name}.js`, shape, theme: name };
  }

  function show() {
    const { draft } = bench;
    find("#cartridge-name").textContent = draft.name;
    for (const chip of all("[data-chip]", dialog))
      chip.style.background = formatOklch(bench.color(chip.dataset["chip"] ?? ""));
    for (const line of all<HTMLInputElement>("[data-line]", dialog))
      fill(line, draft[line.dataset["line"] as "label"] ?? "");
    press("modes", bench.modes.length === 2 ? "both" : (bench.modes[0] ?? "both"), dialog);

    // Writing the code takes a moment, so it is written only for somebody who looks at it.
    if (!dialog.open) return;
    const { text, name, shape, theme } = write();
    code.textContent = text;
    find("#get-theme .get-much").hidden = shape === "css";
    const wear = ["Write ", `<html data-theme="${theme}">`, " in your page."];
    tellSteps(
      how,
      shape === "css"
        ? [["Save it as ", name, " and load it after Abgin’s own stylesheets."], wear]
        : shape === "json"
          ? [
              ["Save it as ", name, "."],
              [
                "Run ",
                `npx -p @abgin/create abgin-theme ${name} -o ${theme}.css`,
                " to make a stylesheet of it.",
              ],
            ]
          : [
              ["Save it as ", name, " next to your other scripts."],
              ["Import it where your app starts. It puts the theme on the page."],
            ],
    );
  }
  bench.onShow(show);
  // The window opens without a word to the page in some browsers, so its attribute is what counts.
  new MutationObserver(show).observe(dialog, { attributeFilter: ["open"] });

  dialog.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    const line = input.dataset["line"] as "label" | undefined;
    if (line) {
      bench.change((draft) => {
        draft[line] = input.value.trim();
        if (!draft[line]) delete draft[line];
      });
      return;
    }
    if (input.name === "modes") {
      bench.change(() => bench.setModes(input.value as Mode | "both"));
      return;
    }
    try {
      const kept = { as: chosen("as"), much: chosen("much"), format: chosen("format") };
      localStorage.setItem(storeKey, JSON.stringify(kept));
    } catch {
      // The choice still holds for this visit.
    }
    show();
  });

  return {
    download() {
      const { text, name, shape } = write();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([text], { type: types[shape] }));
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    },
  };
}
