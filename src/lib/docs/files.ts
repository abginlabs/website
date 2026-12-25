import components from "@abgin/css/components.json";

const componentFiles = import.meta.glob<string>("/node_modules/@abgin/css/dist/components/*.css", {
  eager: true,
  query: "?url",
  import: "default",
});
const glassFiles = import.meta.glob<string>("/node_modules/@abgin/styles/dist/glass/*.css", {
  eager: true,
  query: "?url",
  import: "default",
});

const componentFile = (name: string) =>
  componentFiles[`/node_modules/@abgin/css/dist/components/${name}.css`];
const glassFile = (name: string) =>
  glassFiles[`/node_modules/@abgin/styles/dist/glass/${name}.css`];

const hasGlassFile = (name: string) =>
  `/node_modules/@abgin/styles/dist/glass/${name}.css` in glassFiles;

/** Where the browser finds the stylesheets of a page, and those they need besides in the Glass style. */
export function sheetFiles(names: readonly string[]) {
  return {
    all: names.map((name) => {
      const href = componentFile(name);
      if (!href) throw new Error(`Abgin has no stylesheet ${name}.`);
      return href;
    }),
    glass: names.flatMap((name) => glassFile(name) ?? []),
  };
}

/** What somebody loads to use a component, when Abgin's main stylesheet isn't enough. */
export function filesOf(id: string, names: readonly string[]) {
  const component = components.components.find(({ name }) => name === id);
  const own = names.filter((name) => name === id || name.startsWith(id + "-"));
  const others = names.filter((name) => !own.includes(name));
  const styles = (names: readonly string[]) =>
    names.map((name) => `@import "@abgin/css/components/${name}.css";`);
  const glass = names.filter(hasGlassFile);
  const css = [
    ['@import "@abgin/css";', ...styles(own)],
    others.length > 0 ? ["/* The samples show these too. */", ...styles(others)] : [],
    glass.length > 0
      ? [
          "/* Only for the Glass style. */",
          ...glass.map((name) => `@import "@abgin/styles/glass/${name}.css";`),
        ]
      : [],
  ].filter((part) => part.length > 0);
  const script = component?.module?.startsWith("@abgin/ui/") ? component.javascript : "none";
  const needs = [names.includes(id) && "a stylesheet", script === "required" && "a script"].filter(
    Boolean,
  );

  return {
    css: names.length > 0 ? css.map((part) => part.join("\n")).join("\n\n") : undefined,
    script,
    /** One sentence for the top of the page, when the component doesn't work without these files. */
    lead: needs.length > 0 ? `It needs ${needs.join(" and ")} of its own.` : undefined,
  };
}
