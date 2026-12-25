import classes from "@abgin/css/classes.json";
import { OPTICAL_PARAMETERS } from "@abgin/glass";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { classesIn, copiedCode, liveMarkup, shownCode } from "../../src/lib/docs/sample";
import { guide as button } from "../../src/samples/button";
import { guide as engine } from "../../src/samples/renderer";

const shipped = classes.components as Record<string, { classes: string[] }>;
const everyClass = new Set([
  ...Object.values(shipped).flatMap((component) => component.classes),
  ...(classes.utilities as string[]),
]);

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

describe("the Button page", () => {
  const listed = (button.classes ?? []).flatMap(([, names]) => names.split(" "));

  it("lists every class of the button once", () => {
    const names = [...shipped.button.classes, ...shipped["button-extra"].classes];
    expect(listed.toSorted()).toEqual(
      [...new Set(names)].filter((name) => name !== "btn").toSorted(),
    );
  });

  it("uses only classes that Abgin ships", () => {
    const used = button.samples.flatMap(({ code }) => [...classesIn(code)]);
    expect(used.filter((name) => !everyClass.has(name))).toEqual([]);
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
