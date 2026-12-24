import { createRequire } from "node:module";
import { isSourcePath, readSourceIdentities } from "./content-source.mjs";

const require = createRequire(import.meta.url);
const identifier = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const publicRoute = /^\/(?:docs(?:\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*)+|changelog)\/$/;
const optionalGroup = "Optional presentation components";
// Core lists the optional components in one long table. Here each one joins the group of its job.
const categoryGroups = new Map([
  ["actions", "Actions"],
  ["forms", "Form controls"],
  ["data", "Data display and layout"],
  ["layout", "Data display and layout"],
  ["navigation", "Navigation"],
  ["feedback", "Feedback"],
  ["overlays", "Overlays"],
]);

// Curate article groups here. Component routes and the component reading order come from Core.
export const articlePlan = [
  {
    id: "installation",
    route: "/docs/installation/",
    title: "Installation",
    description: "Choose an Abgin package and set up styles, behaviors, themes, and Glass.",
    category: "Getting started",
    sourcePath: "docs/INSTALLATION.md",
  },
  {
    id: "start",
    route: "/docs/start/",
    title: "Start a new app",
    description: "Make a new app with one command: pick a starter and a style, and open it.",
    category: "Getting started",
    sourcePath: "packages/create/README.md",
  },
  {
    id: "switching",
    route: "/docs/styling/switching/",
    title: "Switch styles",
    description: "Change the look of a page, or of one part of it, with one attribute.",
    category: "Styling and customization",
    sourcePath: "docs/DESIGN_LANGUAGES.md",
  },
  {
    id: "styles",
    route: "/docs/styling/styles/",
    title: "Styles",
    description: "Use Neumorphism, Clay, Jelly and Skeuo, with their colors, motion and fonts.",
    category: "Styling and customization",
    sourcePath: "docs/STYLES.md",
  },
  {
    id: "themes",
    route: "/docs/styling/themes/",
    title: "Themes",
    description: "Make your own theme from a name and one color, or start from a ready-made one.",
    category: "Styling and customization",
    sourcePath: "docs/THEMES.md",
  },
  {
    id: "grouping",
    route: "/docs/styling/grouping/",
    title: "Grouping",
    description: "Lay out a page so people see at a glance what belongs together.",
    category: "Styling and customization",
    sourcePath: "docs/GROUPING.md",
  },
  {
    id: "text",
    route: "/docs/styling/text/",
    title: "Text classes",
    description: "Give titles, body text and footnotes the same look on every screen.",
    category: "Styling and customization",
    sourcePath: "docs/TYPE.md",
  },
  {
    id: "prose",
    route: "/docs/styling/prose/",
    title: "Prose",
    category: "Styling and customization",
    sourcePath: "docs/PROSE.md",
  },
  {
    id: "css",
    route: "/docs/styling/css/",
    title: "Stylesheets and tokens",
    category: "Styling and customization",
    sourcePath: "packages/css/README.md",
  },
  {
    id: "icons",
    route: "/docs/styling/icons/",
    title: "Icons",
    description: "Use icons from any icon set as accessible SVG.",
    category: "Styling and customization",
    sourcePath: "packages/icons/README.md",
  },
  {
    id: "write-a-style",
    route: "/docs/styling/write-a-style/",
    title: "Write a style",
    description: "Give every component a look of your own.",
    category: "Styling and customization",
    sourcePath: "docs/WRITING_A_STYLE.md",
  },
  {
    id: "components",
    route: "/docs/components/",
    title: "Components",
    description: "Find the markup, classes, behaviors, and stylesheets for every Abgin component.",
    category: "Components",
    kind: "catalog",
    sourcePath: "docs/components/README.md",
  },
  {
    id: "background",
    route: "/docs/glass/background/",
    title: "Background",
    category: "Glass and rendering",
    sourcePath: "docs/BACKGROUND.md",
  },
  {
    id: "renderer",
    route: "/docs/glass/renderer/",
    title: "Optical renderer",
    category: "Glass and rendering",
    sourcePath: "packages/glass/README.md",
  },
  {
    id: "standalone",
    route: "/docs/integrations/standalone/",
    title: "Standalone distribution",
    category: "Integrations",
    sourcePath: "packages/abgin/README.md",
  },
  {
    id: "tailwind",
    route: "/docs/integrations/tailwind/",
    title: "Tailwind CSS",
    category: "Integrations",
    sourcePath: "packages/tailwind/README.md",
  },
  {
    id: "configuration",
    route: "/docs/api/configuration/",
    title: "Configuration and lifecycle",
    category: "API reference",
    sourcePath: "packages/core/README.md",
  },
  {
    id: "behaviors",
    route: "/docs/api/behaviors/",
    title: "Interaction behaviors",
    category: "API reference",
    sourcePath: "packages/ui/README.md",
  },
  {
    id: "changelog",
    route: "/changelog/",
    title: "Changelog",
    description: "See what is new in each version of Abgin, and what to change when you upgrade.",
    category: "Updates",
    kind: "changelog",
    sourcePath: "CHANGELOG.md",
  },
];

export function discoverCatalog(markdown, treeEntries, metadata) {
  const guides = new Set(
    treeEntries
      .filter(
        ({ kind, mode, name }) => kind === "blob" && mode !== "120000" && name !== "README.md",
      )
      .filter(({ name }) => name.endsWith(".md"))
      .map(({ name }) => name),
  );
  const packages = new Map(metadata.components.map((record) => [record.name, record]));
  if (packages.size !== metadata.components.length) {
    throw new Error("The installed component metadata contains a duplicate component name.");
  }
  const components = [];
  let group;
  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    const heading = /^###\s+(.+)$/.exec(line);
    if (heading) group = heading[1];
    const row = /^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|\s*([^|]+)\|/.exec(line);
    if (!row) continue;
    const [, title, file, bases] = row;
    const componentId = file.slice(0, -".md".length);
    if (!group || !file.endsWith(".md") || !identifier.test(componentId) || !guides.delete(file)) {
      throw new Error(
        `The Core catalog has an invalid, missing, or repeated component guide ${file}.`,
      );
    }
    const component = packages.get(componentId);
    const baseClasses = [...bases.matchAll(/`([a-z][a-z0-9-]*)`/g)].map(([, base]) => base);
    if (!component || !baseClasses.includes(component.base)) {
      throw new Error(
        `The Core catalog entry ${title} does not match installed component metadata.`,
      );
    }
    const optional = group === optionalGroup;
    if (optional && !categoryGroups.has(component.category)) {
      throw new Error(`The component ${title} has an unknown category ${component.category}.`);
    }
    packages.delete(componentId);
    components.push({
      id: componentId,
      route: `/docs/components/${componentId}/`,
      title,
      kind: "component",
      category: "Components",
      sourcePath: `docs/components/${file}`,
      group: optional ? categoryGroups.get(component.category) : group,
      componentId,
      optional,
    });
  }
  if (!components.length || guides.size || packages.size) {
    throw new Error(
      `The Core catalog does not cover every component. Unlisted guides: ${[...guides].join(", ") || "none"}. Unlisted metadata: ${[...packages.keys()].join(", ") || "none"}.`,
    );
  }
  const groups = [...new Set(components.map((component) => component.group))];
  return components.sort(
    (a, b) =>
      groups.indexOf(a.group) - groups.indexOf(b.group) || a.title.localeCompare(b.title, "en"),
  );
}

function descriptionOf(bytes, path) {
  const lead = /^# [^\n]+\n\s*\n([^\n]+(?:\n(?!\s*\n)[^\n]+)*)/.exec(bytes.toString("utf8"))?.[1];
  if (!lead || /^(?:#|\s*[`~]{3}|\s*\|)/.test(lead)) {
    throw new Error(`Add a navigation description for ${path}; its opening paragraph is missing.`);
  }
  return lead
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replaceAll("`", "")
    .replaceAll("\n", " ")
    .trim();
}

function validatePlan(plan) {
  if (
    plan.filter(({ kind }) => kind === "catalog").length !== 1 ||
    plan.filter(({ kind }) => kind === "changelog").length !== 1
  ) {
    throw new Error("The documentation plan needs a single component catalog and changelog.");
  }
  for (const { id, kind, sourcePath } of plan) {
    if (
      !isSourcePath(sourcePath) ||
      !sourcePath.endsWith(".md") ||
      (kind === "catalog" && (id !== "components" || sourcePath !== "docs/components/README.md")) ||
      (kind === "changelog" && (id !== "changelog" || sourcePath !== "CHANGELOG.md")) ||
      (!kind && sourcePath.startsWith("docs/components/")) ||
      (kind && kind !== "catalog" && kind !== "changelog")
    ) {
      throw new Error(`Invalid approved document source ${sourcePath}.`);
    }
  }
}

export function generateRegistry(
  lock,
  proof,
  loadSource,
  { plan = articlePlan, metadata = require("@abgin/css/components.json") } = {},
) {
  validatePlan(plan);
  const records = plan.flatMap((record) => {
    if (record.kind !== "catalog") return [record];
    const catalog = loadSource(record.sourcePath, record.id).toString("utf8");
    const components = discoverCatalog(catalog, proof.list("docs/components"), metadata);
    return [record, ...components];
  });
  const ids = new Set();
  const routes = new Set(["/docs/api/"]);
  const sources = new Set();
  const documents = records.map((record, order) => {
    const { id, route, title, sourcePath, category, group, componentId, optional } = record;
    const kind = record.kind ?? "guide";
    if (!identifier.test(id) || !publicRoute.test(route) || !title.trim() || !category.trim()) {
      throw new Error(`Invalid documentation record for ${sourcePath}.`);
    }
    if ((kind === "changelog") !== (route === "/changelog/")) {
      throw new Error(`The changelog route is reserved for its Core source.`);
    }
    if (ids.has(id) || routes.has(route) || sources.has(sourcePath)) {
      throw new Error(
        `Duplicate documentation identifier, route, or source for ${id} at ${route}.`,
      );
    }
    ids.add(id);
    routes.add(route);
    sources.add(sourcePath);
    const body = loadSource(sourcePath, id);
    const description = record.description ?? descriptionOf(body, sourcePath);
    if (!description.trim()) throw new Error(`The navigation description for ${id} is empty.`);
    return {
      id,
      file: `${id}.md`,
      route,
      title,
      description,
      kind,
      category,
      ...(group && { group }),
      order,
      sourcePath,
      sourceRevision: lock.documentationRevision,
      frameworkVersion: lock.frameworkVersion,
      releaseStatus: lock.releaseStatus,
      ...(componentId && { componentId, optional }),
    };
  });
  return {
    revision: lock.documentationRevision,
    sourceTree: readSourceIdentities(lock).documentation.tree,
    frameworkVersion: lock.frameworkVersion,
    releaseStatus: lock.releaseStatus,
    documents,
  };
}
