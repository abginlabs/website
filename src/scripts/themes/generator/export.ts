// The theme file the generator gives, two ways. It is the same code as in the framework's own theme builder
// (apps/playground/src/theme-export.ts), so both write the same file: a change there belongs here too.
//
// - Simple: only what you changed. Every setting equal to the default goes; a theme made from a template keeps
//   `extends` with the template's name, and only what differs from it. What is worked out stays worked out.
// - Advanced: every option, ready to edit. Every dial with its value, every color of each mode with its text color and
//   its ink, as the engine works them out, and "style" where the style keeps its own font or line. Its colors are set.
//
// Both make the same theme, in every style and mode. The framework's tests compare them.

import {
  COLOR_KEYS,
  DEFAULTS,
  flatten,
  LINE_KEYS,
  MODES,
  resolveThemeFile,
  STYLE_OWN,
  type ModeColors,
  type ThemeFile,
} from "@abgin/css/theme-file";
import { ROLES, type TokenData } from "@abgin/css/theme";

type Json = Record<string, unknown>;
export type FileKind = "simple" | "advanced";

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
/** A length as the file writes it, in its own unit: "0.5rem" and "8px" are one length. */
const rem = (value: unknown): number | null => {
  if (typeof value !== "string") return null;
  const match = /^(-?[\d.]+)(rem|px)?$/.exec(value.trim());
  if (!match) return null;
  const n = Number(match[1]);
  return match[2] === "px" ? n / 16 : n;
};
const equalDial = (a: unknown, b: unknown): boolean =>
  typeof a === "number" || typeof b === "number"
    ? a === b
    : rem(a) !== null
      ? rem(a) === rem(b)
      : a === b;

/** A group of dials without what equals the default: "radius", "size", "border", "motion", "glass". */
function lean(group: Json | undefined, defaults: Json): Json | undefined {
  if (!group) return undefined;
  const out: Json = {};
  for (const [key, value] of Object.entries(group))
    if (!equalDial(value, defaults[key])) out[key] = value;
  return Object.keys(out).length ? out : undefined;
}

/** Only what you changed: the file without what is the default, or what the template it extends already says. */
export function simpleFile(
  file: ThemeFile,
  themes: Readonly<Record<string, ThemeFile>> = {},
): ThemeFile {
  const out: Json = structuredClone(file) as unknown as Json;
  const drop = (from: Json, key: string): void => {
    Reflect.deleteProperty(from, key);
  };
  drop(out, "$schema");
  drop(out, "version");
  const base = file.extends
    ? flatten(themes[file.extends] ?? { name: file.extends }, themes)
    : undefined;
  // Each dial: away when it is the default, or what the template says.
  for (const key of ["radius", "size", "border", "motion", "glass"] as const) {
    const defaults = {
      ...(DEFAULTS as unknown as Record<string, Json>)[key],
      ...(base?.[key] as Json | undefined),
    };
    const kept = lean(out[key] as Json | undefined, defaults);
    if (kept) out[key] = kept;
    else drop(out, key);
  }
  for (const [key, fallback] of [
    ["depth", DEFAULTS.depth],
    ["noise", DEFAULTS.noise],
    ["field", "box"],
  ] as const)
    if (out[key] !== undefined && out[key] === (base?.[key] ?? fallback)) drop(out, key);
  const font = Object.fromEntries(
    Object.entries((out["font"] as Json | undefined) ?? {}).filter(
      ([part, value]) => value !== (base?.font?.[part as "text"] ?? STYLE_OWN),
    ),
  );
  if (Object.keys(font).length) out["font"] = font;
  else drop(out, "font");
  if (out["default"] === false && !base?.default) drop(out, "default");
  // The mode it starts in, when it is the one a theme with these modes starts in anyway.
  const flat = flatten(file, themes);
  const both = flat.light !== false && flat.dark !== false;
  if (
    file.scheme === (both ? "auto" : flat.light !== false ? "light" : "dark") &&
    base?.scheme === undefined
  )
    drop(out, "scheme");
  for (const mode of MODES) {
    const colors = out[mode] as Json | false | undefined;
    if (!colors) continue;
    const under = base?.[mode];
    for (const [key, value] of Object.entries(colors))
      if (value === STYLE_OWN || (under && same(under[key as keyof ModeColors], value)))
        drop(colors, key);
    if (colors["ink"] && !Object.keys(colors["ink"]).length) drop(colors, "ink");
    if (!Object.keys(colors).length) drop(out, mode);
  }
  if (out["styles"] && !Object.keys(out["styles"]).length) drop(out, "styles");
  // A theme has a main color, or the template it starts from.
  if (!out["extends"] && !out["light"] && !out["dark"]) {
    const keep = MODES.find((m) => file[m]);
    const given = keep ? (file[keep] as ModeColors) : undefined;
    if (keep && given?.primary) out[keep] = { primary: given.primary };
  }
  return out as unknown as ThemeFile;
}

/** Every option, ready to edit: every dial, and every color of each mode as the engine works it out. */
export function advancedFile(
  file: ThemeFile,
  data: TokenData,
  themes: Readonly<Record<string, ThemeFile>> = {},
): ThemeFile {
  const flat = flatten(file, themes);
  const theme = resolveThemeFile(file, data, { themes });
  const has = { light: flat.light !== false, dark: flat.dark !== false };
  const out: Json = { name: flat.name };
  for (const key of ["label", "native", "description"] as const)
    if (flat[key] !== undefined) out[key] = flat[key];
  out["default"] = flat.default ?? false;
  out["scheme"] = flat.scheme ?? (has.light && has.dark ? "auto" : has.light ? "light" : "dark");
  for (const mode of MODES) {
    const scheme = theme.modes[mode];
    if (!scheme) {
      out[mode] = false;
      continue;
    }
    const { tokens, values } = scheme;
    // Each color as the engine starts from it, before it moves any for its text to read: given back, the engine moves
    // it the same way.
    const colors: Json = {};
    for (const key of COLOR_KEYS) {
      const name = `--ab-color-${key}`;
      const value = tokens[name] ?? values.get(name);
      if (value !== undefined) colors[key] = value;
    }
    const own = flat[mode] || {};
    for (const key of LINE_KEYS) colors[key] = own[key] ?? STYLE_OWN;
    const ink: Json = {};
    // The share each color starts from, as the file or its template gives it or as worked out; the engine raises one
    // that is too small to read, the same way again.
    for (const role of ROLES) {
      const share = own.ink?.[role] ?? values.get(`--ab-private-ink-${role}-base`);
      if (typeof share === "number") ink[role] = share;
      else if (share !== undefined) ink[role] = Number.parseFloat(share) / 100;
    }
    if (Object.keys(ink).length) colors["ink"] = ink;
    out[mode] = colors;
  }
  out["radius"] = { ...DEFAULTS.radius, ...flat.radius };
  out["size"] = { ...DEFAULTS.size, ...flat.size };
  out["border"] = { ...DEFAULTS.border, ...flat.border };
  out["depth"] = flat.depth ?? DEFAULTS.depth;
  out["noise"] = flat.noise ?? DEFAULTS.noise;
  out["font"] = {
    text: flat.font?.text ?? STYLE_OWN,
    title: flat.font?.title ?? STYLE_OWN,
    code: flat.font?.code ?? STYLE_OWN,
  };
  out["motion"] = { ...DEFAULTS.motion, ...flat.motion };
  out["glass"] = { ...DEFAULTS.glass, ...flat.glass };
  out["field"] = flat.field ?? "box";
  if (flat.styles && Object.keys(flat.styles).length) out["styles"] = structuredClone(flat.styles);
  return out as unknown as ThemeFile;
}

export const fileOf = (
  kind: FileKind,
  file: ThemeFile,
  data: TokenData,
  themes: Readonly<Record<string, ThemeFile>> = {},
): ThemeFile => (kind === "simple" ? simpleFile(file, themes) : advancedFile(file, data, themes));
