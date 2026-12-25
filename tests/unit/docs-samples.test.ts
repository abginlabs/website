import classes from "@abgin/css/classes.json";
import { OPTICAL_PARAMETERS } from "@abgin/glass";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { filesOf } from "../../src/lib/docs/files";
import { kindPlace, withKindPlaces } from "../../src/lib/docs/kinds";
import { componentGroups, partOf } from "../../src/lib/docs/map";
import {
  classesIn,
  copiedCode,
  liveMarkup,
  shownCode,
  slug,
  tileMarkup,
  type ComponentGuide,
} from "../../src/lib/docs/sample";
import { guide as engine } from "../../src/samples/renderer";

const shipped = classes.components as Record<string, { classes: string[] }>;
/** This one is known to the script of the tooltip only, so the list of Abgin's classes leaves it out. */
const inScripts: Record<string, string[]> = { tooltip: ["tooltip-open"] };
const everyClass = new Set([
  ...Object.values(inScripts).flat(),
  ...Object.values(shipped).flatMap((component) => component.classes),
  ...(classes.utilities as string[]),
  // The stylesheet for pictures behind things is a file of its own, and the list of classes leaves it out.
  "background",
  "background-content",
  "background-media",
]);

const guides = import.meta.glob<ComponentGuide>(
  ["../../src/samples/*.ts", "!../../src/samples/index.ts", "!../../src/samples/*.demo.ts"],
  { eager: true, import: "guide" },
);
const read = (path: string) => readFileSync(createRequire(import.meta.url).resolve(path), "utf8");
const stylesheet = (name: string) => read(`@abgin/css/components/${name}.css`);
const standard = read("@abgin/css/standard.css");

/** Every word in the scripts of Abgin, which read `data-choose-date` as `chooseDate`. */
const folder = dirname(createRequire(import.meta.url).resolve("@abgin/ui/auto"));
const scripts = new Set(
  readdirSync(folder)
    .filter((name) => name.endsWith(".js"))
    .flatMap((name) => readFileSync(join(folder, name), "utf8").match(/[a-zA-Z][a-zA-Z-]*/g) ?? [])
    .flatMap((word) => [word, word.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase())]),
);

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

/** Pages about something that isn't a component, and its stylesheet. */
const wholeFiles: Record<string, string> = {
  text: "type",
  prose: "prose",
  background: "background",
};
const wholeFile = (name: string) => read(`@abgin/css/${name}.css`);
const classesOfFile = (name: string) => [
  ...new Set(wholeFile(name).match(new RegExp(`(?<=\\.)${name}(?:-[a-z0-9-]+)?`, "g"))),
];

const pages = Object.entries(guides).map(
  ([file, guide]) => [file.slice("../../src/samples/".length, -".ts".length), guide] as const,
);
const onlyGlass = ({ samples }: ComponentGuide) => samples.every(({ photo }) => photo);

/** The stylesheets that a page doesn't have by itself. The small ones are in the one that every page has. */
const extra = Object.entries(shipped).filter(([, { classes }]) =>
  classes.every((name) => !standard.includes(`.${name}`)),
);

/** What `npm create @abgin` understands. */
const optionsOfCreate = new Set(["--template", "--style", "--color", "--force"]);

const partsOf = (id: string) => [
  id,
  ...Object.keys(partOf).filter((small) => partOf[small] === id),
];

describe.each(pages.filter(([, guide]) => !onlyGlass(guide)))("the page of %s", (id, guide) => {
  const { samples, rows, sheets = [], settings: all = [] } = guide;
  const code = samples.map(({ code }) => code).join("\n");
  const live = samples.map(({ live = "" }) => live).join("\n");

  it("uses only classes that Abgin ships", () => {
    const whole = new Set(
      sheets.filter((name) => Object.values(wholeFiles).includes(name)).flatMap(classesOfFile),
    );
    const known = (name: string) => everyClass.has(name) || whole.has(name);
    // A class of the reader's own is one that the same code gives a style, or looks for by script.
    const own = (name: string) => new RegExp(`\\.${name}\\b`).test(code);
    // On the page of Tailwind a class can have a variant in front, or be one of Tailwind's own.
    const names = [...classesIn(code)]
      .map((name) => (id === "tailwind" ? name.slice(name.indexOf(":") + 1) : name))
      .filter((name) => id !== "tailwind" || !/^(?:px|rounded|bg|text)-/.test(name));
    expect(names.filter((name) => !known(name) && !own(name))).toEqual([]);
    // What only the page has, such as a square in a color, says so in its name.
    expect(
      [...classesIn(live)].filter((name) => !known(name) && !name.startsWith("docs-")),
    ).toEqual([]);
  });

  it("loads the stylesheet of everything it shows", () => {
    const used = [...classesIn(code + live)];
    const needed = extra
      .filter(([, { classes }]) => used.some((name) => classes.includes(name)))
      .map(([component]) => component);
    expect(needed.filter((component) => !sheets.includes(component))).toEqual([]);
  });

  it("names only settings that Abgin has", () => {
    // Some times are read by a script, not by a stylesheet.
    const styles = partsOf(id)
      .map((part) => (part in shipped ? stylesheet(part) : standard + wholeFile("background")))
      .join("\n");
    const settings = [...all, ...rows.flatMap(({ settings = [] }) => settings)].map(
      // Three dots stand for many names that begin the same way.
      ([name]) => name.replace("…", ""),
    );
    const known = (name: string) =>
      styles.includes(name) ||
      (id === "styles" && read("@abgin/styles/glass.css").includes(name)) ||
      (id === "start" && optionsOfCreate.has(name)) ||
      scripts.has(name.replace(/^(?:data-|--)/, ""));
    expect(
      settings.filter(
        (name) => (name.startsWith("--") || name.startsWith("data-")) && !known(name),
      ),
    ).toEqual([]);
  });

  it("has headings, ids and radio groups that don't get in each other's way", () => {
    const titles = [
      ...[...samples, ...rows].map(({ title }) => slug(title)),
      ...samples.flatMap(({ formerly = [] }) => formerly),
    ];
    expect(titles).toEqual([...new Set(titles)]);
    // A sample on a screen of its own is a page of its own.
    const page = samples.filter(({ screen }) => !screen).map((sample) => liveMarkup(sample));
    const ids = page.flatMap((html) => [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
    expect([...titles, ...ids]).toEqual([...new Set([...titles, ...ids])]);
    const groups = page.flatMap((html) => [
      ...new Set([...html.matchAll(/type="radio" name="([^"]+)"/g)].map(([, name]) => name)),
    ]);
    expect(groups).toEqual([...new Set(groups)]);
  });
});

describe("the page of all components", () => {
  const tiles = componentGroups.flatMap(({ places }) =>
    places.map(({ id }) => {
      const guide = guides[`../../src/samples/${id}.ts`];
      if (!guide) throw new Error(`There is no page for ${id}.`);
      return { id, guide, html: tileMarkup(id, guide) };
    }),
  );

  it("has a tile for each one, with other words to find it by", () => {
    expect(tiles.filter(({ guide }) => !guide.tile?.also).map(({ id }) => id)).toEqual([]);
    expect(new Set(tiles.map(({ id }) => id))).toEqual(
      new Set(pages.filter(([, { tile }]) => tile).map(([id]) => id)),
    );
  });

  it("uses only classes that Abgin ships, and those of the tiles", () => {
    for (const { id, html } of tiles)
      expect(
        [...classesIn(html)].filter((name) => !everyClass.has(name) && !name.startsWith("docs-")),
        id,
      ).toEqual([]);
  });

  it("has the stylesheet of everything it shows", () => {
    const sheets = new Set(tiles.flatMap(({ guide }) => guide.sheets ?? []));
    const used = new Set(tiles.flatMap(({ html }) => [...classesIn(html)]));
    const needed = extra
      .filter(([, { classes }]) => classes.some((name) => used.has(name)))
      .map(([component]) => component);
    expect(needed.filter((component) => !sheets.has(component))).toEqual([]);
  });

  it("gives every id once", () => {
    const ids = tiles.flatMap(({ html }) =>
      [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id),
    );
    expect(ids).toEqual([...new Set(ids)]);
  });
});

describe.each(pages.filter(([, { classes }]) => classes))("all classes of %s", (id, guide) => {
  it("are listed once", () => {
    const own = new Set(
      partsOf(id).flatMap((part) => [
        ...(shipped[part]?.classes ?? []),
        ...(inScripts[part] ?? []),
        ...(wholeFiles[part] ? classesOfFile(wholeFiles[part]) : []),
      ]),
    );
    const listed = (guide.classes ?? []).flatMap(([, names]) => names.split(" "));
    const base = [...classesIn(guide.samples[0]?.code ?? "")];
    expect(listed).toEqual([...new Set(listed)]);
    expect([...own].filter((name) => !listed.includes(name) && !base.includes(name))).toEqual([]);
    expect(listed.filter((name) => !own.has(name))).toEqual([]);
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
