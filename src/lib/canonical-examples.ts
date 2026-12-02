import { canonicalPreviewPresentation, pinnedCoreUrl } from "../../scripts/content-links.mjs";

interface Specimen {
  anchor: string;
  interaction: "static" | "native" | "enhanced" | "optical";
}

interface Example {
  id: string;
  page: string;
  sources: string[];
  imports: string[];
  components: Record<string, Specimen>;
  features?: Record<string, string>;
}

export interface CanonicalExampleCatalog {
  lock: { sourceRepository: string; documentationRevision: string };
  exampleNamespace: string;
  examples?: {
    examples: Example[];
    quickStart: { pages: string[]; sources: string[]; imports: string[] };
  };
  sources: Map<string, Buffer>;
}

const sourceRoot = "examples/documentation/";
const featureArticles = new Map([
  ["prose", "prose"],
  ["background", "background"],
  ["behaviors", "clipboard"],
]);

function displayFiles(catalog: CanonicalExampleCatalog, paths: string[]) {
  return [...new Set(paths)]
    .filter((name) => /\.(?:html|css|js|ts|json)$/.test(name))
    .map((name) => {
      const path = sourceRoot + name;
      const bytes = catalog.sources.get(path);
      if (!bytes) throw new Error(`Missing verified source ${path}`);
      return {
        name: name.replace(/^quick-start\//, ""),
        source: bytes.toString("utf8"),
        sourceUrl: pinnedCoreUrl(catalog.lock, path),
        language: name.slice(name.lastIndexOf(".") + 1),
      };
    });
}

export function canonicalExamplesFor(
  catalog: CanonicalExampleCatalog,
  article: string,
  title: string,
) {
  const inventory = catalog.examples;
  if (!inventory) return [];
  if (article === "installation" && inventory.quickStart.pages.length) {
    const { pages, sources, imports } = inventory.quickStart;
    return [
      {
        id: "quick-start-example",
        title: "Quick Start files",
        fullUrl: `${catalog.exampleNamespace}${pages[0]}`,
        previewUrl: `${catalog.exampleNamespace}${pages[0]}?embed=1`,
        height: 300,
        files: displayFiles(catalog, [...pages, ...sources]),
        imports,
      },
    ];
  }
  const feature = featureArticles.get(article);
  return inventory.examples.flatMap((example, _, entries) => {
    const component = example.components[article];
    const anchor = component?.anchor ?? (feature && example.features?.[feature]);
    if (!anchor) return [];
    const path = `${catalog.exampleNamespace}${example.page}`;
    const preview = canonicalPreviewPresentation(example.page, anchor, catalog.exampleNamespace);
    const additional =
      entries.filter(({ components }) => Object.hasOwn(components, article)).length > 1;
    const heading =
      article === "button"
        ? "Button in a reading page"
        : additional && example.id === "page-two"
          ? "Navigation to page two"
          : `${title} example`;
    return [
      {
        id: `example-${example.id}-${article}`,
        title: heading,
        previewUrl: preview.url,
        fullUrl: `${path}#${anchor}`,
        height:
          preview.height ??
          (component?.interaction === "enhanced" ||
          component?.interaction === "optical" ||
          feature === "background"
            ? 440
            : 340),
        files: displayFiles(catalog, [example.page, ...example.sources]),
        imports: example.imports,
      },
    ];
  });
}
