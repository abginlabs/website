import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, test } from "vitest";
import { prepareSnapshot, verifySnapshot } from "../../scripts/content.mjs";
import { discoverCatalog } from "../../scripts/content-registry.mjs";

const catalogPath = "docs/components/README.md";
const catalog = (group, rows) =>
  `# Components\n\n### ${group}\n\n| Component | Base class |\n| --- | --- |\n${rows.join("\n")}\n`;

const button = "| [Button](button.md) | `btn` |";
const card = "| [Card](card.md) | `card` |";
const sharedPlan = [
  {
    id: "components",
    route: "/docs/components/",
    title: "Components",
    description: "Browse the supported components.",
    kind: "catalog",
    category: "Components",
    sourcePath: catalogPath,
  },
  {
    id: "changelog",
    route: "/changelog/",
    title: "Changelog",
    description: "Read about changes in the candidate.",
    kind: "changelog",
    category: "Updates",
    sourcePath: "CHANGELOG.md",
  },
];

const intro = {
  id: "intro",
  route: "/docs/intro/",
  title: "First steps",
  category: "Getting started",
  sourcePath: "docs/START.md",
};

function withFixture(run) {
  const sandbox = mkdtempSync(join(tmpdir(), "abgin-source-test-"));
  const core = join(sandbox, "fixture-core");
  const website = join(sandbox, "fixture-website");
  try {
    mkdirSync(core);
    mkdirSync(website);
    const git = (...args) =>
      execFileSync("git", [
        "-C",
        core,
        "-c",
        "user.name=Abgin fixture",
        "-c",
        "user.email=fixture@example.invalid",
        "-c",
        "commit.gpgsign=false",
        "-c",
        "core.autocrlf=false",
        ...args,
      ])
        .toString()
        .trim();
    git("init", "--quiet");
    const write = (file, bytes) => {
      const path = join(core, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
    };
    write(catalogPath, catalog("Actions", [button]));
    write("docs/components/button.md", "# Button\n\nUse a button for an action.\n\n## States\n");
    write("docs/public-api.json", "{}\n");
    write("CHANGELOG.md", "# Changelog\n\nCandidate changes.\n");
    write(intro.sourcePath, "# Start\n\nSet up the [Button](components/button.md#states).\n");
    run({ core, website, git, write });
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
}

function pin({ git, website }, plan) {
  git("add", "--all");
  const sourceTree = git("write-tree");
  // This unreferenced fixture object never advances a branch.
  const revision = git("commit-tree", sourceTree, "-m", "Pinned documentation fixture");
  const paths = [
    "docs/components/",
    "docs/public-api.json",
    ...plan.map(({ sourcePath }) => sourcePath),
  ];
  const documentationSourceObjects = Object.fromEntries(
    paths.map((path) => {
      const [, kind, gitObject] = git("ls-tree", sourceTree, "--", path.replace(/\/$/, "")).split(
        /\s+/,
      );
      return [path, { kind, gitObject }];
    }),
  );
  const lock = {
    documentationRevision: revision,
    commitSha: revision,
    sourceTree,
    sourceRepository: "https://example.invalid/abgin-fixture.git",
    frameworkVersion: "0.1.0",
    releaseStatus: "private development candidate",
    documentationSourceObjects,
  };
  writeFileSync(join(website, "framework.lock.json"), JSON.stringify(lock));
  return lock;
}

function snapshot(root) {
  const directory = join(root, "content-snapshot");
  return Object.fromEntries(
    readdirSync(directory)
      .sort()
      .map((file) => [file, readFileSync(join(directory, file), "utf8")]),
  );
}

const initial = {
  plan: [intro, ...sharedPlan],
  metadata: { components: [{ name: "button", base: "btn" }] },
};

test("preparation reads immutable objects and updates changed, added, removed, and renamed docs", () => {
  withFixture((fixture) => {
    const { core, website, write } = fixture;
    pin(fixture, initial.plan);
    prepareSnapshot(core, website, initial);
    const before = snapshot(website);

    write(intro.sourcePath, "# Uncommitted title\n\nThis text is outside the pin.\n");
    prepareSnapshot(core, website, initial);
    expect(snapshot(website)).toEqual(before);

    const setup = {
      ...intro,
      id: "setup",
      route: "/docs/setup/",
      sourcePath: "docs/SETUP.md",
      category: "Styling and customization",
    };
    renameSync(join(core, intro.sourcePath), join(core, setup.sourcePath));
    write(
      setup.sourcePath,
      "# Setup\n\nRead [Card](components/card.md#usage).\n\n## New heading\n",
    );
    rmSync(join(core, "docs/components/button.md"));
    write(catalogPath, catalog("Data display and layout", [card]));
    write("docs/components/card.md", "# Card\n\nGroup related content.\n\n## Usage\n");
    const updated = {
      plan: [setup, ...sharedPlan],
      metadata: { components: [{ name: "card", base: "card" }] },
    };
    const lock = pin(fixture, updated.plan);
    prepareSnapshot(core, website, updated);
    const after = snapshot(website);
    expect(after["intro.md"]).toBeUndefined();
    expect(after["button.md"]).toBeUndefined();
    expect(after["setup.md"]).toContain("## New heading");
    expect(after["setup.md"]).toContain("components/card.md#usage");
    expect(after["setup.md"]).toContain('category: "Styling and customization"');
    expect(after["card.md"]).toContain('group: "Data display and layout"');
    expect(verifySnapshot(website, updated).revision).toBe(lock.documentationRevision);

    writeFileSync(join(website, "content-snapshot", "notes.md"), "Keep this unrelated file.\n");
    expect(() => prepareSnapshot(core, website, updated)).toThrow(/unrecognized entry.*notes\.md/);
    expect(snapshot(website)).toEqual({ ...after, "notes.md": "Keep this unrelated file.\n" });
  });
}, 20000);

test("a failed prepare leaves the previous snapshot intact on route, path, and blob errors", () => {
  withFixture((fixture) => {
    const { core, website } = fixture;
    const lock = pin(fixture, initial.plan);
    prepareSnapshot(core, website, initial);
    const before = snapshot(website);
    const prepareWith = (patch) =>
      prepareSnapshot(core, website, { ...initial, plan: [{ ...intro, ...patch }, ...sharedPlan] });
    expect(() => prepareWith({ route: "/docs/components/button/" })).toThrow(
      /Duplicate documentation/,
    );
    expect(() => prepareWith({ route: "/docs/Intro/" })).toThrow(/Invalid documentation record/);
    expect(() => prepareWith({ sourcePath: "docs/../CHANGELOG.md" })).toThrow(
      /Invalid approved document source/,
    );
    lock.documentationSourceObjects[intro.sourcePath].gitObject = "0".repeat(40);
    writeFileSync(join(website, "framework.lock.json"), JSON.stringify(lock));
    expect(() => prepareSnapshot(core, website, initial)).toThrow(
      /membership differs.*docs\/START\.md/,
    );
    expect(snapshot(website)).toEqual(before);
  });
}, 20000);

test("catalog discovery rejects an unlisted guide and mismatched installed component metadata", () => {
  const entries = [
    { name: "button.md", kind: "blob", mode: "100644" },
    { name: "card.md", kind: "blob", mode: "100644" },
  ];
  expect(() => discoverCatalog(catalog("Actions", [button]), entries, initial.metadata)).toThrow(
    /Unlisted guides: card\.md/,
  );
  expect(() =>
    discoverCatalog(
      catalog("Actions", [button.replace("`btn`", "`invented`")]),
      entries.slice(0, 1),
      initial.metadata,
    ),
  ).toThrow(/does not match installed component metadata/);
});
