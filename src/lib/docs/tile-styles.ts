import { version } from "@abgin/css/package.json";
import { documentationPage, reading } from "../documentation-context";
import { guideFor } from "./documents";
import { byName } from "./by-name";
import { byPackage, inOrder } from "./files";
import { componentGroups } from "./map";
import { addedPages } from "./releases";

const componentFiles = import.meta.glob<string>("~abgin/css/dist/components/*.css", {
  eager: true,
  query: "?raw",
  import: "default",
});
const glassFiles = import.meta.glob<string>("~abgin/styles/dist/glass/*.css", {
  eager: true,
  query: "?raw",
  import: "default",
});
const packageFiles = byPackage(
  import.meta.glob<string>("~abgin/{move,widgets}/dist/**/*.css", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
);

const { context, documentation } = documentationPage(reading.id, "/docs/");

/** The two stylesheets of the pages with tiles: what its tiles need, and what they need besides in Glass. */
export function tileStyles() {
  const shown = [
    ...componentGroups(documentation.map).flatMap(({ places }) => places.map(({ id }) => id)),
    ...addedPages,
  ];
  const names = new Set(shown.flatMap((id) => guideFor(id)?.sheets ?? []));
  const join = (files: Record<string, string>, others = new Map<string, string>()) => {
    const sheets = byName(files);
    return inOrder([...names], packageFiles)
      .flatMap((name) => sheets.get(name) ?? others.get(name) ?? [])
      .join("\n");
  };
  return { components: join(componentFiles, packageFiles), "components-glass": join(glassFiles) };
}

/** Where they are. The version makes a browser fetch them again after an update. */
export const tileSheets = {
  all: [`${context.docsNamespace}files/components.css?v=${version}`],
  glass: [`${context.docsNamespace}files/components-glass.css?v=${version}`],
};
