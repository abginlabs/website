import { checkThemeFile, themeFileCss } from "@abgin/css/theme-file";
import { describe, expect, it } from "vitest";
import {
  banks,
  dealt,
  fineDials,
  glassDials,
  pairs,
  shapeDials,
} from "../../src/lib/themes/generator";
import {
  data,
  decode,
  encode,
  file,
  nameFrom,
  nameProblem,
  read,
  ready,
  settings,
  startOf,
  tidy,
  type Draft,
} from "../../src/scripts/themes/generator/draft";
import { painted } from "../../src/scripts/themes/generator/color";

const ocean: Draft = {
  name: "ocean",
  label: "Océan",
  light: { primary: "oklch(52% 0.12 230)" },
  dark: { primary: "oklch(76% 0.11 230)" },
  radius: { box: "1.5rem" },
  field: "filled",
};

describe("a theme on its way", () => {
  it("comes back from an address as it was", () => {
    expect(decode(encode(ocean))).toEqual(ocean);
    expect(encode(ocean)).toMatch(/^[\w-]+$/);
  });

  it("is not made from a broken address or a wrong file", () => {
    expect(decode("%%%")).toBeUndefined();
    expect(decode(encode({ ...ocean, light: { primary: "bluish" } }))).toBeUndefined();
    expect(read({ name: "x", light: { primary: "bluish" } }).problems).toHaveLength(1);
    expect(read({ name: "x", extends: "nowhere" }).problems[0]).toContain("nowhere");
  });

  it("keeps every color of a file as oklch()", () => {
    const { draft } = read({ name: "x", light: { primary: "#0a7f5a" } });
    expect((draft?.light || {})["primary"]).toMatch(/^oklch\(/);
  });

  it("says only what it changes, and always has a main color", () => {
    expect(tidy({ ...startOf("yalda", "x"), radius: {}, label: "" })).toEqual({
      name: "x",
      extends: "yalda",
    });
    expect((tidy({ name: "x", dark: {} }).light || {})["primary"]).toMatch(/^oklch\(/);
  });
});

describe("the name of a theme", () => {
  it("can be written in HTML", () => {
    expect(nameFrom("  Océan Blue! 2 ")).toBe("ocean-blue-2");
    expect(nameFrom("7 seas")).toBe("seas");
    expect(nameFrom("آبگینه")).toBe("");
  });

  it("is not one that Abgin has already", () => {
    expect(nameProblem("ocean")).toBeUndefined();
    for (const name of ["", "yalda", "abgineh", "dark", "ocean-light"])
      expect(nameProblem(name), name).toBeTruthy();
  });
});

describe("the desk", () => {
  it("has a wheel for every color that the contrast screen and Shuffle use", () => {
    const wheels = banks.flatMap(({ colors }) => colors.map(({ key }) => key));
    expect(new Set(wheels).size).toBe(wheels.length);
    for (const key of [...dealt, ...pairs.flatMap(([words, behind]) => [words, behind])])
      expect(wheels).toContain(key);
    for (const { colors } of banks) expect(colors).toHaveLength(4);
  });

  it("writes a valid theme at both ends of every dial, for every theme it starts from", () => {
    const dials = [...shapeDials, ...fineDials, ...glassDials];
    for (const from of Object.keys(ready))
      for (const end of ["min", "max"] as const) {
        const draft = startOf(from, "x");
        for (const { name, [end]: value } of dials) settings[name]?.write(draft, value);
        const { problems } = checkThemeFile(tidy(draft));
        expect(problems, `${from} at ${end}`).toEqual([]);
        for (const { name, [end]: value } of [...fineDials, ...glassDials])
          expect(settings[name]?.read(draft), name).toBeCloseTo(value);
      }
    expect(() => themeFileCss(file(ocean), data)).not.toThrow();
  });

  it("reads a color that a browser mixed", () => {
    expect(painted("oklab(0.5 0 0.1)")).toEqual({ l: 0.5, c: 0.1, h: 90, alpha: 1 });
    expect(painted("oklab(0.7 -1e-4 0 / 0.5)")).toMatchObject({ l: 0.7, h: 180, alpha: 0.5 });
    expect(painted("oklch(0.42 0.02 270)")).toMatchObject({ l: 0.42, c: 0.02, h: 270 });
  });
});
