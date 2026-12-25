import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { pinnedCoreUrl } from "./content-links.mjs";
import { abginMarkdown, unlinkRemovedFiles, validateMarkdown } from "./content-markdown.mjs";
import { candidateStatus, gitObjectId, isFrameworkVersion } from "./content-source.mjs";

const sourcePath = "CHANGELOG.md";
const sectionParts =
  /^(?:\[([^\]]+)\]|(\S+))(?:\s+(candidate|prerelease|released))?(?:\s+-\s+(\S+))?$/i;
const readText = (node) => node.value ?? (node.children ?? []).map(readText).join("");

function slug(title) {
  return title
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

/**
 * The words about a version are written some days before it comes out, or on the other side of midnight. Then the day
 * of the release counts. Days that are far apart are about something else, or a slip of the pen.
 */
function sameRelease(written, released) {
  return Math.abs(Date.parse(written) - Date.parse(released)) <= 31 * 24 * 60 * 60 * 1000;
}

function verifyDate(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    !/^[1-9][0-9]{3}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(parsed.valueOf()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`Invalid Changelog date ${date}. Use YYYY-MM-DD.`);
  }
  return date;
}

function classifySection(title, contexts) {
  const heading = sectionParts.exec(title);
  const version = heading?.[1] ?? heading?.[2];
  const authoredStatus = heading?.[3]?.toLowerCase();
  const authoredDate = heading?.[4];
  if (version?.toLowerCase() === "unreleased") {
    if (authoredStatus || authoredDate) throw new Error(`Ambiguous Unreleased heading ${title}.`);
    return { id: "unreleased", status: "unreleased" };
  }
  if (!/^\[?v?\d+\.\S/i.test(title) && !/^\[?unreleased\b/i.test(title)) return undefined;
  if (!isFrameworkVersion(version)) {
    throw new Error(`Invalid or ambiguous Changelog release heading ${title}.`);
  }
  const candidate = authoredStatus === "candidate";
  const versionContext = contexts.find((context) => context.lock.frameworkVersion === version);
  // An explicitly authored historical release and its private candidate can share a version.
  // Treat the historical section as unverified unless it has its own public release context.
  const historicalRelease =
    authoredStatus === "released" || (!authoredStatus && heading?.[1] && authoredDate);
  const context =
    historicalRelease && versionContext?.lock.releaseStatus === candidateStatus
      ? undefined
      : versionContext;
  const release = context?.release;
  const date = authoredDate && verifyDate(authoredDate);
  const candidateContext = context?.lock.releaseStatus === candidateStatus;
  if (
    (candidate && (release || (context && !candidateContext))) ||
    (!candidate && candidateContext) ||
    (authoredStatus === "prerelease" && release && !release.prerelease) ||
    (date && release?.date && !sameRelease(date, release.date))
  ) {
    throw new Error(
      `Changelog release status or date conflicts with the approved context for ${version}.`,
    );
  }
  const releaseId = candidate ? `release-${version}-candidate` : `release-${version}`;
  return {
    // Keep the published fragment used by the existing candidate page.
    id: releaseId === "release-0.1.0-candidate" ? "010-candidate" : releaseId,
    version,
    status: candidate
      ? "candidate"
      : release
        ? release.prerelease
          ? "prerelease"
          : "released"
        : "unverified",
    date: release?.date ?? date,
    authoredDate: date,
    documentation: context && { href: context.docsNamespace, label: context.label ?? version },
    releaseUrl: release?.url,
    context,
  };
}

function indexReferences(tree) {
  const references = new Map();
  function collect(node) {
    if (node.type === "definition" && !references.has(node.identifier)) {
      references.set(node.identifier, node);
    }
    node.children?.forEach(collect);
  }
  collect(tree);
  return references;
}

function materializeReferences(tree, references, used) {
  function expand(node) {
    if (node.children) {
      node.children = node.children.filter(({ type }) => type !== "definition").map(expand);
    }
    if (node.type !== "linkReference") return node;
    const definition = references.get(node.identifier);
    if (!definition) throw new Error(`Missing Changelog link definition ${node.label}.`);
    used.add(node.identifier);
    return { ...node, type: "link", url: definition.url, title: definition.title };
  }
  expand(tree);
}

function pinHistoricalRoutes(node, sourcesByRoute) {
  if (node.type === "link" && /^\/(?:docs|examples)(?:\/|[?#]|$)/.test(node.url)) {
    const [route] = node.url.split(/[?#]/, 1);
    const source = sourcesByRoute.get(route) ?? sourcesByRoute.get(route + "/");
    if (!source) throw new Error(`Changelog link ${route} needs a pinned historical source.`);
    node.url = source + node.url.slice(route.length);
  }
  node.children?.forEach((child) => pinHistoricalRoutes(child, sourcesByRoute));
}

function parseStructure(tree, { sourceContext, contexts }) {
  const references = indexReferences(tree);
  const usedReferences = new Set();
  materializeReferences(tree, references, usedReferences);

  const [titleNode] = tree.children;
  const title = titleNode?.type === "heading" && titleNode.depth === 1 && readText(titleNode);
  if (!title) throw new Error("The Changelog must begin with a document title.");

  const ids = new Set();
  const versions = new Set();
  const sections = [];
  const introduction = [];

  function anchor(node, id) {
    if (!id || ids.has(id)) throw new Error(`Duplicate or empty Changelog anchor ${id}.`);
    ids.add(id);
    node.data ??= {};
    node.data.hProperties = { ...node.data.hProperties, id };
  }

  anchor(titleNode, slug(title));
  let section;
  for (const node of tree.children.slice(1)) {
    if (node.type === "heading" && node.depth === 1) {
      throw new Error("The Changelog must have one document title.");
    }
    if (node.type === "heading" && node.depth === 2) {
      const title = readText(node);
      const release = classifySection(title, contexts);
      if (release?.version) {
        const key =
          release.status === "candidate" ? `${release.version} candidate` : release.version;
        if (versions.has(key)) throw new Error(`Duplicate Changelog version ${release.version}.`);
        versions.add(key);
      }
      const id = release?.id ?? slug(title);
      anchor(node, id);
      section = { id, title, release, nodes: [node], categories: [] };
      sections.push(section);
    } else {
      (section?.nodes ?? introduction).push(node);
    }
  }
  if (!sections.some(({ release }) => release))
    throw new Error("The Changelog has no release sections.");

  function visitHeadings(node, section) {
    if (node.type === "heading") {
      const title = readText(node);
      const id = [section?.id, slug(title)].filter(Boolean).join("-");
      anchor(node, id);
      if (node.depth === 3 && section?.release) section.categories.push({ id, title });
    }
    node.children?.forEach((child) => visitHeadings(child, section));
  }

  // An unmatched historical heading must not send readers to the default version's guides.
  const pinnedOnly = { ...sourceContext, documents: [], examplePages: new Map() };
  const sourcesByRoute = new Map([
    ...sourceContext.documents.map(({ route, sourcePath }) => [route, sourcePath]),
    ...Array.from(sourceContext.examplePages ?? [], ([path, route]) => [route, path]),
  ]);
  const validate = (children, context) => validateMarkdown({ children }, sourcePath, context);
  validate([titleNode, ...introduction], sourceContext);
  introduction.forEach((node) => visitHeadings(node));
  for (const section of sections) {
    const release = section.release;
    const context = release?.context ?? (release?.version ? pinnedOnly : sourceContext);
    if (context === pinnedOnly) {
      section.nodes.forEach((node) => {
        pinHistoricalRoutes(node, sourcesByRoute);
        unlinkRemovedFiles(node, sourceContext.find);
      });
    }
    validate(section.nodes, context);
    section.nodes.slice(1).forEach((node) => visitHeadings(node, section));
  }
  for (const [id, node] of references) {
    if (!usedReferences.has(id)) validate([node], sourceContext);
  }

  function verifyFragment(node) {
    if (node.type === "link" && node.url.startsWith("#") && node.url.length > 1) {
      const fragment = decodeURIComponent(node.url.slice(1));
      if (!ids.has(fragment)) throw new Error(`Missing Changelog anchor ${node.url}.`);
    }
    node.children?.forEach(verifyFragment);
  }
  verifyFragment(tree);

  return { title, titleId: slug(title), sections };
}

const element = (tagName, properties, children) => ({
  type: "element",
  tagName,
  properties,
  children,
});
const text = (value) => ({ type: "text", value });
const link = (href, label) => element("a", { href, className: ["link"] }, [text(label)]);

function releaseGroups(tree, sections, titleId) {
  const registry = new Map(sections.map((section) => [section.id, section]));
  const nodes = [];
  let group;
  for (const node of tree.children) {
    const id = node.properties?.id;
    if (node.tagName === "h1" && id === titleId) continue;
    if (node.tagName === "h2" && registry.has(id)) {
      const { release } = registry.get(id);
      group = element(
        "section",
        {
          ariaLabelledBy: id,
          className: ["changelog-section"],
          ...(release && { dataReleaseStatus: release.status }),
        },
        [node],
      );
      nodes.push(group);
      if (release) addReleaseDetails(group, node, release);
    } else {
      (group?.children ?? nodes).push(node);
    }
  }
  tree.children = nodes;
}

function addReleaseDetails(group, heading, release) {
  const details = [];
  if (release.authoredDate) {
    const last = heading.children.at(-1);
    if (last?.type === "text" && last.value.endsWith(release.authoredDate)) {
      last.value = last.value.slice(0, -release.authoredDate.length);
      heading.children.push(
        element("time", { dateTime: release.authoredDate }, [text(release.authoredDate)]),
      );
    }
  } else if (release.date) {
    details.push(element("time", { dateTime: release.date }, [text(release.date)]));
  }
  if (release.documentation) {
    details.push(link(release.documentation.href, `${release.documentation.label} documentation`));
  }
  if (release.releaseUrl) details.push(link(release.releaseUrl, "GitHub release"));
  if (details.length)
    group.children.push(element("div", { className: ["changelog-release-links"] }, details));
}

export async function parseChangelog(markdown, options) {
  let structure;
  const processor = await createMarkdownProcessor({
    smartypants: false,
    syntaxHighlight: "shiki",
    shikiConfig: { theme: "github-dark-high-contrast" },
    remarkPlugins: [
      () => (tree) => {
        structure = parseStructure(tree, options);
      },
    ],
    rehypePlugins: [
      abginMarkdown,
      () => (tree) => releaseGroups(tree, structure.sections, structure.titleId),
    ],
  });
  const { code, metadata } = await processor.render(markdown);
  const releases = structure.sections.flatMap(({ release, title, categories }) => {
    if (!release) return [];
    const { id, version, status, date, documentation, releaseUrl } = release;
    return [{ id, title, version, status, date, documentation, releaseUrl, categories }];
  });
  return {
    title: structure.title,
    titleId: structure.titleId,
    html: code,
    outline: structure.sections.map(({ id, title }) => ({ text: title, slug: id })),
    headings: metadata.headings,
    releases,
  };
}

async function authoredHistory(markdown) {
  let history;
  const processor = await createMarkdownProcessor({
    smartypants: false,
    syntaxHighlight: false,
    remarkPlugins: [
      () => (tree) => {
        const completed = [];
        let section;
        for (const node of tree.children) {
          if (node.type === "heading" && node.depth === 2) {
            const title = readText(node);
            const heading = sectionParts.exec(title);
            const version = heading?.[1] ?? heading?.[2];
            section =
              version?.toLowerCase() === "unreleased" ? undefined : { title, version, nodes: [] };
            if (section) completed.push(section);
          }
          if (section && node.type !== "definition") {
            section.nodes.push(
              markdown.slice(node.position.start.offset, node.position.end.offset),
            );
          }
        }
        history = { completed, references: indexReferences(tree) };
      },
    ],
  });
  await processor.render(markdown);
  return history;
}

export async function verifyChangelogAdvancement(previous, proposed, frameworkVersion) {
  const before = await authoredHistory(previous);
  const after = await authoredHistory(proposed);
  const priorTitles = new Set(before.completed.map(({ title }) => title));
  const carried = after.completed.filter(({ title }) => priorTitles.has(title));
  if (
    carried.length !== before.completed.length ||
    carried.some(
      ({ nodes }, index) =>
        nodes.length !== before.completed[index].nodes.length ||
        nodes.some((text, node) => text !== before.completed[index].nodes[node]),
    ) ||
    after.completed.filter(
      ({ title, version }) => !priorTitles.has(title) && version === frameworkVersion,
    ).length !== 1 ||
    after.completed.some(
      ({ title, version }) =>
        !priorTitles.has(title) &&
        isFrameworkVersion(version) &&
        version.localeCompare(frameworkVersion, "en", { numeric: true }) > 0,
    ) ||
    [...before.references].some(([id, reference]) => {
      const current = after.references.get(id);
      return current?.url !== reference.url || current?.title !== reference.title;
    })
  ) {
    throw new Error("The new release Changelog must preserve the approved shared release history.");
  }
}

export async function readChangelog({
  default: primary,
  changelog: sourceContext = primary,
  contexts,
}) {
  const bytes = sourceContext.articleSources.get(sourcePath);
  const gitObject = sourceContext.find(sourcePath)?.gitObject;
  if (!bytes || gitObjectId("blob", bytes) !== gitObject) {
    throw new Error("The selected documentation context is missing the verified Changelog.");
  }
  const result = await parseChangelog(bytes.toString("utf8"), { sourceContext, contexts });
  return {
    ...result,
    source: {
      path: sourcePath,
      revision: sourceContext.lock.documentationRevision,
      gitObject,
      sha256: createHash("sha256").update(bytes).digest("hex"),
      href: pinnedCoreUrl(sourceContext.lock, sourcePath),
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.length !== 3 || process.argv[2] !== "verify") {
    throw new Error("Use node scripts/changelog.mjs verify.");
  }
  const { readDocumentationVersions } = await import("./documentation-versions.mjs");
  const { source, title, releases, outline } = await readChangelog(readDocumentationVersions());
  console.log(JSON.stringify({ source, title, releases, outline }, null, 2));
}
