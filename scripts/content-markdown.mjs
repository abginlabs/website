import { join, resolve } from "node:path";
import { resolveCoreLink } from "./content-links.mjs";
import { isSourcePath } from "./content-source.mjs";
import { readDocumentationVersions } from "./documentation-versions.mjs";

export const articleIntroMarker = "abgin-article-intro";

function sourcePath(file) {
  return file?.data?.astro?.frontmatter?.sourcePath;
}

// An old release can mention a file that is gone since. Its name stays in the text, without a link.
export function unlinkRemovedFiles(node, find) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    unlinkRemovedFiles(child, find);
    const relative = child.type === "link" && !/^(?:[a-z][a-z\d+.-]*:|[/#?])/i.test(child.url);
    const [path] = relative ? child.url.split(/[?#]/, 1) : [];
    return path && isSourcePath(path.replace(/\/$/, "")) && !find(path.replace(/\/$/, ""))
      ? child.children
      : [child];
  });
}

export function validateMarkdown(tree, path, context) {
  function visit(node) {
    if (node.type === "html" || node.type === "image" || node.type === "imageReference") {
      const line = node.position?.start.line;
      const location = line ? `${path}:${line}` : path;
      throw new Error(
        `Use Markdown text or fenced examples in ${location}. Raw HTML and imported images are outside the approved inputs.`,
      );
    }
    if (node.type === "link" || node.type === "definition") {
      node.url = resolveCoreLink(node.url, path, context);
    }
    node.children?.forEach(visit);
  }
  visit(tree);
}

export function coreLinks() {
  const { contexts } = readDocumentationVersions(process.cwd());
  const members = new Map(
    contexts.flatMap((context) =>
      context.registry.documents.map(({ file, sourcePath }) => [
        join(context.snapshotRoot, file),
        { context, sourcePath },
      ]),
    ),
  );
  return (tree, file) => {
    const member = file?.path && members.get(resolve(file.path));
    if (member) {
      if (member.sourcePath === "CHANGELOG.md") unlinkRemovedFiles(tree, member.context.find);
      validateMarkdown(tree, member.sourcePath, member.context);
    } else if (sourcePath(file))
      throw new Error(`No verified documentation context for ${file.path}.`);
  };
}

const readText = (node) =>
  node.type === "text" ? node.value : (node.children ?? []).map(readText).join("");

// These package sections describe Core contributor workflows. Their original bytes stay in the snapshot.
const maintainerSections = new Map([
  ["packages/css/README.md", "Token workflow"],
  ["packages/glass/README.md", "Backends (internal contract)"],
]);

function omitMaintainerSection(tree, path) {
  const title = maintainerSections.get(path);
  if (!title) return;
  let inSection = false;
  tree.children = tree.children.filter((node) => {
    if (node.type === "element" && /^h[12]$/.test(node.tagName)) {
      inSection = node.tagName === "h2" && readText(node).trim() === title;
    }
    return !inSection;
  });
}

const languages = {
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  css: "CSS",
  html: "HTML",
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
};

function addClass(node, name) {
  node.properties.className = [...(node.properties.className ?? []), name];
}

function element(tagName, properties, children) {
  return { type: "element", tagName, properties, children };
}

function scopeColumnHeaders(node) {
  if (node.type === "element" && node.tagName === "th") node.properties.scope ??= "col";
  node.children?.forEach(scopeColumnHeaders);
}

export function abginMarkdown() {
  return (tree, file) => {
    const path = sourcePath(file);
    let heading = "Documentation";
    let codeNumber = 0;
    let tableNumber = 0;

    function transform(node) {
      if (node.type === "element" && /^h[1-6]$/.test(node.tagName)) {
        heading = readText(node).trim();
        codeNumber = 0;
        tableNumber = 0;
      }
      if (node.type === "element" && node.tagName === "pre") {
        addClass(node, "code-scroll");
        node.properties.dir = "ltr";
        node.properties.dataPagefindWeight = "0.5";
        if (
          readText(node)
            .split("\n")
            .some((line) => line.length > 30)
        ) {
          node.properties.role = "region";
          node.properties.ariaLabel = `${heading} code example ${++codeNumber}`;
          node.properties.tabIndex = 0;
        }
        const language = languages[node.properties.dataLanguage];
        if (!language) return element("div", { className: ["code-block"] }, [node]);

        const label = element("span", { className: ["code-label"], dir: "ltr" }, [
          { type: "text", value: language },
        ]);
        return element("figure", { className: ["code-block"] }, [
          element("figcaption", { className: ["code-caption"], dataPagefindIgnore: "all" }, [
            label,
          ]),
          node,
        ]);
      }
      if (node.type === "element" && node.tagName === "table") {
        addClass(node, "table");
        if (path?.startsWith("docs/components/") && heading === "Classes") {
          node.properties.dataPagefindWeight = "3";
        }
        const header = node.children.find((child) => child.tagName === "thead");
        if (header) scopeColumnHeaders(header);
        const caption = node.children.find((child) => child.tagName === "caption");
        const name = caption ? readText(caption) : `${heading} table ${++tableNumber}`;
        return element(
          "div",
          { className: ["table-scroll"], role: "region", tabIndex: 0, ariaLabel: name },
          [node],
        );
      }
      if (node.children) node.children = node.children.map(transform);
      return node;
    }

    omitMaintainerSection(tree, path);
    const content = transform(tree);
    if (path === "docs/components/button.md" || path === "docs/INSTALLATION.md") {
      // The layout inserts its own content here while preserving the rendered Markdown on both sides.
      const firstSection = content.children.findIndex(
        (node) =>
          node.type === "element" &&
          (node.tagName === "h2" || node.properties.className?.includes("code-block")),
      );
      if (firstSection > 0) {
        content.children.splice(firstSection, 0, { type: "comment", value: articleIntroMarker });
      }
    }
    return content;
  };
}
