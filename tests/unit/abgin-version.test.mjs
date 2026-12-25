import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { abginVersion } from "../../scripts/abgin-vite.mjs";
import { readingVersion, screenAddress } from "../../scripts/reading-version.mjs";

const reading = readingVersion(process.cwd(), {});
const aliases = (options) => abginVersion({ ...reading, ...options }).config().resolve.alias;
const place = (id, list) => {
  const alias = list.find(({ find }) => find.test(id));
  return alias && id.replace(alias.find, alias.replacement);
};

describe("the packages of the chosen version", () => {
  it("are those of the website, which Vite finds by itself", () => {
    expect(reading).toMatchObject({ installed: true, older: false });
    expect(place("@abgin/css/standard.css", aliases())).toBeUndefined();
    expect(place("~abgin/css/dist/themes/*.css", aliases())).toMatch(
      /node_modules\/@abgin\/css\/dist\/themes\/\*\.css$/,
    );
  });

  it("are files in the folder of an older one, whatever a page asks for", () => {
    const list = aliases({ installed: false });
    for (const name of readdirSync(reading.packages)) {
      const { exports } = JSON.parse(readFileSync(`${reading.packages}/${name}/package.json`));
      for (const path of Object.keys(exports).filter((path) => !path.includes("*"))) {
        const file = place(`@abgin/${name}${path.slice(1)}`, list);
        expect(existsSync(file ?? ""), `${name} ${path}`).toBe(true);
      }
    }
    const card = place("@abgin/css/components/card.css?raw", list);
    expect(card).toMatch(/\/css\/dist\/components\/card\.css\?raw$/);
    expect(place("@abgin/css/themes/golab.theme.json", list)).toMatch(/golab\.theme\.json$/);
    expect(place("@abgin/something-new", list)).toBeUndefined();
  });

  it("can be those of a framework folder beside the website", () => {
    const local = readingVersion(process.cwd(), { ABGIN_FRAMEWORK: "../framework" });
    expect(local).toMatchObject({ framework: resolve("../framework"), installed: false });
    expect(local.documents).toContain(".review");
    expect(() => readingVersion(process.cwd(), { ABGIN_VERSION: "v0-0-1" })).toThrow(/v0-0-1/);
  });

  it("give the small screen of the samples an address of its own", () => {
    expect(screenAddress("/docs/")).toBe("/screen/");
    expect(screenAddress("/docs/0.4.0/")).toBe("/docs/0.4.0/screen/");
  });
});
