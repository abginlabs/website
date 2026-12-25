import { describe, expect, it } from "vitest";
import { byPackage, filesOf, inOrder } from "../../src/lib/docs/files";

describe("the stylesheets of widgets and Move", () => {
  const files = byPackage({
    "/packages/move/dist/window.css": "window",
    "/packages/widgets/dist/base.css": "base",
    "/packages/widgets/dist/gauge.css": "gauge",
    "/packages/widgets/dist/materials/clay.css": "clay",
  });

  it("are known by their package and their name", () => {
    expect([...files.keys()]).toEqual([
      "move/window",
      "widgets/base",
      "widgets/gauge",
      "widgets/materials/clay",
    ]);
  });

  it("come after the components, the parent first and the materials last", () => {
    expect(inOrder(["widgets/gauge", "meter"], files)).toEqual([
      "meter",
      "widgets/base",
      "widgets/gauge",
      "widgets/materials/clay",
    ]);
    expect(inOrder(["move/move", "tile"], files)).toEqual(["move/move", "tile"]);
  });

  it("are listed on the page of a widget, and not on the one about all of them", () => {
    expect(filesOf("widget-gauge", ["widgets/gauge", "meter"]).css).toBe(
      ["css", "css/components/meter.css", "widgets/base.css", "widgets/gauge.css"]
        .map((file) => `@import "@abgin/${file}";`)
        .join("\n"),
    );
    expect(filesOf("widgets", ["widgets/gauge", "meter"]).css).toBeUndefined();
    expect(filesOf("move", ["move/move"]).css).toBeUndefined();
  });
});
