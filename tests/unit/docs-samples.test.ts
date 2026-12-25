import { describe, expect, it } from "vitest";
import { guideFor } from "../../src/lib/docs/documents";
import { filesOf } from "../../src/lib/docs/files";
import { kindPlace, withKindPlaces } from "../../src/lib/docs/kinds";
import {
  aroundMarkup,
  copiedCode,
  liveMarkup,
  shownCode,
  tileMarkup,
} from "../../src/lib/docs/sample";
import { documentationPage, reading } from "../../src/lib/documentation-context";

// What a page says is checked where it is written, in the repository of the framework. Here is only what the website
// makes of it.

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

describe("the class of a chosen kind", () => {
  const kind = (code: string) => withKindPlaces(code).replaceAll(kindPlace, " field-solo");

  it("goes on a control that stands alone", () => {
    expect(kind('<input class="[[input]] input-sm" type="text" />')).toBe(
      '<input class="[[input]] input-sm field-solo" type="text" />',
    );
  });

  it("goes once on the field around its controls, or on the group", () => {
    expect(
      kind('<div class="field"><p class="input input-group"><input class="input" /></p></div>'),
    ).toBe(
      '<div class="field field-solo"><p class="input input-group"><input class="input" /></p></div>',
    );
    expect(kind('<p class="input input-group"><input /></p><input class="input" />')).toBe(
      '<p class="input input-group field-solo"><input /></p><input class="input field-solo" />',
    );
  });

  it("leaves a radio button and a sample of one kind as they are", () => {
    for (const code of [
      '<fieldset class="field"><input class="radio" type="radio" /></fieldset>',
      '<form class="field-ghost"><div class="field"><input class="input" /></div></form>',
    ])
      expect(kind(code)).toBe(code);
  });
});

describe("the files a page names", () => {
  it("are none for a component of the main stylesheet", () => {
    expect(filesOf("badge", [])).toEqual({ css: undefined, script: "none", lead: undefined });
  });

  it("are its own, those of its samples, and those of Glass", () => {
    const { css, script, lead } = filesOf("tabbar", ["tabbar", "icon"]);
    expect(css).toBe(`@import "@abgin/css";
@import "@abgin/css/components/tabbar.css";

/* The samples show these too. */
@import "@abgin/css/components/icon.css";

/* Only for the Glass style. */
@import "@abgin/styles/glass/tabbar.css";`);
    expect(script).toBe("optional");
    expect(lead).toBe("It needs a stylesheet of its own.");
  });

  it("are scripts too, and small stylesheets that belong to it", () => {
    expect(filesOf("stepper", ["stepper"]).lead).toBe(
      "It needs a stylesheet and a script of its own.",
    );
    const button = filesOf("button", ["button-extra"]);
    expect(button.lead).toBeUndefined();
    expect(button.css).toContain("button-extra.css");
  });
});

describe("the pages of the framework", () => {
  const { documentation } = documentationPage(reading.id, "/docs/");
  const places = documentation.map.sections
    .flatMap(({ places }) => places)
    .map((place) => (typeof place === "string" ? place : place[0]));

  it.each(places.flatMap((id) => (guideFor(id) ? [id] : [])))("can show %s", (id) => {
    const guide = guideFor(id);
    if (!guide) throw new Error(`There is no page for ${id}.`);
    const { samples, rows, tile } = guide;
    for (const sample of samples) {
      const html = [liveMarkup(sample), sample.screen ? aroundMarkup(sample.screen) : ""].join("");
      expect(html).not.toMatch(/\{\{[a-z]|\[\[(?:btn|data|aria|--ab)/);
    }
    for (const { code } of [...samples, ...rows])
      if (code) expect(shownCode(code) && copiedCode(code)).toBeTruthy();
    if (tile) expect(tileMarkup(id, guide)).toContain("<");
  });
});
