import tokens from "@abgin/css/tokens.json";
import catalog from "@abgin/css/themes.json";
import { kinds } from "./kinds";

/** The six styles, in the order of the menu. Standard is part of the page; the others are fetched when chosen. */
export const styles = [
  ["standard", "Standard"],
  ["glass", "Glass"],
  ["neumorphism", "Neumorphism"],
  ["clay", "Clay"],
  ["jelly", "Jelly"],
  ["skeuo", "Skeuo"],
] as const;

/** The theme every page starts with. It is built into the framework, so it has no file of its own. */
export const ownTheme = "abgineh";

/** The themes in the order of the menu: around the color circle, two in a row. */
const order =
  "zaferan zarin pesteh sabzeh zomorrod firuzeh khazar lajevard abgineh nilufar banafsheh sadaf yalda arghavan golab mahtab simin abnus golnar kavir";

const inks = ["primary", "accent", "secondary"] as const;
type Ink = (typeof inks)[number];
type Colors = Record<Ink, string>;

const files = import.meta.glob<{ light: Colors; dark: Colors }>(
  "/node_modules/@abgin/css/dist/themes/*.theme.json",
  { eager: true, import: "default" },
);

function builtIn(mode: "light" | "dark"): Colors {
  const values: Record<string, string | undefined> = tokens.themes[mode].tokens;
  const read = (ink: Ink) => {
    const value = values["--ab-color-" + ink];
    if (!value) throw new Error("The built-in theme has no " + ink + " color.");
    return value;
  };
  return { primary: read("primary"), accent: read("accent"), secondary: read("secondary") };
}

function colorsOf(name: string) {
  if (name === ownTheme) return { light: builtIn("light"), dark: builtIn("dark") };
  const file = files[`/node_modules/@abgin/css/dist/themes/${name}.theme.json`];
  if (!file) throw new Error("Missing theme file for " + name);
  return file;
}

const labels = new Map(catalog.themes.map(({ name, label }) => [name, label]));
const known = new Set([ownTheme, ...labels.keys()]);

/** A theme that ships later and has no place in the order yet still gets into the menu, at the end. */
const names = [...new Set([...order.split(" ").filter((name) => known.has(name)), ...known])];

export const themes = names.map((name) => {
  const { light, dark } = colorsOf(name);
  const drop = inks
    .map((ink, index) => `--drop-${index + 1}:light-dark(${light[ink]},${dark[ink]})`)
    .join(";");
  return { name, label: labels.get(name) ?? "Abgineh", drop };
});

const styleFiles = import.meta.glob<string>("/node_modules/@abgin/styles/dist/*.css", {
  eager: true,
  query: "?url",
  import: "default",
});
const themeFiles = import.meta.glob<string>("/node_modules/@abgin/css/dist/themes/*.css", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Where the browser finds the file of a style or theme when somebody chooses it. */
export const lookFiles = {
  kinds: kinds.map(([name]) => name),
  styles: Object.fromEntries(
    styles.flatMap(([name]) => {
      const url = styleFiles[`/node_modules/@abgin/styles/dist/${name}.css`];
      return url ? [[name, url]] : [];
    }),
  ),
  themes: Object.fromEntries(
    names.flatMap((name) => {
      const url = themeFiles[`/node_modules/@abgin/css/dist/themes/${name}.css`];
      return url ? [[name, url]] : [];
    }),
  ),
};
