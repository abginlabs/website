import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { articlePlan } from "../../scripts/content-registry.mjs";
import { candidateStatus, gitObjectId } from "../../scripts/content-source.mjs";
import { generateSnapshot } from "../../scripts/content.mjs";
import { readDocumentationVersions } from "../../scripts/documentation-versions.mjs";
import {
  readFrameworkLock,
  verifyCandidate,
  verifyPackageInstall,
} from "../../scripts/framework.mjs";
import {
  coreGitUrl,
  coreRepositoryId,
  historicalCoreGitUrl,
} from "../../scripts/repository-identity.mjs";

const websiteRoot = fileURLToPath(new URL("../../", import.meta.url));
const json = (value) => Buffer.from(JSON.stringify(value, null, 2) + "\n");
// A private candidate holds the first six packages. All others came with the public releases.
const candidatePackages = new Set(
  ["abgin", "core", "css", "glass", "tailwind", "ui"].map((name) => "@abgin/" + name),
);
const digest = (algorithm, bytes) => createHash(algorithm).update(bytes).digest("hex");
const registryFile = "documentation-versions.json";
const fixtureId = "fixture-archive";
const missingComponent = "divider";
const cssMarker = "--fixture-version: archived";
const sourceMarker = "Synthetic archive example";
const sourcePrefix = "examples/documentation/";
const searchMarkers = {
  title: "Archived fixture Button",
  heading: "Archive exclusive configuration",
  className: "btn-fixture-archive",
  event: "abgin:fixture-archive",
};

function save(base, path, bytes) {
  const file = join(base, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
}

function assertIsolated(root) {
  const relativePath = relative(root, websiteRoot);
  if (!relativePath || existsSync(join(root, ".git"))) {
    throw new Error(
      "Synthetic documentation fixtures need a disposable checkout without Git metadata.",
    );
  }
}

function installMembers(root, name, members) {
  for (const [file, bytes] of members) save(root, `node_modules/${name}/${file}`, bytes);
}

export function copyFixtureBase(destination, source = websiteRoot) {
  const root = resolve(destination);
  assertIsolated(root);
  mkdirSync(root, { recursive: true });
  const registry = JSON.parse(readFileSync(join(source, registryFile), "utf8"));
  const primary = registry.versions.find(({ root }) => root === ".");
  if (!primary || !["development candidate", "stable"].includes(primary.status)) {
    throw new Error("The fixture needs the independently installed root documentation context.");
  }
  const lock = readFrameworkLock(join(source, "framework.lock.json"), [candidateStatus, "stable"]);
  cpSync(join(source, "framework.lock.json"), join(root, "framework.lock.json"));
  cpSync(join(source, "content-snapshot"), join(root, "content-snapshot"), { recursive: true });
  if (lock.registryPublication) {
    cpSync(join(source, "registry-publication.json"), join(root, "registry-publication.json"));
  }
  save(
    root,
    registryFile,
    json({
      schemaVersion: registry.schemaVersion,
      default: primary.id,
      ...(primary.status === "stable" ? { latestStable: primary.id } : { development: primary.id }),
      versions: [primary],
    }),
  );
  for (const [name, file] of Object.entries(lock.packageTarballs)) {
    const bytes = readFileSync(join(source, file));
    installMembers(root, name, verifyCandidate(lock, name, bytes).members);
    save(root, file, bytes);
  }
  return root;
}

function tarball(members) {
  const octal = (number, width) => number.toString(8).padStart(width - 1, "0") + "\0";
  const chunks = [];
  for (const [path, bytes] of members) {
    const header = Buffer.alloc(512);
    const name = "package/" + path;
    if (Buffer.byteLength(name) > 100) throw Error(`Synthetic tarball path is too long: ${path}.`);
    header.write(name);
    header.write(octal(0o644, 8), 100);
    header.write(octal(0, 8), 108);
    header.write(octal(0, 8), 116);
    header.write(octal(bytes.length, 12), 124);
    header.write(octal(0, 12), 136);
    header.fill(32, 148, 156);
    header.write("0", 156);
    header.write("ustar\0", 257);
    header.write("00", 263);
    header.write(
      header
        .reduce((sum, byte) => sum + byte, 0)
        .toString(8)
        .padStart(6, "0") + "\0 ",
      148,
    );
    chunks.push(header, bytes, Buffer.alloc((512 - (bytes.length % 512)) % 512));
  }
  return gzipSync(Buffer.concat([...chunks, Buffer.alloc(1024)]));
}

function syntheticPackages(base, destination, lock, search) {
  lock.packageTarballs = {};
  lock.packageHashes = {};
  lock.packages = {};
  for (const [sourceName, path] of Object.entries(base.lock.packageTarballs)) {
    if (!lock.registryPublication && !candidatePackages.has(sourceName)) continue;
    const name = !lock.registryPublication && sourceName === "@abgin/abgin" ? "abgin" : sourceName;
    const initial = readFileSync(join(base.root, path));
    const { members, manifest } = verifyCandidate(base.lock, sourceName, initial);
    manifest.name = name;
    manifest.version = lock.frameworkVersion;
    manifest.private = lock.releaseStatus === candidateStatus;
    members.set("package.json", json(manifest));
    if (name === "@abgin/css") {
      const { components, classes } = structuredClone(base.metadata);
      components.components = components.components.filter(({ name }) => name !== missingComponent);
      delete classes.components[missingComponent];
      if (search) {
        classes.components.button.classes.push(searchMarkers.className);
        classes.components.button.classes.sort();
        const stylesheet = manifest.exports["./components/*.css"].slice(2).replace("*", "button");
        members.set(
          stylesheet,
          Buffer.concat([
            members.get(stylesheet),
            Buffer.from(`\n.${searchMarkers.className} { ${cssMarker}; }\n`),
          ]),
        );
      }
      for (const [name, value] of Object.entries({ components, classes })) {
        members.set(manifest.exports[`./${name}.json`].slice(2), json(value));
      }
      const css = manifest.exports["./standard.css"].slice(2);
      members.set(
        css,
        Buffer.concat([members.get(css), Buffer.from(`\n.btn { ${cssMarker}; }\n`)]),
      );
    }
    const artifact = tarball(members);
    const sha256 = digest("sha256", artifact);
    const sha512 = digest("sha512", artifact);
    const file = `package-candidates/${name.replace("@", "").replace("/", "-")}-${lock.frameworkVersion}.tgz`;
    lock.packageTarballs[name] = file;
    lock.packageHashes[name] = {
      sha256,
      sha512,
      integrity: "sha512-" + Buffer.from(sha512, "hex").toString("base64"),
    };
    lock.packages[name] = {
      ...base.lock.packages[sourceName],
      version: manifest.version,
      private: manifest.private,
      bytes: artifact.length,
    };
    save(destination, file, artifact);
    installMembers(destination, name, members);
  }
}

function rawTree(entries) {
  return Buffer.concat(
    entries.flatMap(({ mode, name, gitObject }) => [
      Buffer.from(`${mode} ${name}\0`),
      Buffer.from(gitObject, "hex"),
    ]),
  );
}

function syntheticCommit(tree, message) {
  const identity = "Documentation fixture <fixture@example.invalid> 1700000000 +0000";
  const bytes = Buffer.from(
    `tree ${tree}\nauthor ${identity}\ncommitter ${identity}\n\n${message}\n`,
  );
  return { id: gitObjectId("commit", bytes), bytes: bytes.toString("base64") };
}

function syntheticSources(base, version, search) {
  const files = new Map([...base.articleSources, ...base.sources]);
  const rewrites = new Map();
  const replace = (path, transform) =>
    rewrites.set(path, Buffer.from(transform(files.get(path).toString("utf8"))));
  const api = structuredClone(base.publicApi);
  delete api.classes[missingComponent];
  if (search) {
    api.classes.button.push(searchMarkers.className);
    api.classes.button.sort();
    api.events.push(searchMarkers.event);
  }
  rewrites.set("docs/public-api.json", json(api));
  rewrites.set(`docs/components/${missingComponent}.md`, null);
  replace("docs/components/README.md", (text) =>
    text
      .replace(/^\| \[Divider\]\(divider\.md\).*\n/m, "")
      .replace(
        "[Button](button.md)",
        search ? `[${searchMarkers.title}](button.md)` : "[Button](button.md)",
      ),
  );
  replace("docs/components/button.md", (text) => {
    const guide = text.replace(
      "# Button\n\n",
      `# ${search ? searchMarkers.title : "Button"}\n\nSynthetic archive documentation for testing.\n\n`,
    );
    if (!search) return guide;
    return (
      guide.replace(
        /^\| `btn` \| Base class \|$/m,
        `$&\n| \`${searchMarkers.className}\` | Archive-only fixture modifier |`,
      ) +
      `\n## ${searchMarkers.heading}\n\nUse the \`${searchMarkers.className}\` modifier in this test fixture.\n`
    );
  });
  if (search) {
    replace(
      "packages/ui/README.md",
      (text) =>
        text +
        `\n## Archive exclusive events\n\nThe test fixture reserves \`${searchMarkers.event}\` for archive event verification.\n`,
    );
  }
  replace("docs/INSTALLATION.md", (text) => text.replaceAll(base.lock.frameworkVersion, version));
  replace(sourcePrefix + "reading.html", (text) =>
    text
      .replace("Browse updates", sourceMarker)
      .replace(/^.*<hr class="divider" id="divider" \/>\n/m, ""),
  );
  const inventory = JSON.parse(files.get(sourcePrefix + "examples.json"));
  for (const example of inventory.examples) delete example.components[missingComponent];
  rewrites.set(sourcePrefix + "examples.json", json(inventory));
  replace(sourcePrefix + "quick-start/package.json", (text) =>
    text.replaceAll(base.lock.frameworkVersion, version),
  );
  // This valid 1 px PNG is deliberately different from the active optical example's artwork.
  rewrites.set(
    sourcePrefix + "assets/optical-background.png",
    Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRysAAAAASUVORK5CYII=",
      "base64",
    ),
  );
  return { files, rewrites };
}

function syntheticProof(base, lock, rewrites) {
  const trees = {};
  const membership = new Map();
  function tree(path) {
    const entries = [];
    for (const original of base.proof.list(path || ".")) {
      const entry = { ...original };
      const relativePath = path ? `${path}/${entry.name}` : entry.name;
      if (rewrites.get(relativePath) === null) continue;
      if (entry.kind === "tree") entry.gitObject = tree(relativePath);
      else if (rewrites.has(relativePath))
        entry.gitObject = gitObjectId("blob", rewrites.get(relativePath));
      membership.set(relativePath, entry);
      entries.push(entry);
    }
    const bytes = rawTree(entries);
    const hash = gitObjectId("tree", bytes);
    trees[hash] = bytes.toString("base64");
    return hash;
  }
  lock.documentationSourceTree = tree("");
  lock.documentationSourceObjects = Object.fromEntries(
    Object.keys(base.lock.documentationSourceObjects)
      .map((path) => [path, membership.get(path.replace(/\/$/, ""))])
      .filter(([, entry]) => entry)
      .map(([path, { gitObject, kind }]) => [path, { gitObject, kind }]),
  );
  const packageTree = rawTree([
    {
      name: "synthetic-artifacts.json",
      mode: "100644",
      gitObject: gitObjectId("blob", json(lock.packageHashes)),
    },
  ]);
  lock.sourceTree = gitObjectId("tree", packageTree);
  const packageCommit = syntheticCommit(lock.sourceTree, "Test-only package identity");
  const docsCommit = syntheticCommit(
    lock.documentationSourceTree,
    "Test-only documentation identity",
  );
  lock.commitSha = packageCommit.id;
  lock.frameworkRef = lock.sourceRepository + "#" + lock.commitSha;
  lock.documentationRevision = docsCommit.id;
  if (lock.handoffArchive) {
    lock.handoffArchive.sha256 = digest("sha256", json(lock.packageHashes));
  }
  return {
    version: 2,
    commits: Object.fromEntries(
      [packageCommit, docsCommit]
        .sort(({ id: a }, { id: b }) => a.localeCompare(b))
        .map(({ id, bytes }) => [id, bytes]),
    ),
    trees: Object.fromEntries(Object.entries(trees).sort()),
    packageTrees: { [lock.sourceTree]: packageTree.toString("base64") },
  };
}

function saveSyntheticReceipt(base, destination, lock) {
  const receipt = JSON.parse(readFileSync(join(base.root, "registry-publication.json")));
  const { frameworkVersion: version, commitSha: commit, sourceTree: tree } = lock;
  const tag = `v${version}`;
  const packages = receipt.packages.map(({ name }) => ({
    name,
    version,
    latest: version,
    integrity: lock.packageHashes[name].integrity,
    tarball: `https://registry.npmjs.org/${name}/-/${name.split("/")[1]}-${version}.tgz`,
  }));
  const bytes = json({ ...receipt, version, tag, commit, tree, packages });
  lock.registryPublication = { schemaVersion: 1, tag, receiptSha256: digest("sha256", bytes) };
  save(destination, "registry-publication.json", bytes);
}

export function createSyntheticVersion(
  directory,
  { status = "archived", frameworkVersion = "0.0.9", search = false } = {},
) {
  const root = resolve(directory);
  assertIsolated(root);
  const base = readDocumentationVersions(root).default;
  const development = status === "development candidate";
  const id = development ? "candidate" : fixtureId;
  const relativeRoot = `documentation-contexts/${id}`;
  const destination = join(root, relativeRoot);
  if (existsSync(destination))
    throw new Error("The test-only documentation context already exists.");
  const lock = structuredClone(base.lock);
  lock.frameworkVersion = frameworkVersion;
  lock.releaseStatus =
    status === "archived" ? base.lock.releaseStatus : development ? candidateStatus : status;
  const candidate = lock.releaseStatus === candidateStatus;
  lock.sourceRepository = candidate && !development ? historicalCoreGitUrl : coreGitUrl;
  delete lock.candidateId;
  delete lock.candidatePurpose;
  if (lock.releaseStatus !== "stable") delete lock.registryPublication;
  if (!lock.registryPublication) {
    lock.handoffArchive ??= { filename: "fixture.zip" };
    delete lock.sourceRepositoryId;
  }
  syntheticPackages(base, destination, lock, search);

  const { files, rewrites } = syntheticSources(base, frameworkVersion, search);
  if (development) rewrites.set(sourcePrefix + "examples.json", null);
  const proof = syntheticProof(base, lock, rewrites);
  if (development) {
    lock.sourceRepositoryId = coreRepositoryId;
    lock.candidateId = `abgin-${frameworkVersion}-abginlabs-${lock.commitSha}`;
    lock.candidatePurpose = "official";
  }
  if (lock.registryPublication) saveSyntheticReceipt(base, destination, lock);
  const { resolvePackage } = verifyPackageInstall(destination, lock);
  const components = JSON.parse(readFileSync(resolvePackage("@abgin/css/components.json")));
  const classIndex = JSON.parse(readFileSync(resolvePackage("@abgin/css/classes.json")));
  const snapshot = generateSnapshot(lock, proof, (path) => rewrites.get(path) ?? files.get(path), {
    plan: articlePlan,
    metadata: components,
    exampleOptions: { resolvePackage, components, classIndex, requireFeatureExamples: false },
  });
  save(destination, "framework.lock.json", json(lock));
  for (const [file, bytes] of snapshot) save(destination, `content-snapshot/${file}`, bytes);

  const registry = JSON.parse(readFileSync(join(root, registryFile)));
  const record = {
    id,
    label: `${frameworkVersion} synthetic archive for verification`,
    status,
    root: relativeRoot,
  };
  if (lock.releaseStatus !== candidateStatus) {
    const tag = `v${frameworkVersion}`;
    record.release = {
      tag,
      url: `${coreGitUrl.slice(0, -4)}/releases/tag/${encodeURIComponent(tag)}`,
      prerelease: lock.releaseStatus === "prerelease",
      sourceRevision: lock.commitSha,
    };
  }
  registry.versions.push(record);
  if (status === "stable") registry.latestStable = id;
  if (development) registry.development = id;
  save(root, registryFile, json(registry));
  return {
    id,
    lock,
    sourceMarker,
    cssMarker,
    missingComponent,
    root: destination,
    ...(search && { searchMarkers }),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [directory, ...args] = process.argv.slice(2);
  if (!directory || args.length > 1 || (args[0] && args[0] !== "--search"))
    throw new Error(
      "Pass a disposable Website checkout and optionally --search to create a synthetic version.",
    );
  const { id, sourceMarker, cssMarker, missingComponent, searchMarkers } = createSyntheticVersion(
    directory,
    { search: args[0] === "--search" },
  );
  console.log(JSON.stringify({ id, sourceMarker, cssMarker, missingComponent, searchMarkers }));
}
