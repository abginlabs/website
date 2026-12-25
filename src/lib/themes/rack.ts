// The themes on the rack of the generator, each with the colors of its chip in light and in dark. Worked out while the
// site is built, so the page needs no stylesheet of any of them.
import tokens from "@abgin/css/tokens.json";
import type { TokenData } from "@abgin/css/theme";
import { resolveThemeFile, type ThemeFile } from "@abgin/css/theme-file";
import { byName } from "../docs/by-name";
import { ownTheme, themes } from "../docs/looks";

const data = tokens as unknown as TokenData;
const files = Object.fromEntries(
  byName(
    import.meta.glob<ThemeFile>("~abgin/css/dist/themes/*.theme.json", {
      eager: true,
      import: "default",
    }),
  ),
);
const own: ThemeFile = {
  name: ownTheme,
  light: { primary: data.themes.light.tokens["--ab-color-primary"] ?? "" },
};

export const rack = themes.map(({ name, label }) => {
  const { modes } = resolveThemeFile(files[name] ?? own, data, { themes: files });
  const read = (mode: "light" | "dark", key: string) =>
    modes[mode]?.values.get("--ab-color-" + key);
  return {
    /** The built-in theme has no file, so a theme that starts from it names none. */
    name: name === ownTheme ? "" : name,
    label,
    colors: ["primary", "secondary", "accent", "base-200"].map(
      (key) => `light-dark(${read("light", key)}, ${read("dark", key)})`,
    ),
  };
});
