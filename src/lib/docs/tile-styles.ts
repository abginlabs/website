import { version } from "@abgin/css/package.json";
import { guideFor } from "../../samples";
import { componentGroups } from "./map";

const componentFiles = import.meta.glob<string>("/node_modules/@abgin/css/dist/components/*.css", {
  eager: true,
  query: "?raw",
  import: "default",
});
const glassFiles = import.meta.glob<string>("/node_modules/@abgin/styles/dist/glass/*.css", {
  eager: true,
  query: "?raw",
  import: "default",
});

/** The two stylesheets of the page of all components: what its tiles need, and what they need besides in Glass. */
export function tileStyles() {
  const names = new Set(
    componentGroups.flatMap(({ places }) => places.flatMap(({ id }) => guideFor(id)?.sheets ?? [])),
  );
  const join = (files: Record<string, string>, folder: string) =>
    [...names].flatMap((name) => files[`${folder}/${name}.css`] ?? []).join("\n");
  return {
    components: join(componentFiles, "/node_modules/@abgin/css/dist/components"),
    "components-glass": join(glassFiles, "/node_modules/@abgin/styles/dist/glass"),
  };
}

/** Where they are. The version makes a browser fetch them again after an update. */
export const tileSheets = {
  all: [`/docs/files/components.css?v=${version}`],
  glass: [`/docs/files/components-glass.css?v=${version}`],
};
