import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  openChangelog,
  openDocuments,
  pagesWithoutDocument,
  takeDocuments,
} from "../../scripts/documents.mjs";

let root;
let documents;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "abgin-documents-"));
  documents = join(root, "documents");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const map = (...places) => ({
  sections: [
    { title: "Foundations", part: "guides", places: ["colors"] },
    { title: "Layout", part: "components", places },
  ],
  partOf: {},
});

/** What the framework makes of its pages: the version each one is written for, and what it says. */
function framework(pages, changelog = {}) {
  const from = mkdtempSync(join(root, "framework-"));
  mkdirSync(join(from, "pictures"));
  writeFileSync(join(from, "pictures", "tulips.jpg"), "tulips");
  const index = Object.entries(pages).map(([id, [since, lead, demo]]) => {
    writeFileSync(join(from, id + ".json"), JSON.stringify({ since, title: id, lead }));
    if (demo) writeFileSync(join(from, id + ".demo.js"), demo);
    return [id, { since, hash: lead }];
  });
  writeFileSync(
    join(from, "index.json"),
    JSON.stringify({ version: "0.0.0", format: 1, pages: Object.fromEntries(index) }),
  );
  writeFileSync(join(from, "map.json"), JSON.stringify(map(...Object.keys(pages))));
  for (const [version, lead] of Object.entries(changelog)) {
    mkdirSync(join(from, "changelog"), { recursive: true });
    writeFileSync(join(from, "changelog", version + ".json"), JSON.stringify({ lead }));
  }
  return from;
}

const take = (version, pages, options) =>
  takeDocuments(framework(pages), documents, version, options);
const lead = (id, version) => openDocuments(documents, version)?.read(id)?.lead;

describe("the pages of a release", () => {
  it("are taken once, and then only when they changed", () => {
    expect(take("0.4.0", { card: ["0.4.0", "one"], button: ["0.4.0", "one"] }).taken).toEqual([
      "card",
      "button",
    ]);
    expect(take("0.5.0", { card: ["0.4.0", "one"], button: ["0.4.0", "one"] }).taken).toEqual([]);
    expect(take("0.8.0", { card: ["0.8.0", "two"], button: ["0.4.0", "one"] }).taken).toEqual([
      "card",
    ]);
    expect(readdirSync(join(documents, "pages", "card"))).toEqual(["0.4.0.json", "0.8.0.json"]);
    expect(readdirSync(join(documents, "pages", "button"))).toEqual(["0.4.0.json"]);
  });

  it("serve every later version until they change", () => {
    take("0.4.0", { card: ["0.4.0", "one"] });
    take("0.8.0", { card: ["0.8.0", "two"] });
    expect(["0.4.0", "0.4.1", "0.7.3"].map((version) => lead("card", version))).toEqual([
      "one",
      "one",
      "one",
    ]);
    expect(["0.8.0", "1.0.0"].map((version) => lead("card", version))).toEqual(["two", "two"]);
    expect(openDocuments(documents, "0.3.0")).toBeUndefined();
    expect(openDocuments(documents, "0.9.0-next.1")).toBeUndefined();
  });

  it("are all taken when a release in between was missed", () => {
    take("0.4.0", { card: ["0.4.0", "one"], list: ["0.4.0", "one"] });
    expect(take("0.6.0", { card: ["0.5.0", "two"], list: ["0.6.0", "two"] }).taken).toEqual([
      "card",
      "list",
    ]);
    expect(lead("card", "0.5.0")).toBe("one");
    expect(lead("card", "0.6.0")).toBe("two");
  });

  it("stay for the versions that had the component", () => {
    take("0.4.0", { card: ["0.4.0", "one"], swipe: ["0.4.0", "one"] });
    expect(take("0.5.0", { card: ["0.4.0", "one"] }).gone).toEqual(["swipe"]);
    expect(lead("swipe", "0.4.2")).toBe("one");
    expect(lead("swipe", "0.5.0")).toBeUndefined();
  });

  it("never change without a new number", () => {
    take("0.4.0", { card: ["0.4.0", "one"] });
    expect(() => take("0.5.0", { card: ["0.4.0", "two"] })).toThrow(/card changed/);
  });

  it("leave out what comes with a later one", () => {
    expect(take("0.4.0", { card: ["0.4.0", "one"], chart: ["next", "one"] }).taken).toEqual([
      "card",
    ]);
    expect(openDocuments(documents, "0.4.0").ids).toEqual(["card"]);
    expect(() => take("0.5.0", { card: ["next", "two"] })).toThrow(/Take the pages from/);
  });

  it("can be read before they are released", () => {
    take("0.4.0", { card: ["next", "two"], chart: ["next", "one"] }, { unreleased: true });
    expect(lead("chart", "0.4.0")).toBe("one");
  });

  it("bring their scripts and pictures, and say the version people read", () => {
    take("0.4.0", { card: ["0.4.0", "Abgin \ue002", "export {}"], list: ["0.4.0", "one"] });
    const { demos } = openDocuments(documents, "0.5.0");
    expect(demos.map(([id]) => id)).toEqual(["card"]);
    expect(readFileSync(demos[0][1], "utf8")).toBe("export {}");
    expect(readFileSync(join(documents, "pictures", "tulips.jpg"), "utf8")).toBe("tulips");
    expect(lead("card", "0.5.0")).toBe("Abgin 0.5.0");
  });

  it("without a document of the framework get the category of their group", () => {
    take("0.4.0", { card: ["0.4.0", "one"], colors: ["0.4.0", "two"], hidden: ["0.4.0", "one"] });
    const opened = { ...openDocuments(documents, "0.4.0"), map: map("card") };
    expect(pagesWithoutDocument(opened, [{ id: "card" }])).toMatchObject([
      { id: "colors", description: "two", category: "Styling and customization" },
    ]);
  });
});

describe("the changelog", () => {
  const takeWith = (version, changelog, options) =>
    takeDocuments(framework({}, changelog), documents, version, options);
  const read = (version) =>
    openChangelog(documents, version).map(({ version, lead }) => [version, lead]);

  it("has a file for each version, the newest one first", () => {
    takeWith("0.10.0", { "0.9.0": "one", "0.10.0": "two" });
    expect(read("0.10.0")).toEqual([
      ["0.10.0", "two"],
      ["0.9.0", "one"],
    ]);
    // An older version doesn't know what came after it.
    expect(read("0.9.3")).toEqual([["0.9.0", "one"]]);
  });

  it("keeps what is here, and takes a line that was corrected", () => {
    takeWith("0.4.0", { "0.4.0": "one" });
    takeWith("0.5.0", { "0.4.0": "better", "0.5.0": "two" });
    // A release from before the framework wrote a changelog brings none.
    takeWith("0.6.0", {});
    expect(read("0.6.0")).toEqual([
      ["0.5.0", "two"],
      ["0.4.0", "better"],
    ]);
  });

  it("shows what is still to come only where people write it", () => {
    const changelog = { "0.4.0": "one", "0.5.0": "two", next: "three" };
    takeWith("0.4.0", changelog);
    expect(read()).toEqual([["0.4.0", "one"]]);
    takeWith("0.4.0", changelog, { unreleased: true });
    expect(read().map(([version]) => version)).toEqual(["next", "0.5.0", "0.4.0"]);
    expect(read("0.4.0")).toEqual([["0.4.0", "one"]]);
  });
});
