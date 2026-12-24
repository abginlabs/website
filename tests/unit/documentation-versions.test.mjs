import {
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { resolveCoreLink } from "../../scripts/content-links.mjs";
import { getDocumentationVersionChoices } from "../../scripts/documentation-routes.mjs";
import {
  documentationVersionReport,
  readDocumentationVersions,
} from "../../scripts/documentation-versions.mjs";
import { verifyReferenceMetadata } from "../../scripts/metadata-validation.mjs";
import { createReferenceMetadata } from "../../scripts/reference-metadata.mjs";
import { copyFixtureBase, createSyntheticVersion } from "../fixtures/documentation-version.mjs";

const roots = [];
const filename = "documentation-versions.json";
const reading = "examples/documentation/reading.html";
const opticalImage = "examples/documentation/assets/optical-background.png";
let fixtureRoot;
let fixture;

vi.setConfig({ testTimeout: 45_000 });

function makeCheckout() {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "abgin-version-test-"));
  roots.push(root);
  copyFixtureBase(root);
  if (!readDocumentationVersions(root).development) {
    createSyntheticVersion(root, { status: "development candidate", frameworkVersion: "0.1.99" });
  }
  return root;
}

function changeRegistry(root, change, check) {
  const file = join(root, filename);
  const original = readFileSync(file);
  const config = JSON.parse(original);
  change(config);
  try {
    writeFileSync(file, JSON.stringify(config));
    check();
  } finally {
    writeFileSync(file, original);
  }
}

function withMissing(file, run) {
  const moved = file + ".test-backup";
  renameSync(file, moved);
  try {
    run();
  } finally {
    renameSync(moved, file);
  }
}

beforeAll(() => {
  fixtureRoot = makeCheckout();
  fixture = createSyntheticVersion(fixtureRoot);
}, 60_000);

afterAll(() => {
  const temp = realpathSync(tmpdir());
  for (const root of roots) {
    const name = relative(temp, root);
    if (dirname(root) !== temp || !/^abgin-version-test-[\da-z]+$/i.test(name)) {
      throw new Error("Unsafe version-test cleanup path");
    }
    rmSync(root, { recursive: true, force: true });
  }
});

test("keeps private documentation separate from public release metadata", () => {
  const available = readDocumentationVersions();
  const { development } = readDocumentationVersions(fixtureRoot);
  expect(available.contexts).toContain(available.default);
  expect(available.default).toMatchObject({
    docsNamespace: "/docs/",
    exampleNamespace: "/examples/",
  });
  expect(development.status).toBe("development candidate");
  expect(development.release).toBeUndefined();
  if (available.default.status === "stable") {
    expect(available.latestStable).toBe(available.default);
    expect(available.default.release?.tag).toBe(`v${available.default.lock.frameworkVersion}`);
  } else {
    expect(available.development).toBe(available.default);
    expect(available.default.release).toBeUndefined();
  }
  expect(documentationVersionReport(available).versions).toHaveLength(available.contexts.length);
});

test("isolates overlapping articles, example bytes, packed metadata, and the installed package path", () => {
  const versions = readDocumentationVersions(fixtureRoot);
  const active = versions.default;
  const archived = versions.contexts.find(({ id }) => id === fixture.id);
  const componentGuides = active.report.componentGuides - 1;
  expect(archived).toMatchObject({
    status: "archived",
    docsNamespace: "/docs/0.0.9/",
    exampleNamespace: "/examples/fixture-archive/",
    report: { componentGuides },
  });
  expect(archived.identities.documentation.revision).not.toBe(
    active.identities.documentation.revision,
  );
  expect(archived.identities.package.revision).not.toBe(active.identities.package.revision);
  expect(archived.findPackage("synthetic-artifacts.json")?.kind).toBe("blob");
  expect(archived.findPackage("docs/components/button.md")).toBeUndefined();
  expect(active.metadataHashes.classes).not.toBe(archived.metadataHashes.classes);
  expect(active.metadata.classes.components).toHaveProperty(fixture.missingComponent);
  expect(archived.metadata.classes.components).not.toHaveProperty(fixture.missingComponent);
  expect(
    createReferenceMetadata(active).getComponentReference(fixture.missingComponent).classes,
  ).toContain("divider");
  expect(() =>
    createReferenceMetadata(archived).getComponentReference(fixture.missingComponent),
  ).toThrow(/No packed Abgin/);
  expect(verifyReferenceMetadata(archived.registry, archived).componentGuides).toBe(
    componentGuides,
  );
  const archiveCss = archived.resolvePackage("@abgin/css/standard.css");
  expect(archiveCss).not.toBe(active.resolvePackage("@abgin/css/standard.css"));
  expect(readFileSync(archiveCss, "utf8")).toContain(fixture.cssMarker);
  expect(readFileSync(active.resolvePackage("@abgin/css/standard.css"), "utf8")).not.toContain(
    fixture.cssMarker,
  );
  expect(archived.sources.get(reading).toString()).toContain(fixture.sourceMarker);
  expect(active.sources.get(reading).toString()).not.toContain(fixture.sourceMarker);
  expect(archived.sources.get(opticalImage).equals(active.sources.get(opticalImage))).toBe(false);
  expect(archived.examplePages.get(reading)).toBe("/examples/fixture-archive/reading.html");
  expect(active.examplePages.get(reading)).toBe("/examples/reading.html");
}, 60_000);

test("maps ordinary links inside the version and labels the fallback for an unavailable article", () => {
  const { contexts, default: active } = readDocumentationVersions(fixtureRoot);
  const archived = contexts.find((context) => context.id === fixture.id);
  const currentButton = active.documents.find(({ id }) => id === "button");
  const archiveButton = archived.documents.find(({ id }) => id === "button");
  expect(currentButton.route).toBe("/docs/components/button/");
  expect(archiveButton.route).toBe("/docs/0.0.9/components/button/");
  expect(resolveCoreLink("card.md", archiveButton.sourcePath, archived)).toBe(
    "/docs/0.0.9/components/card/",
  );
  expect(
    resolveCoreLink(
      "../../examples/documentation/reading.html#button",
      archiveButton.sourcePath,
      archived,
    ),
  ).toBe("/examples/fixture-archive/reading.html#button");
  expect(
    getDocumentationVersionChoices(contexts, active.id, "/docs/components/divider/"),
  ).toContainEqual(
    expect.objectContaining({
      id: fixture.id,
      href: "/docs/0.0.9/components/",
      unavailableArticle: "Divider",
    }),
  );
});

test.each([
  [
    "duplicate identifiers",
    (config) => config.versions.push(config.versions[0]),
    /Duplicate documentation version/,
  ],
  [
    "unknown statuses",
    (config) => {
      config.versions[0].status = "unapproved";
    },
    /Invalid documentation version/,
  ],
  [
    "a stable alias for a candidate",
    (config) => {
      config.latestStable = "candidate";
    },
    /latestStable/,
  ],
  [
    "an unknown default",
    (config) => {
      config.default = "unregistered";
    },
    /default/,
  ],
  [
    "an example namespace collision",
    (config) => {
      config.versions.find(({ id }) => id === fixture.id).id = "assets";
    },
    /Invalid documentation version/,
  ],
  [
    "an unsafe route identifier",
    (config) => {
      config.versions.find(({ id }) => id === fixture.id).id = "../unverified";
    },
    /Invalid documentation version/,
  ],
  [
    "a portable root outside its identifier",
    (config) => {
      config.versions.find(({ id }) => id === fixture.id).root = "../../abgin";
    },
    /Invalid documentation version/,
  ],
  [
    "release metadata on a private candidate",
    (config) => {
      config.versions.find(({ id }) => id === config.development).release = { tag: "v0.1.0" };
    },
    /cannot carry public release metadata/,
  ],
])("rejects %s", (_label, change, error) => {
  changeRegistry(fixtureRoot, change, () =>
    expect(() => readDocumentationVersions(fixtureRoot)).toThrow(error),
  );
});

test("rejects a missing version-specific tarball, snapshot, or a proof supplied by another version", () => {
  withMissing(join(fixture.root, fixture.lock.packageTarballs["@abgin/css"]), () => {
    expect(() => readDocumentationVersions(fixtureRoot)).toThrow(/Missing package artifact/);
  });
  const archiveSnapshot = join(fixture.root, "content-snapshot");
  withMissing(archiveSnapshot, () => {
    expect(() => readDocumentationVersions(fixtureRoot)).toThrow(/Missing documentation snapshot/);
  });
  const proof = join(archiveSnapshot, "source-proof.json");
  const original = readFileSync(proof);
  try {
    writeFileSync(proof, readFileSync(join(fixtureRoot, "content-snapshot/source-proof.json")));
    expect(() => readDocumentationVersions(fixtureRoot)).toThrow(/missing commit/);
  } finally {
    writeFileSync(proof, original);
  }
}, 60_000);

test("rejects current installed CSS substituted into the archived installation", () => {
  const { contexts, default: active } = readDocumentationVersions(fixtureRoot);
  const archived = contexts.find(({ id }) => id === fixture.id);
  const archivedCss = archived.resolvePackage("@abgin/css/standard.css");
  const original = readFileSync(archivedCss);
  try {
    writeFileSync(archivedCss, readFileSync(active.resolvePackage("@abgin/css/standard.css")));
    expect(() => readDocumentationVersions(fixtureRoot)).toThrow(/installed file differs/);
  } finally {
    writeFileSync(archivedCss, original);
  }
}, 60_000);

test("selects a reviewed stable default and retains an explicit next context in a synthetic registry", () => {
  const root = makeCheckout();
  const stable = createSyntheticVersion(root, { status: "stable", frameworkVersion: "0.2.0" });
  changeRegistry(
    root,
    (registry) => {
      registry.default = stable.id;
    },
    () => {
      const contexts = readDocumentationVersions(root);
      expect(contexts.default).toBe(contexts.latestStable);
      expect(contexts.default).toMatchObject({
        docsNamespace: "/docs/",
        release: { tag: "v0.2.0", prerelease: false },
      });
      expect(contexts.development).toMatchObject({
        docsNamespace: "/docs/next/",
        exampleNamespace: "/examples/candidate/",
      });
    },
  );
}, 60_000);
