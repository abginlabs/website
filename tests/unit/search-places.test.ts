import { describe, expect, it } from "vitest";
import { places } from "../../src/lib/site/places";
import { findPlaces } from "../../src/scripts/search-places";

const found = (query: string) => findPlaces(query, places).map(({ href }) => href);

describe("places outside the documentation", () => {
  it("finds a style, a theme and a generator by name", () => {
    expect(found("Glass")[0]).toBe("/styles/#glass");
    expect(found("casp")[0]).toBe("/themes/#caspian");
    expect(found("theme generator")[0]).toBe("/themes/generator/");
    expect(found("glass style")).toEqual(["/styles/#glass"]);
  });

  it("finds a theme by how it feels, and stays short", () => {
    expect(found("calm").length).toBeGreaterThan(0);
    expect(found("calm").length).toBeLessThanOrEqual(4);
  });

  it("leaves the words of the documentation alone", () => {
    for (const query of ["button", "btn-primary", "data-table", "g", "", "@abgin/css"])
      expect(found(query), query).toEqual([]);
  });
});
