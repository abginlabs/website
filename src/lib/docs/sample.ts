import { pictures } from "virtual:abgin/pictures";
import { drawings } from "./documents";
import { kindPlace, stylePlace } from "./kinds";

// How a page of the framework's docs/pages becomes a page of this website. The types say what such a page can have.

/**
 * One example on a component page. It is written once, in `code`, and that text becomes the real component, the code
 * people read, and the code they copy.
 *
 * - `[[btn-soft]]` marks the part that makes the difference. It is shown in bold.
 * - `{{plus}}` is an icon. People read `<svg>…</svg>` and copy the whole drawing. `{{plus.icon}}` gives it a class, for
 *   the places that don't size an icon by themselves, or that turn it round from right to left.
 */
export interface Sample {
  title: string;
  /** One sentence, only when the example can't explain itself. */
  note?: string;
  code: string;
  /** More pieces of code, such as the stylesheet after the command. Each one can be copied by itself. */
  next?: readonly string[];
  /** There is nothing to see but the code, such as a command. */
  codeOnly?: boolean;
  /** The choice of the top bar, in the middle of the page. */
  picks?: "styles" | "themes";
  /** A picture of a template, by the name of the template, and what is on it. */
  picture?: readonly [name: string, about: string];
  /** A crystal for every framework that has a guide, each a link to it. */
  frameworks?: boolean;
  /** How much something weighs, measured while the website is built. */
  sizes?: "pages" | "styles" | "scripts";
  /** Under the sample stands a button that measures the speed of its glass. */
  deviceTest?: boolean;
  /** Markup for the page alone, when the code needs an app around it, such as a request that takes time. */
  live?: string;
  /** The component takes the whole width, like a table or a paragraph, instead of standing in a row with others. */
  wide?: boolean;
  /** Two beside each other where there is room, such as form fields and cards. */
  columns?: boolean;
  /** No photo in the Glass style, where a photo would hide what the sample shows, such as colors. */
  plain?: boolean;
  /** A small app around the sample, for a component that belongs to a whole screen, such as a button in its corner. */
  screen?: Screen;
  /** A pair of photos in `src/assets/docs`, `-light` and `-dark`, for a sample that is always glass. */
  photo?: string;
  /** Numbers to play with. Each one is a custom property in the `style` of the sample, and its code follows along. */
  knobs?: readonly Knob[];
  /** A page that says more, after the note. */
  more?: readonly [text: string, href: string];
  /** Headings of the older page that other articles still link to. They lead here now. */
  formerly?: readonly string[];
}

export interface Screen {
  /** What else is on the screen. It is not part of the code. */
  around?: string;
  /** What the screen is, for people who can't see it. */
  title: string;
  /** What to open, press or pull once, when the sample is first seen. */
  opens?: string;
  /** Space around the component, which would touch the edges of the screen otherwise. In the middle there is the most. */
  room?: boolean | "middle";
  /** How tall it is, in rem. */
  height?: number;
  /** No photo in the Glass style, for a page with text on it. */
  plain?: boolean;
  /** How wide it is, in rem, for the screen of a computer. It is drawn smaller to fit the page, and is a phone on a phone. */
  width?: number;
  /** On a phone such a screen is low. This keeps its height. */
  tall?: boolean;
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

/** A small, still picture of the component: real markup, but nobody can press it. The whole tile leads to its page. */
export interface Tile {
  /** Other words people look for, such as “switch” for a toggle. */
  also?: string;
  /** Without it, the first sample. */
  html?: string;
  /** For what would not fit otherwise. */
  size?: "small" | "tiny" | "mini";
  /** Words that stand on the page itself get no photo in Glass. */
  plain?: boolean;
}

export interface ComponentGuide {
  /** The version of Abgin it is written for. */
  since: string;
  /** What the page is called. */
  title: string;
  /** Its address, when it is not the page of a component. */
  route?: string;
  /** The document in the repository of the framework that says everything. */
  source?: string;
  /** The drawings of its icons. */
  icons: Readonly<Record<string, string>>;
  /** One sentence under the name. */
  lead: string;
  /** How it looks on the page of all components. */
  tile?: Tile;
  /** The component stylesheets the samples need besides `@abgin/css/standard.css`. */
  sheets?: readonly string[];
  /** A text field, which comes in several kinds. The page gets a button to choose one for all its samples. */
  kinds?: boolean;
  samples: readonly Sample[];
  classes?: readonly (readonly [group: string, names: string])[];
  /** What can be set, for a page that isn't about a component. */
  settings?: readonly (readonly [name: string, meaning: string])[];
  /** What the list of settings is called, when it lists something else. */
  settingsTitle?: string;
  rows: readonly GuideRow[];
}

const mark = /\[\[([\s\S]*?)\]\]/g;
const icon = /\{\{([a-z-]+)(?:\.([a-z -]+))?\}\}/g;

const classOf = (names: string | undefined) => (names ? ` class="${names}"` : "");

function drawIcon(name: string, names: string | undefined) {
  const shapes = drawings[name];
  if (!shapes) throw new Error(`Unknown icon ${name} in a sample.`);
  return `<svg${classOf(names)} viewBox="0 0 24 24" fill="none" aria-hidden="true">${shapes}</svg>`;
}

const withoutMarks = (code: string) => code.replace(mark, "$1");
const withIcons = (code: string) =>
  code.replace(icon, (_, name: string, names?: string) => drawIcon(name, names));

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The pages and pictures of the reader's own app: here the links lead nowhere, and the pictures are ours. */
const ours = (html: string) =>
  html
    .replace(/ href="\/[^"]*"/g, ' href="#"')
    .replace(/ src="\/([a-z-]+\.jpg)"/g, (_, name: string) => {
      const url = pictures[name];
      if (!url) throw new Error(`There is no picture ${name}.`);
      return ` src="${url}"`;
    });

/** The real component. Scripts in the code are for the reader's own app and don't run here. */
export function liveMarkup({ code, live }: Sample) {
  return ours(withIcons(withoutMarks(live ?? code)).replace(/<script[\s\S]*?<\/script>/g, ""));
}

/** Ids, names and what points to them. Many tiles are on one page, so each one gets ids of its own. */
const pointers =
  / (id|for|name|list|popovertarget|commandfor|aria-(?:controls|labelledby|describedby))="([^"]+)"/g;

/** The component on its tile. */
export function tileMarkup(id: string, { tile = {}, samples }: ComponentGuide) {
  const html = tile.html
    ? liveMarkup({ title: id, code: tile.html })
    : samples[0]
      ? liveMarkup(samples[0])
      : "";
  return html
    .replace(pointers, (_, name: string, value: string) => ` ${name}="tile-${id}-${value}"`)
    .replace(/ (?:tabindex|autofocus)="[^"]*"/g, "");
}

/** What stands around the component on a screen of its own. */
export function aroundMarkup({ around = "" }: Screen) {
  return ours(withIcons(around));
}

const firstStyle = "standard";

/** The code people copy: complete, with every icon drawn. */
export function copiedCode(code: string) {
  return withIcons(withoutMarks(code)).replaceAll(kindPlace, "").replaceAll(stylePlace, firstStyle);
}

/** The same, still with the places where the choices of the top bar go. */
export function copiedCodeWithPlaces(code: string) {
  return code.includes(kindPlace) || code.includes(stylePlace)
    ? withIcons(withoutMarks(code))
    : undefined;
}

/** Words from right to left, which would move the code around them to the other side. */
const rightToLeft = /[\u0600-\u06ff\u200c]+(?: [\u0600-\u06ff\u200c]+)*/g;

/** The code as plain text, with the drawings left out. */
export const readCode = (code: string) =>
  withoutMarks(code)
    .replace(icon, (_, _name: string, names?: string) => `<svg${classOf(names)}>…</svg>`)
    .replaceAll(kindPlace, "")
    .replaceAll(stylePlace, firstStyle);

/** The code people read: quiet, with only the part that matters in bold and the visible words a little darker. */
export function shownCode(code: string) {
  const short = code.replace(
    icon,
    (_, _name: string, names?: string) => `<svg${classOf(names)}>…</svg>`,
  );
  return escape(short)
    .replace(
      /(&gt;)((?:(?!&[lg]t;|\[\[|\]\]).)*[A-Za-z](?:(?!&[lg]t;|\[\[|\]\]).)*)(&lt;)/g,
      "$1<i>$2</i>$3",
    )
    .replace(mark, "<b>$1</b>")
    .replaceAll(kindPlace, "<b data-docs-kind></b>")
    .replaceAll(stylePlace, `<b data-docs-style>${firstStyle}</b>`)
    .replace(rightToLeft, "<bdi>$&</bdi>");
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
