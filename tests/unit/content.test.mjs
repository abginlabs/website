import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import packedComponents from "@abgin/css/components.json" with { type: "json" };
import { expect, test } from "vitest";
import {
  gitBlobId,
  readContentLinkContext,
  readContentLock,
  verifySnapshot,
} from "../../scripts/content.mjs";
import { abginMarkdown } from "../../scripts/content-markdown.mjs";
import { articlePlan } from "../../scripts/content-registry.mjs";
import { candidateStatus, readSourceIdentities } from "../../scripts/content-source.mjs";
import { buttonExample, buttonReference } from "../../src/lib/metadata";

function withSnapshot(check) {
  const root = mkdtempSync(join(tmpdir(), "abgin-content-test-"));
  try {
    cpSync("framework.lock.json", join(root, "framework.lock.json"));
    cpSync("content-snapshot", join(root, "content-snapshot"), { recursive: true });
    check(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("the portable snapshot authenticates every component guide and imported blob", () => {
  const { revision, sourceTree, componentTree, markdownDocuments, componentGuides, files } =
    verifySnapshot();
  const lock = readContentLock();
  const { documentation } = readSourceIdentities(lock);
  expect(revision).toBe(documentation.revision);
  expect(sourceTree).toBe(documentation.tree);
  expect(componentTree).toBe(lock.documentationSourceObjects["docs/components/"].gitObject);
  expect(componentGuides).toBe(packedComponents.components.length);
  expect(markdownDocuments).toBe(articlePlan.length + componentGuides);
  const { documents, find, examples } = readContentLinkContext();
  expect(files).toHaveLength(markdownDocuments + 1 + (examples?.files.length ?? 0));
  expect(new Set(files.map(({ gitObject }) => gitObject)).size).toBe(files.length);
  const componentRoutes = documents.filter(({ kind }) => kind === "component");
  expect(new Set(componentRoutes.map(({ route }) => route)).size).toBe(componentGuides);
  expect(
    componentRoutes
      .filter(({ optional }) => optional)
      .map(({ id }) => id)
      .sort(),
  ).toEqual(
    packedComponents.components
      .filter(({ optional }) => optional)
      .map(({ name }) => name)
      .sort(),
  );
  expect(documents.map(({ route }) => route)).toEqual(
    expect.arrayContaining([
      "/docs/installation/",
      "/docs/components/",
      "/docs/components/button/",
      "/changelog/",
    ]),
  );
  expect(find("examples/react")?.kind).toBe("tree");
  expect(find("docs/components/button.md")?.gitObject).toBe(
    lock.documentationSourceObjects["docs/components/button.md"].gitObject,
  );
  expect(find("../abgin/docs/components/button.md")).toBeUndefined();
});

test("the verification rejects Markdown changes and a floating revision", () => {
  withSnapshot((root) => {
    const source = join(root, "content-snapshot", "button.md");
    const original = readFileSync(source, "utf8");
    writeFileSync(source, original + "\nExtra copy.\n");
    expect(() => verifySnapshot(root)).toThrow(/Source bytes do not match.*button\.md/);
    writeFileSync(source, original);

    const lock = readContentLock(root);
    lock.documentationRevision = "main";
    writeFileSync(join(root, "framework.lock.json"), JSON.stringify(lock));
    expect(() => verifySnapshot(root)).toThrow(/immutable Git object ID|revision must match/);

    lock.documentationRevision = "a".repeat(40);
    writeFileSync(join(root, "framework.lock.json"), JSON.stringify(lock));
    expect(() => verifySnapshot(root)).toThrow(/missing commit|revision must match/);
  });
});

test("the allowlist rejects unexpected snapshot documents", () => {
  withSnapshot((root) => {
    writeFileSync(join(root, "content-snapshot", "roadmap.md"), "# Roadmap\n");
    expect(() => verifySnapshot(root)).toThrow(/Unexpected entry.*roadmap\.md/);
  });
});

test("the verification rejects a modified tree proof and a missing catalog member", () => {
  withSnapshot((root) => {
    const proofPath = join(root, "content-snapshot", "source-proof.json");
    const proofBytes = readFileSync(proofPath);
    const proof = JSON.parse(proofBytes);
    const tree = readContentLock(root).documentationSourceObjects["docs/components/"].gitObject;
    proof.trees[tree] = Buffer.from("forged tree").toString("base64");
    writeFileSync(proofPath, JSON.stringify(proof));
    expect(() => verifySnapshot(root)).toThrow(/Portable tree bytes do not match/);
    writeFileSync(proofPath, proofBytes);
    rmSync(join(root, "content-snapshot", "kbd.md"));
    expect(() => verifySnapshot(root)).toThrow(/Missing generated file.*kbd\.md/);
  });
});

test("document frontmatter and route records are canonical generated data", () => {
  withSnapshot((root) => {
    const file = join(root, "content-snapshot", "button.md");
    const bytes = readFileSync(file, "utf8");
    writeFileSync(file, bytes.replace('category: "Components"', 'category: "Getting started"'));
    expect(() => verifySnapshot(root)).toThrow(/Generated frontmatter differs.*button\.md/);
    writeFileSync(file, bytes);
    const registry = join(root, "content-snapshot", "registry.json");
    const original = readFileSync(registry, "utf8");
    writeFileSync(registry, original.replace("/docs/components/button/", "/docs/new-button/"));
    expect(() => verifySnapshot(root)).toThrow(/generated documentation registry differs/);
  });
});

test("the changelog body retains its original source headings, links, and bytes", () => {
  const snapshot = readFileSync("content-snapshot/changelog.md", "utf8");
  const body = snapshot.slice(snapshot.indexOf("\n---\n") + "\n---\n".length);
  const lock = readContentLock();
  expect(gitBlobId(Buffer.from(body))).toBe(
    lock.documentationSourceObjects["CHANGELOG.md"].gitObject,
  );
  expect(body).toMatch(
    /^# Changelog\n\n## (?:\[?Unreleased\]?|\[\d+\.\d+\.\d+\] - \d{4}-\d{2}-\d{2})\n/,
  );
  if (lock.releaseStatus === candidateStatus) {
    expect(body).toContain(`## ${lock.frameworkVersion} candidate\n`);
    expect(body).toContain("[draft release notes](docs/RELEASE_NOTES.md)");
  } else {
    expect(body).toContain(`## [${lock.frameworkVersion}]`);
  }
});

test("the installed metadata supplies the example classes, surface role, and token values", () => {
  expect(buttonReference.baseClass).toBe("btn");
  expect(buttonReference.classes).toContain("btn-primary");
  expect(buttonReference.surfaceRole).toBe("control");
  expect(buttonReference.stylesheets.standard).toBe("@abgin/css/components/button.css");
  expect(buttonReference.tokens).toHaveLength(3);
  expect(buttonReference.tokens.every(({ light, dark }) => light && dark)).toBe(true);
  expect(buttonExample.markup).toBe(
    '<button type="button" class="btn btn-primary">Save changes</button>',
  );
});

test("code and table wrappers preserve their native descendants", () => {
  const codeText = { type: "text", value: "Long source that may scroll at narrow widths" };
  const code = { type: "element", tagName: "pre", properties: {}, children: [codeText] };
  const label = { type: "text", value: "Packages" };
  const heading = { type: "element", tagName: "h2", properties: {}, children: [label] };
  const column = { type: "element", tagName: "th", properties: {}, children: [label] };
  const row = { type: "element", tagName: "tr", properties: {}, children: [column] };
  const header = { type: "element", tagName: "thead", properties: {}, children: [row] };
  const table = { type: "element", tagName: "table", properties: {}, children: [header] };
  const tree = { type: "root", children: [heading, code, table] };

  abginMarkdown()(tree);
  expect(tree.children[0]).toBe(heading);
  expect(tree.children[1].children[0]).toBe(code);
  expect(code.children[0]).toBe(codeText);
  expect(code.properties).toMatchObject({
    dir: "ltr",
    ariaLabel: "Packages code example 1",
    tabIndex: 0,
  });
  expect(tree.children[2].properties).toMatchObject({
    role: "region",
    ariaLabel: "Packages table 1",
    tabIndex: 0,
  });
  expect(tree.children[2].children[0]).toBe(table);
  expect(column.properties.scope).toBe("col");
});
