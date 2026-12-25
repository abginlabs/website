import { iconShapes, isIconName } from "../icons";

/**
 * One example on a component page. It is written once, in `code`, and that text becomes the real component, the code
 * people read, and the code they copy.
 *
 * - `[[btn-soft]]` marks the part that makes the difference. It is shown in bold.
 * - `{{plus}}` is an icon. People read `<svg>…</svg>` and copy the whole drawing.
 */
export interface Sample {
  title: string;
  /** One sentence, only when the example can't explain itself. */
  note?: string;
  code: string;
  /** Markup for the page alone, when the code needs an app around it, such as a request that takes time. */
  live?: string;
  /** A pair of photos in `src/assets/docs`, `-light` and `-dark`, for a sample that is always glass. */
  photo?: string;
  /** Numbers to play with. Each one is a custom property in the `style` of the sample, and its code follows along. */
  knobs?: readonly Knob[];
  /** Headings of the older page that other articles still link to. They lead here now. */
  formerly?: readonly string[];
}

export interface Knob {
  label: string;
  property: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
}

/** A closed row at the end of the page. */
export interface GuideRow {
  title: string;
  text?: string;
  points?: readonly string[];
  /** Settings and what they change. */
  settings?: readonly (readonly [name: string, meaning: string])[];
  code?: string;
}

export interface ComponentGuide {
  /** What the page is called, when the framework's own document has a more technical title. */
  name?: string;
  /** One sentence under the name. */
  lead: string;
  /** The component stylesheets the samples need besides `@abgin/css/standard.css`. */
  sheets?: readonly string[];
  samples: readonly Sample[];
  classes?: readonly (readonly [group: string, names: string])[];
  /** What can be set, for a page that isn't about a component. */
  settings?: readonly (readonly [name: string, meaning: string])[];
  rows: readonly GuideRow[];
}

const mark = /\[\[([\s\S]*?)\]\]/g;
const icon = /\{\{([a-z-]+)(\.mirror-rtl)?\}\}/g;

function drawIcon(name: string, mirrored: string | undefined, extra = "") {
  if (!isIconName(name)) throw new Error(`Unknown icon ${name} in a sample.`);
  const cls = mirrored ? ' class="mirror-rtl"' : "";
  return `<svg${cls} viewBox="0 0 24 24" fill="none" aria-hidden="true"${extra}>${iconShapes(name)}</svg>`;
}

const withoutMarks = (code: string) => code.replace(mark, "$1");
const withIcons = (code: string) =>
  code.replace(icon, (_, name: string, mirrored?: string) => drawIcon(name, mirrored));

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The real component. Scripts in the code are for the reader's own app and don't run here. */
export function liveMarkup({ code, live }: Sample) {
  return withIcons(withoutMarks(live ?? code)).replace(/<script[\s\S]*?<\/script>/g, "");
}

/** The code people copy: complete, with every icon drawn. */
export function copiedCode(code: string) {
  return withIcons(withoutMarks(code));
}

/** The code people read: quiet, with only the part that matters in bold and the visible words a little darker. */
export function shownCode(code: string) {
  const short = code.replace(icon, (_, _name: string, mirrored?: string) =>
    mirrored ? '<svg class="mirror-rtl">…</svg>' : "<svg>…</svg>",
  );
  return escape(short)
    .replace(
      /(&gt;)((?:(?!&[lg]t;|\[\[|\]\]).)*[A-Za-z](?:(?!&[lg]t;|\[\[|\]\]).)*)(&lt;)/g,
      "$1<i>$2</i>$3",
    )
    .replace(mark, "<b>$1</b>");
}

/** The id of a heading, and so the address of the sample. */
export function slug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Every class name a guide uses in its samples. A test compares them with what the framework ships. */
export function classesIn(code: string) {
  const names = new Set<string>();
  for (const [, value = ""] of withoutMarks(code).matchAll(/class="([^"]*)"/g)) {
    for (const name of value.split(/\s+/)) if (name) names.add(name);
  }
  return names;
}
