// The scripts of all widgets that have one. A new widget brings its own by itself.
import type { Widget } from "@abgin/widgets";

const files = import.meta.glob<Record<string, unknown>>(
  ["~abgin/widgets/dist/*.js", "!~abgin/widgets/dist/index.js"],
  { eager: true },
);
const isWidget = (value: unknown): value is Widget =>
  typeof value === "object" && value !== null && "setup" in value;
export const SCRIPTS: readonly Widget[] = Object.values(files).flatMap((file) =>
  Object.values(file).filter(isWidget),
);
