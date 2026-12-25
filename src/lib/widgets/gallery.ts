// The widgets as text, ready for a page: in the color each one is shown in first, or in the look of the page.
import { ABOUTS, type About, type WidgetName } from "@abgin/widgets/about";
import { pictureOf } from "./pictures";

export type WidgetSize = "s" | "m" | "l";
export const widgetNames = Object.keys(ABOUTS) as WidgetName[];
export const aboutOf = (name: WidgetName): About => ABOUTS[name];
/** The widget that a design belongs to. */
export const kindOf = (name: WidgetName) => aboutOf(name).design?.of ?? name;

interface Wish {
  readonly size?: WidgetSize;
  /** In its own color. Without it, the widget looks like the page. */
  readonly colorful?: boolean;
}
/** The HTML of a widget, as people copy it. */
export function widgetHtml(name: WidgetName, { size = "m", colorful = true }: Wish = {}): string {
  const { html, look } = aboutOf(name);
  return html
    .trim()
    .replaceAll("{month}", new Date().toISOString().slice(0, 7))
    .replace(/^<article[^>]*>/, (tag) => {
      const [how, color, turn] = (colorful && look) || [];
      const classes = [`widget-${size}`, how && how !== "tint" ? `widget-${how}` : ""];
      const next = tag.replace(/widget-m\b/, classes.filter(Boolean).join(" "));
      if (!how) return next;
      const styles = [`--ab-widget-color: ${color}`];
      if (how !== "tint" && turn !== 50) styles.push(`--ab-widget-turn: ${turn}`);
      return next.replace(/\s*>$/, ` data-theme="tint" style="${styles.join("; ")}">`);
    });
}
/** The same HTML with photos that are really here. */
export const shownHtml = (name: WidgetName, wish?: Wish): string =>
  widgetHtml(name, wish).replace(
    /(src="|url\(["']?)([\w-]+\.jpg)/g,
    (_, before: string, file: string) => before + pictureOf(file),
  );

/** These say all they have in a small one. */
const SMALL = new Set<string>(
  "gauge goal levels analog-clock digital-clock tracker sun-moon people funnel".split(" "),
);
export const sizeFor = (name: WidgetName): WidgetSize => (SMALL.has(kindOf(name)) ? "s" : "m");

export const groups = [...new Set(widgetNames.map((name) => aboutOf(name).group))].map((title) => ({
  title,
  id: title.toLowerCase().replaceAll(" ", "-"),
  names: widgetNames.filter((name) => aboutOf(name).group === title),
}));
