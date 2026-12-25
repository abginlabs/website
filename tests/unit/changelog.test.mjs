import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import { describe, expect, test, vi } from "vitest";
import { parseChangelog, readChangelog } from "../../scripts/changelog.mjs";
import { candidateStatus } from "../../scripts/content-source.mjs";
import { readContentLinkContext } from "../../scripts/content.mjs";
import { readDocumentationRegistry } from "../../scripts/documentation-versions.mjs";

const registry = readDocumentationRegistry(process.cwd());
const actual = {
  ...readContentLinkContext(),
  ...registry.versions.find(({ id }) => id === registry.default),
  docsNamespace: "/docs/",
};
const candidate = {
  ...actual,
  lock: { ...actual.lock, frameworkVersion: "0.1.0", releaseStatus: candidateStatus },
  status: "development candidate",
  label: "0.1.0",
  release: undefined,
};
const archived = {
  ...actual,
  lock: { ...actual.lock, frameworkVersion: "0.2.0", releaseStatus: "stable" },
  status: "archived",
  label: "0.2.0",
  docsNamespace: "/docs/0.2.0/",
  release: {
    tag: "v0.2.0",
    url: "https://github.com/mrezdev/abgin/releases/tag/v0.2.0",
    date: "2027-01-19",
    prerelease: false,
    sourceRevision: "5".repeat(40),
  },
  documents: actual.documents.map((record) => ({
    ...record,
    route: record.route.replace("/docs/", "/docs/0.2.0/"),
  })),
};

function parse(fixture, contexts = [actual]) {
  return parseChangelog(`# Changelog\n\n${fixture}`, { sourceContext: actual, contexts });
}

test("renders the authoritative Changelog with its normal lists, text, pinned links and existing anchors", async () => {
  const content = readFileSync("content-snapshot/changelog.md");
  const bytes = content.subarray(content.indexOf("\n---\n", 4) + "\n---\n".length);
  const current = { ...actual, articleSources: new Map([["CHANGELOG.md", bytes]]) };
  const changelog = await readChangelog({ default: current, contexts: [current] });
  expect(changelog.source).toMatchObject({
    path: "CHANGELOG.md",
    revision: actual.lock.documentationRevision,
    gitObject: actual.find("CHANGELOG.md").gitObject,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  });
  // Every release adds a heading, so the headings of the framework say what has to be here. What comes next may stand
  // above them.
  const written = Array.from(bytes.toString("utf8").matchAll(/^## (.+)$/gm), ([, text]) => ({
    text,
    version: /^\[(.+)\] - /.exec(text)?.[1],
    date: / - (\d{4}-\d\d-\d\d)$/.exec(text)?.[1],
    next: /^\[?Unreleased\]?$/.test(text),
  }));
  expect(written.at(-1)).toMatchObject({ text: "0.1.0 candidate" });
  if (current.release)
    expect(written.find(({ next }) => !next)).toMatchObject({ version: current.label });
  expect(changelog.outline).toEqual(
    written.map(({ text, version, next }) => ({
      text,
      slug: next ? "unreleased" : version ? `release-${version}` : "010-candidate",
    })),
  );
  expect(
    changelog.releases.map(({ status, date, releaseUrl }) => ({ status, date, releaseUrl })),
  ).toEqual(
    written.map(({ version, date, next }) => ({
      status: next
        ? "unreleased"
        : !version
          ? "candidate"
          : version === current.label
            ? "released"
            : "unverified",
      // The version can come out on another day than it was written for.
      date: version === current.label ? (current.release?.date ?? date) : date,
      releaseUrl: version === current.label ? current.release?.url : undefined,
    })),
  );
  const markdown = await createMarkdownProcessor({ smartypants: false, syntaxHighlight: false });
  const original = await markdown.render(bytes.toString("utf8"));
  const entries = (html) =>
    Array.from(html.matchAll(/<li>([\s\S]*?)<\/li>/g), ([, entry]) =>
      // An old release can link to a file that is gone since, so compare the words only.
      entry.replace(/<\/?a\b[^>]*>/g, ""),
    );
  expect(entries(changelog.html)).toEqual(entries(original.code));
  expect(changelog.html).toContain(
    "Fixed temporary low-contrast text in tabs, buttons, and text fields during theme and appearance changes.",
  );
  const blob = `/blob/${actual.lock.documentationRevision}/docs/`;
  if (current.release) {
    expect(changelog.html).toContain(`${blob}components/menu.md#expandable-navigation`);
    expect(changelog.html).toContain(`${blob}RELEASING.md`);
    expect(changelog.html).toContain(`href="${current.release.url}"`);
  } else {
    expect(changelog.html).toContain('href="/docs/components/menu/#expandable-navigation"');
    expect(changelog.html).toContain(`${blob}RELEASE_NOTES.md`);
    expect(changelog.html).toContain("draft release notes");
    expect(changelog.html).not.toContain("/releases/tag/");
  }
});

test("rejects Changelog bytes that do not match the authenticated source object", async () => {
  const context = {
    ...actual,
    articleSources: new Map([["CHANGELOG.md", Buffer.from("# Changelog\n\n## Unreleased\n")]]),
  };
  await expect(readChangelog({ default: context, contexts: [context] })).rejects.toThrow(
    /missing the verified Changelog/,
  );
});

test("supports authored introductory text, conventional headings, categories, links and nested lists", async () => {
  const item = await parse(
    `Read this first.

## [Unreleased]

### Added

- New \`configure\` behavior.
  - Nested detail.

## [0.2.0] - 2027-01-19

### Fixed

- Issue fixed.

### Notes for projects

[An installation reference][install] and a [jump](#release-0.2.0-fixed).

\`\`\`js
const version = "0.2.0";
\`\`\`

## 2. Further reading

Some extra guidance.

[Unreleased]: https://github.com/mrezdev/abgin/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/mrezdev/abgin/compare/v0.1.0...v0.2.0
[install]: docs/INSTALLATION.md`,
    [actual, archived],
  );
  expect(item.html).toContain("<p>Read this first.</p>");
  expect(item.html).toContain("<code>configure</code>");
  expect(item.html).toMatch(/<li>New.*?\n<ul>\n<li>Nested detail\.<\/li>/s);
  expect(item.html).toContain('<time datetime="2027-01-19">2027-01-19</time>');
  expect(item.html).toContain('href="/docs/0.2.0/installation/"');
  expect(item.html).toContain('/compare/v0.1.0...v0.2.0"');
  expect(item.html).toContain('/releases/tag/v0.2.0"');
  expect(item.html).toContain("Some extra guidance.");
  expect(item.html).toContain('id="2-further-reading"');
  expect(item.html).toContain("code-scroll");
  expect(item.releases[1]).toMatchObject({
    id: "release-0.2.0",
    status: "released",
    version: "0.2.0",
    date: "2027-01-19",
    categories: [
      { id: "release-0.2.0-fixed", title: "Fixed" },
      { id: "release-0.2.0-notes-for-projects", title: "Notes for projects" },
    ],
  });
});

test("requires verified release identity and keeps guide references pinned for unmatched versions", async () => {
  const item = await parse(`## [0.2.0-rc.1] - 2027-01-19

- [Install](docs/INSTALLATION.md).
- [Installation steps](/docs/installation/?appearance=standard#quick-start-with-the-private-candidate).`);
  expect(item.releases[0]).toMatchObject({
    id: "release-0.2.0-rc.1",
    status: "unverified",
    version: "0.2.0-rc.1",
  });
  expect(item.html).toContain(`/blob/${actual.lock.documentationRevision}/docs/INSTALLATION.md`);
  expect(item.html).toContain(
    `/blob/${actual.lock.documentationRevision}/docs/INSTALLATION.md?appearance=standard#quick-start-with-the-private-candidate`,
  );
  expect(item.html).not.toContain('href="/docs/installation/"');

  const context = {
    ...archived,
    status: "prerelease",
    lock: { ...archived.lock, frameworkVersion: "0.2.0-rc.1", releaseStatus: "prerelease" },
    release: {
      ...archived.release,
      prerelease: true,
      url: "https://github.com/mrezdev/abgin/releases/tag/v0.2.0-rc.1",
    },
  };
  const verified = await parse("## 0.2.0-rc.1 prerelease\n\n- Upcoming changes.", [context]);
  expect(verified.releases[0]).toMatchObject({ status: "prerelease", date: "2027-01-19" });
  expect(verified.html).toContain('datetime="2027-01-19"');
});

test("lets a version come out on another day than the one it was written for", async () => {
  for (const day of ["2027-01-15", "2027-01-20"]) {
    const { releases } = await parse(`## 0.2.0 - ${day}\n\n- A fix.`, [archived]);
    expect(releases[0]).toMatchObject({ version: "0.2.0", date: "2027-01-19" });
  }
});

test("namespaces category anchors by release so repeated category names remain unique", async () => {
  const result = await parse(
    "## Unreleased\n\n### Fixed\n\n- A fix.\n\n## 0.2.0\n\n### Fixed\n\n- An earlier fix.",
  );
  expect(result.headings.map(({ slug }) => slug)).toEqual([
    "unreleased",
    "unreleased-fixed",
    "release-0.2.0",
    "release-0.2.0-fixed",
  ]);
});

describe("rejects malformed or contradictory Changelog content", () => {
  test.each([
    ["## 0.2.0\n\n## [0.2.0]", /Duplicate Changelog version/],
    ["## Unreleased\n\n## [Unreleased]", /Duplicate or empty Changelog anchor/],
    ["## [0.2.0] - 2027-02-29", /Invalid Changelog date/],
    ["## [0.02.0]", /Invalid or ambiguous Changelog release heading/],
    ["## [0.2.0-01]", /Invalid or ambiguous Changelog release heading/],
    ["## Unreleased - 2027-01-19", /Ambiguous Unreleased heading/],
    ["## 0.2.0 candidate", /conflicts with the approved context/],
    ["## 0.2.0 - 2026-12-01", /conflicts with the approved context/],
    ["## 0.1.0", /conflicts with the approved context/],
    ["## Unreleased\n\n### Fixed!\n\n### Fixed", /Duplicate or empty Changelog anchor/],
    ["## Unreleased\n\n[Jump](#absent)", /Missing Changelog anchor/],
    ["## Unreleased\n\n[Bad source](docs/missing.md)", /no file or directory/],
    ["## 0.3.0\n\n[Unknown article](/docs/unknown/)", /needs a pinned historical source/],
    ["## Unreleased\n\n<script>alert(1)</script>", /Raw HTML/],
    ["## Unreleased\n\n[Bad link](javascript:alert)", /Unsupported link protocol/],
  ])("%s", async (fixture, reason) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(parse(fixture, [candidate, archived])).rejects.toThrow(reason);
    } finally {
      log.mockRestore();
    }
  });
});
