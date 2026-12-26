// What the page of a framework says. Every such page has the same parts; the words, the code and the color are its own.
import type { FrameworkId } from "./list";

/** Something the framework says in code, and what a visitor sees then. */
export interface Say {
  code: string;
  text: string;
  live: string;
}
export interface Step {
  title: string;
  /** Where the code goes: a file, or the terminal. */
  where: string;
  code: string;
}
export interface FrameworkPage {
  id: FrameworkId;
  name: string;
  /** The theme of its live samples, the one closest to its color. */
  theme: string;
  title: string;
  description: string;
  headline: string;
  lead: string;
  says: { title: string; lead: string; list: readonly Say[] };
  add: { title: string; lead: string; steps: readonly Step[] };
  asked: string;
  questions: readonly (readonly [question: string, answer: string])[];
}

/** A list that still loads, as its skeleton. */
export const waitingList = `<ul class="list" aria-hidden="true">${[
  "A full name",
  "A longer full name",
]
  .map(
    (name) =>
      `<li class="list-item"><span class="skeleton skeleton-circle"></span><span class="list-content"><span class="list-title"><span class="skeleton">${name}</span></span></span></li>`,
  )
  .join("")}</ul>`;

const escaped = (code: string) =>
  code.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** What belongs to the framework itself: directives, echoes and bindings, as Laravel, React and Vue write them. */
const own =
  /((?<=^|\s)(?:v-|:|@)[\w:.-]+="[^"]*"|(?<=^|\s)v-[\w-]+|@\w+(?:\((?:[^()]|\([^()]*\))*\))?|\{\{.*?\}\}|wire:[\w.-]+(?:="[^"]*")?|(?<==|&gt;|\$)\{(?:[^{}]|\{[^{}]*\})*\}|(?<=\s)\{\w+\})/g;
const classes = /((?<!:)class(?:Name)?=")([^"{]+)(?=")/g;

/** Code with two kinds of words standing out: what the framework says, and the classes of Abgin. */
export const paint = (code: string) =>
  escaped(code).replace(own, "<b>$1</b>").replace(classes, "$1<i>$2</i>");
