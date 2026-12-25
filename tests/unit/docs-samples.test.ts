import classes from "@abgin/css/classes.json";
import { OPTICAL_PARAMETERS } from "@abgin/glass";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { partOf } from "../../src/lib/docs/map";
import {
  classesIn,
  copiedCode,
  liveMarkup,
  shownCode,
  slug,
  type ComponentGuide,
} from "../../src/lib/docs/sample";
import { guide as engine } from "../../src/samples/renderer";

const shipped = classes.components as Record<string, { classes: string[] }>;
const everyClass = new Set([
  ...Object.values(shipped).flatMap((component) => component.classes),
  ...(classes.utilities as string[]),
]);

const guides = import.meta.glob<ComponentGuide>(
  ["../../src/samples/*.ts", "!../../src/samples/index.ts", "!../../src/samples/*.demo.ts"],
  { eager: true, import: "guide" },
);
const stylesheet = (name: string) =>
  readFileSync(createRequire(import.meta.url).resolve(`@abgin/css/components/${name}.css`), "utf8");

describe("samples", () => {
  const sample = {
    title: "Test",
    code: `<a class="[[btn]]">{{plus}}Go</a>\n<script>run()</script>`,
  };

  it("turns one text into the component, the code to read, and the code to copy", () => {
    expect(liveMarkup(sample)).toMatch(/^<a class="btn"><svg [^>]+><path .+<\/svg>Go<\/a>\n$/);
    expect(copiedCode(sample.code)).toContain("<script>run()</script>");
    expect(copiedCode(sample.code)).toContain("<path ");
    expect(shownCode(sample.code)).toContain(
      "&lt;a class=&quot;<b>btn</b>&quot;&gt;&lt;svg&gt;…&lt;/svg&gt;<i>Go</i>&lt;/a&gt;",
    );
  });

  it("refuses an icon that doesn't exist", () => {
    expect(() => liveMarkup({ title: "Test", code: "{{unicorn}}" })).toThrow(/unicorn/);
  });
});

describe.each(
  Object.entries(guides).flatMap(([file, guide]) =>
    guide.classes ? [[file.slice("../../src/samples/".length, -".ts".length), guide] as const] : [],
  ),
)("the page of %s", (id, { classes = [], samples, rows }) => {
  const parts = [id, ...Object.keys(partOf).filter((small) => partOf[small] === id)];
  const own = new Set(parts.flatMap((part) => shipped[part]?.classes ?? []));
  const code = samples.map(({ code, live = "" }) => code + live).join("\n");

  it("lists every class of the component once", () => {
    const listed = classes.flatMap(([, names]) => names.split(" "));
    const base = [...classesIn(samples[0]?.code ?? "")];
    expect(listed).toEqual([...new Set(listed)]);
    expect([...own].filter((name) => !listed.includes(name) && !base.includes(name))).toEqual([]);
    expect(listed.filter((name) => !own.has(name))).toEqual([]);
  });

  it("uses only classes that Abgin ships", () => {
    expect([...classesIn(code)].filter((name) => !everyClass.has(name))).toEqual([]);
  });

  it("names only settings that Abgin has", () => {
    // One of them is read by the script of the button, not by a stylesheet.
    const styles = parts.map((part) => stylesheet(part)).join("\n") + "--ab-btn-hold-time";
    const settings = rows.flatMap(({ settings = [] }) => settings.map(([name]) => name));
    expect(settings.filter((name) => !styles.includes(name))).toEqual([]);
  });

  it("has headings, ids and radio groups that don't get in each other's way", () => {
    const titles = [...samples, ...rows].map(({ title }) => slug(title));
    expect(titles).toEqual([...new Set(titles)]);
    // A sample on a screen of its own is a page of its own.
    const page = samples.filter(({ screen }) => !screen).map((sample) => liveMarkup(sample));
    const ids = page.flatMap((html) => [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
    expect(ids).toEqual([...new Set(ids)]);
    const groups = page.flatMap((html) => [
      ...new Set([...html.matchAll(/type="radio" name="([^"]+)"/g)].map(([, name]) => name)),
    ]);
    expect(groups).toEqual([...new Set(groups)]);
  });
});

describe("the Glass engine page", () => {
  const settings = new Map(engine.settings);
  const parameters = Object.values(OPTICAL_PARAMETERS);

  it("names every number of the glass, with the value it starts at", () => {
    for (const { token, default: first, unit } of parameters)
      expect(settings.get(token), token).toContain(`Starts at ${first}${unit}.`);
  });

  it("has sliders that go as far as the engine does", () => {
    const knobs = engine.samples.flatMap((sample) => sample.knobs ?? []);
    expect(knobs).not.toHaveLength(0);
    for (const knob of knobs) {
      const own = parameters.find(({ token }) => token === knob.property);
      expect([knob.min, knob.max, knob.unit ?? ""], knob.label).toEqual([
        own?.min,
        own?.max,
        own?.unit,
      ]);
    }
  });

  it("starts each slider at the number in the code", () => {
    for (const { code, knobs = [] } of engine.samples)
      for (const { property, value, unit = "" } of knobs)
        expect(code).toContain(`[[${property}: ${value}${unit}]]`);
  });

  it("uses only classes that Abgin ships", () => {
    // The scene behind the glass has a stylesheet of its own, outside the list of components.
    const scene = readFileSync(
      createRequire(import.meta.url).resolve("@abgin/css/background.css"),
      "utf8",
    );
    const used = engine.samples.flatMap(({ code }) => [...classesIn(code)]);
    expect(used.filter((name) => !everyClass.has(name) && !scene.includes(`.${name}`))).toEqual([]);
  });
});
