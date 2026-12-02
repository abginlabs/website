import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { extractHandoffArchive, readRetainedArchive } from "../../scripts/sync/archive.mjs";

const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const encode = (data) => Buffer.from(JSON.stringify(data));

function zip(entries, stream = false) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name);
    const data = Buffer.from(entry.data ?? "");
    const extra = Buffer.from(entry.extra ?? []);
    const streamed = stream && !entry.name.endsWith("/");
    const compressed = streamed ? deflateRawSync(data) : data;
    const checksum = crc32(data);
    const size = entry.size ?? data.length;
    const mode = entry.mode ?? (entry.name.endsWith("/") ? 0o40755 : 0o100644);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(streamed ? 8 : 0, 6);
    header.writeUInt16LE(streamed ? 8 : 0, 8);
    header.writeUInt16LE(name.length, 26);
    header.writeUInt16LE(extra.length, 28);
    const index = Buffer.alloc(46);
    index.writeUInt32LE(0x02014b50);
    index.writeUInt16LE(0x0314, 4);
    header.copy(index, 6, 4, 30);
    index.writeUInt32LE(checksum, 16);
    index.writeUInt32LE(compressed.length, 20);
    index.writeUInt32LE(size, 24);
    index.writeUInt32LE(mode * 0x10000 + (entry.name.endsWith("/") ? 0x10 : 0), 38);
    index.writeUInt32LE(offset, 42);
    const descriptor = Buffer.alloc(streamed ? 16 : 0);
    if (streamed) {
      descriptor.writeUInt32LE(0x08074b50);
      index.copy(descriptor, 4, 16, 28);
    } else {
      index.copy(header, 14, 16, 28);
    }
    local.push(header, name, extra, compressed, descriptor);
    central.push(index, name, extra);
    offset += header.length + name.length + extra.length + compressed.length + descriptor.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, directory, end]);
}

const packagePaths = [
  "abgin",
  "abgin-core",
  "abgin-css",
  "abgin-ui",
  "abgin-glass",
  "abgin-tailwind",
].map((name) => "package-candidates/" + name + "-1.0.0.tgz");

function file(name, data = "example", extra = {}) {
  return { name, data: Buffer.from(data), ...extra };
}

function fixture({
  mode = "documentation",
  schemaVersion = 2,
  maintenance = [],
  changedPaths = [],
  extras = [],
  remove = [],
} = {}) {
  const documentation = { changedPaths, ...(schemaVersion === 2 ? { maintenance } : {}) };
  const files = [
    file("source/CHANGELOG.md", "# Changelog\n"),
    file("source/docs/components/button.md", "# Button\n"),
    file("source/examples/documentation/src/catalog/preview.ts", "export {};\n"),
    file("source-inventory.json", "[]"),
    file("source-tree.json", "{}"),
    file("package-hashes.json", "[]"),
    file("verification-summary.json", "{}"),
    ...extras,
  ];
  if (mode === "documentation") {
    files.push(file("previous-source-tree.json", "{}"));
    if (changedPaths.includes("CHANGELOG.md"))
      files.push(file("previous-changelog.md", "# Changelog\n"));
    if (maintenance.some(({ path }) => path === "package.json"))
      files.push(file("maintenance-proof.json", "{}"));
  } else {
    files.push(file("release-evidence.json", "{}"), ...packagePaths.map((path) => file(path)));
  }
  const fileEntries = files.filter(({ name }) => !name.endsWith("/") && !remove.includes(name));
  const records = fileEntries.map(({ name, data, size }) => ({
    path: name,
    bytes: size ?? data.length,
    sha256: digest(data),
  }));
  const manifest = encode({
    mode,
    schemaVersion,
    frameworkVersion: "1.0.0",
    documentation,
    files: records,
  });
  const entries = [
    file("website-handoff.json", manifest),
    file("SHA256SUMS.txt", "separately verified by Core"),
    ...fileEntries,
    ...extras.filter(({ name }) => name.endsWith("/")),
  ];
  return { entries, manifest, bytes: zip(entries), manifestDigest: digest(manifest) };
}

const parent = realpathSync(tmpdir());
let scratch;
let destination;

beforeEach(() => {
  scratch = mkdtempSync(join(parent, "abgin-sync-archive-test-"));
  destination = join(scratch, "verified");
});

afterEach(() => {
  const resolved = realpathSync(scratch);
  if (dirname(resolved) !== parent || !basename(resolved).startsWith("abgin-sync-archive-test-")) {
    throw new Error("Unexpected ZIP test scratch directory.");
  }
  rmSync(resolved, { recursive: true, force: true });
});

function extract(archive, extra = {}) {
  return extractHandoffArchive(archive.bytes, destination, {
    artifactSha256: digest(archive.bytes),
    manifestDigest: archive.manifestDigest,
    ...extra,
  });
}

describe("authenticated handoff ZIP", () => {
  it.each([
    [{ schemaVersion: 1 }, "previous-source-tree.json"],
    [
      { changedPaths: ["CHANGELOG.md"], maintenance: [{ path: "package.json" }] },
      "maintenance-proof.json",
    ],
    [{ schemaVersion: 1, mode: "release" }, "release-evidence.json"],
  ])("opens the closed artifact layout for %o", (options, expectedEntry) => {
    const archive = fixture(options);
    const result = extract(archive);
    expect(result.directory).toBe(destination);
    expect(result.manifestBytes).toEqual(archive.manifest);
    expect(existsSync(join(destination, expectedEntry))).toBe(true);
    expect(readFileSync(join(destination, "source/docs/components/button.md"), "utf8")).toBe(
      "# Button\n",
    );
    expect(readdirSync(scratch)).toEqual(["verified"]);
  });

  it("checks raw archive and manifest digests before leaving an extracted destination", () => {
    const archive = fixture();
    expect(() => extract(archive, { artifactSha256: "0".repeat(64) })).toThrow(/ZIP SHA-256/);
    expect(() => extract(archive, { manifestDigest: "1".repeat(64) })).toThrow(/manifest SHA-256/);
    expect(readdirSync(scratch)).toEqual([]);
  });

  it("refuses to write into an existing directory", () => {
    const archive = fixture();
    extract(archive);
    expect(() => extract(archive)).toThrow(/already exists/);
    expect(readFileSync(join(destination, "website-handoff.json"))).toEqual(archive.manifest);
  });

  it.each([
    [file("../outside"), /unsafe entry path/],
    [file("/absolute"), /unsafe entry path/],
    [file("C:/absolute"), /unsafe entry path/],
    [file("source\\windows"), /unsafe entry path/],
    [file("source/docs/NUL.md"), /unsafe entry path/],
    [file("source/docs/components/button.md"), /duplicate entries/],
    [file("source/Docs/components/another.md"), /colliding paths/],
    [
      file("source/docs/components/linked.md", "elsewhere", { mode: 0o120777 }),
      /linked, executable/,
    ],
    [file("source/docs/components/device.md", "", { mode: 0o20644 }), /linked, executable/],
    [file("source/examples/documentation/run.sh"), /missing or unexpected/],
    [
      file("source/examples/documentation/run.js", "export {};", { mode: 0o100755 }),
      /linked, executable/,
    ],
    [file("source/docs/components/unpacked.exe"), /missing or unexpected/],
    [
      file("source/docs/components/linked.md", "", { extra: [0x6e, 0x75, 0, 0] }),
      /unsupported entry metadata/,
    ],
    [
      file("source/docs/components/huge.md", "a", { size: 96 * 1024 * 1024 }),
      /uncompressed size limit/,
    ],
    [file("source/docs/components"), /file ancestor/],
    [file("unrelated/", ""), /unexpected directory/],
  ])("leaves no destination for rejected ZIP entry %o", (entry, message) => {
    const archive = fixture({ extras: [entry] });
    expect(() => extract(archive)).toThrow(message);
    expect(readdirSync(scratch)).toEqual([]);
  });

  it("refuses missing conditional files and unlisted payload entries", () => {
    const missing = fixture({ changedPaths: ["CHANGELOG.md"], remove: ["previous-changelog.md"] });
    expect(() => extract(missing)).toThrow(/missing or unexpected/);
    const archive = fixture();
    const unexpected = zip([...archive.entries, file("source/docs/components/unchecked.md")]);
    expect(() => extract({ ...archive, bytes: unexpected })).toThrow(/does not exactly cover/);
    expect(readdirSync(scratch)).toEqual([]);
  });

  it("rejects mismatched file digests, central entry counts, and executable preambles", () => {
    const archive = fixture();
    const wrongFile = zip(
      archive.entries.map((entry) =>
        entry.name === "source/CHANGELOG.md" ? file(entry.name, "# Forged123\n") : entry,
      ),
    );
    expect(() => extract({ ...archive, bytes: wrongFile })).toThrow(/entry bytes do not match/);
    const wrongCount = Buffer.from(archive.bytes);
    wrongCount.writeUInt16LE(2049, wrongCount.length - 14);
    wrongCount.writeUInt16LE(2049, wrongCount.length - 12);
    expect(() => extract({ ...archive, bytes: wrongCount })).toThrow(/central directory/);
    expect(() =>
      extract({ ...archive, bytes: Buffer.concat([Buffer.from("MZ"), archive.bytes]) }),
    ).toThrow(/first entry/);
    expect(readdirSync(scratch)).toEqual([]);
  });

  it("supports streamed deflate entries with descriptors as written by the Actions uploader", () => {
    const archive = fixture();
    const bytes = zip([...archive.entries, file("source/", "")], true);
    const result = extract({ ...archive, bytes });
    expect(result.manifestBytes).toEqual(archive.manifest);
    expect(readFileSync(join(destination, "source/docs/components/button.md"), "utf8")).toBe(
      "# Button\n",
    );
  });

  it("rejects local headers and data descriptors that differ from the approved index", () => {
    const archive = fixture();
    const wrongName = Buffer.from(archive.bytes);
    wrongName[30] = 0x78;
    expect(() => extract({ ...archive, bytes: wrongName })).toThrow(/local entry differs/);
    const wrongDescriptor = zip(archive.entries, true);
    const descriptor = wrongDescriptor.indexOf(Buffer.from([0x50, 0x4b, 0x07, 0x08]));
    wrongDescriptor[descriptor + 4] ^= 0xff;
    expect(() => extract({ ...archive, bytes: wrongDescriptor })).toThrow(/data descriptor/);
    expect(readdirSync(scratch)).toEqual([]);
  });
});

it("reads only the three retained controls and six approved tarballs", () => {
  const files = [
    file("context-binding.json", "{}"),
    file("website-handoff.json", "{}"),
    file("release-evidence.json", "{}"),
    file("package-candidates/", ""),
    ...packagePaths.map((path) => file(path, "retained bytes")),
  ];
  const archive = zip(files);
  const verified = readRetainedArchive(archive, { artifactSha256: digest(archive), packagePaths });
  expect(verified.size).toBe(9);
  expect(verified.get(packagePaths[0])).toEqual(Buffer.from("retained bytes"));
  const modified = zip([...files, file("unexpected")]);
  expect(() =>
    readRetainedArchive(modified, { artifactSha256: digest(modified), packagePaths }),
  ).toThrow(/missing or unexpected/);
});
