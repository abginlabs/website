import classes from "@abgin/css/classes.json";
import { describe, expect, it } from "vitest";
import { classesIn, copiedCode, liveMarkup, shownCode } from "../../src/lib/docs/sample";
import { guide as button } from "../../src/samples/button";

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
  const listed = button.classes.flatMap(([, names]) => names.split(" "));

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
