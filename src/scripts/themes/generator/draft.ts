// The theme file while it is made: what a visitor can change in it, and how it travels in an address or a file.
import tokens from "@abgin/css/tokens.json";
import { formatHex, formatOklch, parseColor, toOklch, type TokenData } from "@abgin/css/theme";
import {
  checkThemeFile,
  DEFAULTS,
  STYLE_OWN,
  type FieldLook,
  type ThemeFile,
} from "@abgin/css/theme-file";
import { byName } from "../../../lib/docs/by-name";

export type Mode = "light" | "dark";
export const modes = ["light", "dark"] as const;
export type Colors = Record<string, string>;
type Group = Record<string, string>;

/** The same keys as a `ThemeFile`, which the page changes in place. */
export interface Draft {
  name: string;
  label?: string;
  native?: string;
  description?: string;
  extends?: string;
  light?: Colors | false;
  dark?: Colors | false;
  radius?: Group;
  size?: Group;
  border?: Group;
  depth?: number;
  noise?: number;
  font?: Group;
  motion?: { speed?: number };
  glass?: { opacity?: number; blur?: string; saturation?: number };
  field?: FieldLook;
}

export const data = tokens as unknown as TokenData;

/** Abgin's own themes, which a new one can start from. Packages up to 0.5.1 call Caspian by its first name. */
export const ready: Readonly<Record<string, ThemeFile>> = Object.fromEntries(
  [
    ...byName(
      import.meta.glob<ThemeFile>("~abgin/css/dist/themes/*.theme.json", {
        eager: true,
        import: "default",
      }),
    ),
  ].map(([name, file]) => [name, name === "khazar" ? { ...file, label: "Caspian" } : file]),
);

export const labelOf = (name: string | undefined) => (name && ready[name]?.label) || "Abgineh";

/** A color as the theme keeps it: always `oklch()`. */
const oklch = (value: string | undefined) => {
  const color = value ? parseColor(value) : null;
  return color ? formatOklch(color) : "oklch(0% 0 0)";
};
/** The main color of the theme that is built in. A theme that starts from no other needs one of its own. */
export const ownMain = oklch(data.themes.light.tokens["--ab-color-primary"]);

/** A theme as it was before anything was changed: one of Abgin's, or the built-in one. */
export const startOf = (from: string | undefined, name: string): Draft =>
  from ? { name, extends: from } : { name, light: { primary: ownMain } };

export const file = (draft: Draft) => draft as unknown as ThemeFile;

/** The modes a theme has: both, or only one. */
export const modesOf = (draft: Draft): Mode[] => modes.filter((mode) => draft[mode] !== false);

/** A copy without empty groups, so the file says only what it changes. */
export function tidy(draft: Draft): Draft {
  const copy = structuredClone(draft) as unknown as Record<string, unknown>;
  for (const [key, value] of Object.entries(copy)) {
    const empty = typeof value === "object" && value !== null && Object.keys(value).length === 0;
    if (value === undefined || value === "" || empty) delete copy[key];
  }
  const tidied = copy as unknown as Draft;
  const hasMain = modes.some((mode) => (tidied[mode] || {})["primary"]);
  if (!tidied.extends && !hasMain) {
    const mode = modesOf(tidied)[0] ?? "light";
    tidied[mode] = { ...(tidied[mode] || {}), primary: ownMain };
  }
  return tidied;
}

/** Reads a theme file, or says what is wrong with it. */
export function read(input: unknown): { draft?: Draft; problems: readonly string[] } {
  const { problems } = checkThemeFile(input);
  if (problems.length > 0)
    return { problems: problems.map(({ path, message }) => `${path} ${message}`.trim()) };
  const copy = structuredClone(input) as Draft & { $schema?: string; version?: number };
  delete copy.$schema;
  delete copy.version;
  if (copy.extends && !ready[copy.extends])
    return { problems: [`There is no theme called ${copy.extends} to start from.`] };
  // "style" is how a file with every option says that the style keeps its own. Here, that is said by leaving it out.
  for (const [part, value] of Object.entries(copy.font ?? {}))
    if (value === STYLE_OWN) delete copy.font?.[part];
  for (const mode of modes) {
    const colors = copy[mode];
    if (!colors) continue;
    for (const [key, value] of Object.entries(colors)) {
      if (value === STYLE_OWN) delete colors[key];
      // A file may have hex or rgb() in it. The theme keeps every color as oklch().
      else if (typeof value === "string") colors[key] = toOklch(value) ?? value;
    }
  }
  return { draft: tidy(copy), problems: [] };
}

/** The theme as the letters of an address. The theme builder of the framework reads the same ones. */
export function encode(draft: Draft) {
  const bytes = new TextEncoder().encode(JSON.stringify(draft));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
export function decode(text: string): Draft | undefined {
  try {
    const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (letter) => letter.charCodeAt(0));
    return read(JSON.parse(new TextDecoder().decode(bytes))).draft;
  } catch {
    // A broken link opens what the device keeps.
    return undefined;
  }
}

/** "Ocean Blue!" as the name of a theme can be written in HTML: `ocean-blue`. */
export const nameFrom = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^[^a-z]+|-+$/g, "");

/** What is wrong with a name, in words for the person who typed it. */
export function nameProblem(name: string) {
  if (!name) return "Give the theme a name in Latin letters.";
  if (ready[name] || name === "abgineh") return `${labelOf(name)} is one of Abgin’s own themes.`;
  if (["light", "dark", "auto"].includes(name)) return `Abgin already uses the name “${name}”.`;
  if (/-(light|dark)$/.test(name)) return "A name can’t end in “light” or “dark”.";
  return undefined;
}

/** Whether two colors look the same on a screen. */
export function same(one: string | undefined, other: string | undefined) {
  const seen = (value: string | undefined) => {
    const color = value ? parseColor(value) : null;
    return color && formatHex(color).slice(0, 7).toLowerCase();
  };
  return seen(one) === seen(other);
}

// ---- The dials ----

const round = (value: number, places = 3) => Number(value.toFixed(places));
const inRem = (value: string) =>
  value.endsWith("px") ? Number.parseFloat(value) / 16 : Number.parseFloat(value);
const percent = (value: number) => `${Math.round(value * 100)}%`;
const usualSize = inRem(DEFAULTS.size.control);

interface Setting {
  read(draft: Draft): number;
  write(draft: Draft, value: number): void;
  say(value: number): string;
}

/** One length, such as the corners of cards. A size is said as a share of the usual one. */
function length(
  group: "radius" | "size" | "border",
  key: string,
  unit: "rem" | "px" = "rem",
): Setting {
  const scale = unit === "px" ? 16 : 1;
  const usual = (DEFAULTS[group] as Record<string, string>)[key] ?? "0";
  return {
    read: (draft) => inRem(draft[group]?.[key] ?? usual) * scale,
    write: (draft, value) => void ((draft[group] ??= {})[key] = `${round(value, 4)}${unit}`),
    say(value) {
      if (group === "size") return percent(value / usualSize);
      return `${round(unit === "px" ? value : value * 16, 1)} px`;
    },
  };
}

const boxCorners = length("radius", "box");
const controlSize = length("size", "control");

export const settings: Readonly<Record<string, Setting>> = {
  // All corners together, and all sizes: a card keeps twice the corner of a button.
  corners: {
    read: boxCorners.read,
    write(draft, value) {
      draft.radius = {
        small: `${round(value / 4, 4)}rem`,
        control: `${round(value / 2, 4)}rem`,
        box: `${round(value, 4)}rem`,
      };
    },
    say: percent,
  },
  size: {
    read: (draft) => controlSize.read(draft) / usualSize,
    write(draft, value) {
      const unit = `${round(value * usualSize, 4)}rem`;
      draft.size = { small: unit, control: unit, space: unit };
    },
    say: percent,
  },
  lines: length("border", "width", "px"),
  depth: {
    read: (draft) => draft.depth ?? DEFAULTS.depth,
    write: (draft, value) => void (draft.depth = value),
    say: (value) => (value === 0 ? "Flat" : percent(value)),
  },
  grain: {
    read: (draft) => draft.noise ?? DEFAULTS.noise,
    write(draft, value) {
      if (value) draft.noise = value;
      else delete draft.noise;
    },
    say: (value) => (value === 0 ? "None" : percent(value)),
  },
  speed: {
    read: (draft) => draft.motion?.speed ?? DEFAULTS.motion.speed,
    write: (draft, value) => void (draft.motion = { speed: value }),
    say: (value) => `${value.toFixed(1)}×`,
  },
  "card-corners": boxCorners,
  "control-corners": length("radius", "control"),
  "mark-corners": length("radius", "small"),
  "control-size": controlSize,
  "mark-size": length("size", "small"),
  space: length("size", "space"),
  "strong-lines": length("border", "strong", "px"),
  opacity: {
    read: (draft) => draft.glass?.opacity ?? DEFAULTS.glass.opacity,
    write: (draft, value) => void (draft.glass = { ...draft.glass, opacity: value }),
    say: percent,
  },
  blur: {
    read: (draft) => Number.parseFloat(draft.glass?.blur ?? DEFAULTS.glass.blur),
    write: (draft, value) => void (draft.glass = { ...draft.glass, blur: `${value}px` }),
    say: (value) => `${round(value)} px`,
  },
  saturation: {
    read: (draft) => draft.glass?.saturation ?? DEFAULTS.glass.saturation,
    write: (draft, value) => void (draft.glass = { ...draft.glass, saturation: value }),
    say: percent,
  },
};
