/** What most components share, so a sample of all colors or sizes is one line. */
export const colors = [
  "primary",
  "secondary",
  "accent",
  "neutral",
  "info",
  "success",
  "warning",
  "error",
] as const;

export const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/** One piece of markup for each name, on lines of their own. */
export const each = <Name extends string>(names: readonly Name[], draw: (name: Name) => string) =>
  names.map(draw).join("\n");

/** A class for each name, as the list of all classes writes them: `btn-xs btn-sm btn-md`. */
export const classesOf = (component: string, names: readonly string[]) =>
  names.map((name) => `${component}-${name}`).join(" ");

/** A name as a label: `Primary`. */
export const label = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** What the five sizes are called, for people. */
export const sizeNames = {
  xs: "Extra small",
  sm: "Small",
  md: "Medium",
  lg: "Large",
  xl: "Extra large",
} as const;
