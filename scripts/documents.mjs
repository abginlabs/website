// The pages of the documentation. The framework is where they are written (docs/pages in its repository), and each one
// names the version it is written for. A page serves every later version until it changes, so this website keeps one
// copy of every writing, and takes only what is new from a release:
//
//   documents/pages/<id>/<since>.json      a page as data, by the version it is written for
//   documents/pages/<id>/<since>.demo.js   what its samples do by script
//   documents/pictures/                    the pictures of the samples
//   documents/releases/<version>.json      the pages a release has, and their places in the sidebar
//   documents/changelog/<version>.json     what a release brings, for the changelog
//
//   node scripts/documents.mjs take <framework folder> [version]

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const websiteRoot = fileURLToPath(new URL("../", import.meta.url));
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const builder = "tools/docs-pages.ts";

/** What a page of the framework says before a release gives it a number. */
const next = "next";

/** Stands in a page where the number of the version goes that people read. */
const versionPlace = "\ue002";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const writeJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");

export function newerStable(version, base) {
  assert(stable.test(version) && stable.test(base), "Compare only exact stable versions");
  const parts = version.split(".").map(BigInt);
  const current = base.split(".").map(BigInt);
  const difference = parts.findIndex((value, index) => value !== current[index]);
  return difference !== -1 && parts[difference] > current[difference];
}

/** The versions that have a file in a folder. */
const versionsIn = (folder) =>
  existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => name.endsWith(".json"))
        .map((name) => name.slice(0, -".json".length))
    : [];

/** The releases with pages, the newest one first. */
const releasesIn = (folder) =>
  versionsIn(join(folder, "releases")).sort((a, b) => (newerStable(a, b) ? -1 : 1));

/**
 * What each version brings, the newest one first, up to the one people read. Without a version it is everything that
 * is written, and the one still to come says `next`.
 */
export function openChangelog(folder, version) {
  const files = join(folder, "changelog");
  const all = versionsIn(files);
  const numbers = all
    .filter((one) => one !== next && !(version && newerStable(one, version)))
    .sort((a, b) => (newerStable(a, b) ? -1 : 1));
  return [...(!version && all.includes(next) ? [next] : []), ...numbers].map((one) => ({
    version: one,
    ...readJson(join(files, one + ".json")),
  }));
}

/** Takes the changelog as the framework has it now, so a corrected line comes too. */
function takeChangelog(from, folder, version, unreleased) {
  const files = join(from, "changelog");
  for (const one of versionsIn(files)) {
    if (!unreleased && (one === next || newerStable(one, version))) continue;
    mkdirSync(join(folder, "changelog"), { recursive: true });
    writeJson(join(folder, "changelog", one + ".json"), readJson(join(files, one + ".json")));
  }
}

const readRelease = (folder, version) => readJson(join(folder, "releases", version + ".json"));
const writing = (folder, id, since) => join(folder, "pages", id, since);

/**
 * The pages of one version: each in its newest writing that isn't newer than the version. A version from before the
 * first pages has none.
 */
export function openDocuments(folder, version) {
  const release = stable.test(version)
    ? releasesIn(folder).find((one) => !newerStable(one, version))
    : undefined;
  if (!release) return undefined;
  const { pages, map } = readRelease(folder, release);
  const file = (id) => writing(folder, id, pages[id].since);
  return {
    map,
    ids: Object.keys(pages),
    /** One page, or nothing when this version doesn't have it. */
    read: (id) =>
      Object.hasOwn(pages, id)
        ? JSON.parse(readFileSync(file(id) + ".json", "utf8").replaceAll(versionPlace, version))
        : undefined,
    /** The scripts of the samples, by the name of their page. */
    demos: Object.keys(pages).flatMap((id) => {
      const demo = file(id) + ".demo.js";
      return existsSync(demo) ? [[id, demo]] : [];
    }),
  };
}

/** The category that the search shows, by the group of the sidebar. */
const categories = new Map([
  ["Get started", "Getting started"],
  ["Foundations", "Styling and customization"],
]);

/** Pages about something that has no document of its own in the framework, such as the colors. */
export function pagesWithoutDocument({ ids, map, read }, documents) {
  const known = new Set(documents.map(({ id }) => id));
  const places = new Map(
    map.sections.flatMap(({ title, part, places }) =>
      places.map((place) => [
        typeof place === "string" ? place : place[0],
        part === "components" ? "Components" : (categories.get(title) ?? title),
      ]),
    ),
  );
  return ids
    .filter((id) => !known.has(id) && places.has(id))
    .map((id) => {
      const { title, lead, route = `/docs/components/${id}/`, source } = read(id);
      return { id, route, title, description: lead, category: places.get(id), sourcePath: source };
    });
}

/**
 * Takes the pages of a release: what is newer than the pages that are here already, and nothing twice. `from` is what
 * the framework's own tool made of its pages.
 */
export function takeDocuments(from, folder, version, { unreleased = false } = {}) {
  const { format, pages } = readJson(join(from, "index.json"));
  assert.equal(
    format,
    1,
    "The framework writes its pages in a new way, which this website can't read yet.",
  );
  const releases = releasesIn(folder).filter((one) => one !== version);
  const known = new Map(
    releases.flatMap((release) =>
      Object.entries(readRelease(folder, release).pages).map(([id, { since, hash }]) => [
        `${id} ${since}`,
        hash,
      ]),
    ),
  );
  const before = releases.find((release) => newerStable(version, release));
  const old = before ? readRelease(folder, before).pages : {};
  const taken = [];
  const entries = Object.entries(pages).flatMap(([id, { since, hash }]) => {
    if (!unreleased && (since === next || newerStable(since, version))) {
      assert(
        !old[id],
        `The page of ${id} is newer than ${version}. Take the pages from its release.`,
      );
      return [];
    }
    const hashBefore = known.get(`${id} ${since}`);
    assert(
      !hashBefore || hashBefore === hash,
      `The page of ${id} changed, but still says it is from ${since}.`,
    );
    if (!hashBefore) {
      const target = writing(folder, id, since);
      mkdirSync(join(folder, "pages", id), { recursive: true });
      copyFileSync(join(from, id + ".json"), target + ".json");
      const demo = join(from, id + ".demo.js");
      if (existsSync(demo)) copyFileSync(demo, target + ".demo.js");
      taken.push(id);
    }
    return [[id, { since, hash }]];
  });
  mkdirSync(join(folder, "pictures"), { recursive: true });
  for (const name of readdirSync(join(from, "pictures")))
    copyFileSync(join(from, "pictures", name), join(folder, "pictures", name));
  takeChangelog(from, folder, version, unreleased);
  mkdirSync(join(folder, "releases"), { recursive: true });
  writeJson(join(folder, "releases", version + ".json"), {
    pages: Object.fromEntries(entries),
    map: readJson(join(from, "map.json")),
  });
  return { taken, gone: Object.keys(old).filter((id) => !entries.some(([one]) => one === id)) };
}

/** Takes them from a folder with the framework in it. A release from before it had pages changes nothing. */
export function takeFromFramework(framework, folder, version, options) {
  if (!existsSync(join(framework, builder))) return { taken: [], gone: [] };
  const from = mkdtempSync(join(tmpdir(), "abgin-documents-"));
  try {
    execFileSync(process.execPath, ["--no-warnings", builder, "build", from], {
      cwd: framework,
      stdio: ["ignore", "ignore", "inherit"],
    });
    return takeDocuments(from, folder, version, options);
  } finally {
    rmSync(from, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, framework, version, ...extra] = process.argv.slice(2);
  assert(
    action === "take" && framework && !extra.length,
    "Use documents.mjs take <framework folder> [version].",
  );
  const { frameworkVersion } = readJson(join(websiteRoot, "framework.lock.json"));
  const { taken, gone } = takeFromFramework(
    resolve(framework),
    join(websiteRoot, "documents"),
    version ?? frameworkVersion,
  );
  console.log(`New or changed: ${taken.join(", ") || "none"}.`);
  if (gone.length) console.log(`Not in this version any more: ${gone.join(", ")}.`);
}
