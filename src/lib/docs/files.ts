import components from "@abgin/css/components.json";

/** Files by their own name, wherever the packages of the chosen version are. */
export const byName = <File>(files: Record<string, File>) =>
  new Map(
    Object.entries(files).map(([path, file]) => [
      path.slice(path.lastIndexOf("/") + 1, path.indexOf(".", path.lastIndexOf("/"))),
      file,
    ]),
  );

const componentFiles = byName(
  import.meta.glob<string>("~abgin/css/dist/components/*.css", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
const glassFiles = byName(
  import.meta.glob<string>("~abgin/styles/dist/glass/*.css", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

/** The stylesheets for text and for what is behind it stand beside those of the components. */
const wholeFiles = byName(
  import.meta.glob<string>("~abgin/css/dist/{type,prose,background}.css", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

const wholeFile = (name: string) => wholeFiles.get(name);
const componentFile = (name: string) =>
  wholeFile(name) ?? componentFiles.get(name) ?? packageFiles.get(name);
const glassFile = (name: string) => glassFiles.get(name);

/** Some packages beside `@abgin/css` have stylesheets too: `widgets/gauge` is `@abgin/widgets/gauge.css`. */
export const byPackage = <File>(files: Record<string, File>) =>
  new Map(
    Object.entries(files).map(([path, file]) => {
      const [, name = "", sheet = ""] = /([a-z]+)\/dist\/(.+)\.css$/.exec(path) ?? [];
      return [`${name}/${sheet}`, file];
    }),
  );
const packageFiles = byPackage(
  import.meta.glob<string>("~abgin/{move,widgets}/dist/**/*.css", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);

const parent = "widgets/base";
const isWidget = (name: string) => name.startsWith("widgets/");

/**
 * The stylesheets in the order they need: a component, the parent of all widgets, the widgets, and last what a colored
 * widget is made of in each style.
 */
export function inOrder(names: readonly string[], ofPackages: ReadonlyMap<string, unknown>) {
  const widgets = names.filter(isWidget);
  if (widgets.length === 0) return names;
  const materials = [...ofPackages.keys()].filter((name) => name.startsWith("widgets/materials/"));
  return [...names.filter((name) => !isWidget(name)), parent, ...widgets, ...materials];
}

/** Where the browser finds the stylesheets of a page, and those they need besides in the Glass style. */
export function sheetFiles(names: readonly string[]) {
  return {
    // Every page of the documentation has the one for backgrounds already: the photo behind Glass needs it.
    all: inOrder(names, packageFiles).flatMap((name) => {
      if (name === "background") return [];
      const href = componentFile(name);
      if (!href) throw new Error(`Abgin has no stylesheet ${name}.`);
      return href;
    }),
    glass: names.flatMap((name) => glassFile(name) ?? []),
  };
}

/** What somebody loads to use a component, when Abgin's main stylesheet isn't enough. */
export function filesOf(id: string, names: readonly string[]) {
  if (names.some(isWidget)) return filesOfWidget(id, names);
  const component = components.components.find(({ name }) => name === id);
  const own = names.filter((name) => name === id || name.startsWith(id + "-") || wholeFile(name));
  const others = names.filter((name) => !own.includes(name));
  const styles = (names: readonly string[]) =>
    names.map((name) => `@import "@abgin/css/${wholeFile(name) ? "" : "components/"}${name}.css";`);
  const glass = names.filter((name) => glassFiles.has(name));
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
  const needs = [
    names.some((name) => name === id || wholeFile(name)) && "a stylesheet",
    script === "required" && "a script",
  ].filter(Boolean);

  return {
    // A page about something else, such as the direction of text, has nothing of its own to load.
    css:
      names.length > 0 && (component || own.length > 0)
        ? css.map((part) => part.join("\n")).join("\n\n")
        : undefined,
    script,
    /** One sentence for the top of the page, when the component doesn't work without these files. */
    lead: needs.length > 0 ? `It needs ${needs.join(" and ")} of its own.` : undefined,
  };
}

const scriptOf = (name: string) =>
  components.components.find((component) => component.name === name)?.javascript;

/** The same for one widget. The page about all of them says it in a sample, so it needs no list. */
function filesOfWidget(id: string, names: readonly string[]) {
  const own = id.replace("widget-", "widgets/");
  const others = names.filter((name) => !isWidget(name));
  const files = [
    "css",
    ...others.map((name) => `css/components/${name}.css`),
    parent + ".css",
    own + ".css",
  ];
  return {
    css: names.includes(own)
      ? files.map((file) => `@import "@abgin/${file}";`).join("\n")
      : undefined,
    script: others.some((name) => scriptOf(name) === "required") ? "required" : "none",
    lead: undefined,
  };
}
