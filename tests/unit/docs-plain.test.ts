import { describe, expect, it } from "vitest";
import { fullText, shortText } from "../../src/lib/docs/plain";
import { sizes } from "../../src/lib/docs/sizes";

describe("the documentation as text, for assistants", () => {
  const site = new URL("https://docs.example");
  const full = fullText(site);

  it("lists every page with its address", () => {
    const short = shortText(site);
    for (const route of [
      "/docs/installation/",
      "/docs/start/",
      "/docs/components/tree/",
      "/docs/api/",
    ])
      expect(short).toContain(`(https://docs.example${route})`);
    expect(shortText(undefined)).toContain("(/docs/installation/)");
  });

  it("has the code of every component, clean to copy", () => {
    expect(full).toContain("## Button\n");
    expect(full).toContain('<button class="btn btn-soft');
    expect(full.match(/^## /gm)?.length).toBeGreaterThan(100);
    // Only the page needs these: what is bold, the icons, and the places a menu fills in.
    expect(full).not.toMatch(/\{\{[a-z-]+[.}]|[\ue000\ue001]/);
    expect(full).not.toMatch(/\[\[(?:btn|data|aria|--ab)/);
  });
});

describe("the sizes on the page of benchmarks", () => {
  it("are measured in the packages of this release", () => {
    const bytes = (list: keyof typeof sizes) => Object.fromEntries(sizes[list]());
    const pages = bytes("pages");
    expect(pages["One button"]).toBeGreaterThan(3000);
    expect(pages["One button"]).toBeLessThan(pages["A form"] ?? 0);
    expect(pages["A form"]).toBeLessThan(pages["Every component"] ?? 0);
    expect(pages["Every component"]).toBeLessThan(40_000);
    expect(Object.values(bytes("styles")).every((size) => size > 2000 && size < 20_000)).toBe(true);
    const scripts = bytes("scripts");
    expect(scripts["Tabs"]).toBeGreaterThan(1000);
    expect(scripts["Glass engine"]).toBeGreaterThan(20_000);
  });
});
