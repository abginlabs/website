import { crc32, inflateRawSync } from "node:zlib";

const partPattern = /^[A-Za-z0-9_+-][A-Za-z0-9_.+-]*$/;
const reservedDevice = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
const extraFields = new Set([0x000a, 0x5455, 0x7875]);
export const memberLimit = 2048;

function require(condition, message) {
  if (!condition) throw new Error(message);
}

export function safeZipPath(path) {
  return (
    typeof path === "string" &&
    path.length <= 240 &&
    path
      .split("/")
      .every(
        (part) =>
          partPattern.test(part) &&
          !part.endsWith(".") &&
          !reservedDevice.test(part) &&
          !/\s/.test(part),
      )
  );
}

function parents(path) {
  const parts = path.split("/");
  return parts.slice(1).map((_, index) => parts.slice(0, index + 1).join("/"));
}

function verifyExtraFields(bytes) {
  const seen = new Set();
  let cursor = 0;
  while (cursor < bytes.length) {
    require(cursor + 4 <= bytes.length, "Handoff ZIP has malformed entry metadata.");
    const type = bytes.readUInt16LE(cursor);
    cursor += 4 + bytes.readUInt16LE(cursor + 2);
    require(cursor <= bytes.length &&
      extraFields.has(type) &&
      !seen.has(type), "Handoff ZIP has unsupported entry metadata.");
    seen.add(type);
  }
}

function verifyMode(system, attributes, directory) {
  const mode = attributes >>> 16;
  const dos = attributes & 0xffff;
  const type = mode & 0o170000;
  require((system === 0 || system === 3) &&
    (type === 0 || type === (directory ? 0o040000 : 0o100000)) &&
    !(mode & 0o7000) &&
    (directory || !(mode & 0o111)) &&
    !(dos & ~0x37) &&
    (directory ||
      !(dos & 0x10)), "Handoff ZIP contains a linked, executable, or unsupported entry.");
}

function directoryBounds(bytes) {
  require(bytes.length >= 52 &&
    bytes.readUInt32LE(0) === 0x04034b50, "Handoff ZIP has an invalid first entry.");
  const end = bytes.length - 22;
  const count = bytes.readUInt16LE(end + 10);
  const size = bytes.readUInt32LE(end + 12);
  const offset = bytes.readUInt32LE(end + 16);
  require(bytes.readUInt32LE(end) === 0x06054b50 &&
    bytes.readUInt32LE(end + 4) === 0 &&
    bytes.readUInt16LE(end + 8) === count &&
    count > 0 &&
    count <= memberLimit &&
    size <= 4 * 1024 * 1024 &&
    offset + size === end &&
    bytes.readUInt16LE(end + 20) ===
      0, "Handoff ZIP has an invalid or unsupported central directory.");
  return { end, count, offset };
}

function centralEntry(bytes, cursor, end) {
  require(cursor + 46 <= end &&
    bytes.readUInt32LE(cursor) === 0x02014b50, "Handoff ZIP has an invalid central entry.");
  const nameLength = bytes.readUInt16LE(cursor + 28);
  const extraLength = bytes.readUInt16LE(cursor + 30);
  const next = cursor + 46 + nameLength + extraLength;
  require(next <= end &&
    bytes.readUInt32LE(cursor + 32) === 0, "Handoff ZIP has unsupported entry metadata.");
  const nameBytes = bytes.subarray(cursor + 46, cursor + 46 + nameLength);
  const name = nameBytes.toString("latin1");
  const directory = name.endsWith("/");
  const path = directory ? name.slice(0, -1) : name;
  require(safeZipPath(path), "Handoff ZIP contains an unsafe entry path.");
  verifyMode(bytes[cursor + 5], bytes.readUInt32LE(cursor + 38), directory);
  verifyExtraFields(bytes.subarray(cursor + 46 + nameLength, next));
  const version = bytes.readUInt16LE(cursor + 6);
  const flags = bytes.readUInt16LE(cursor + 8);
  const method = bytes.readUInt16LE(cursor + 10);
  require(version <= 20 &&
    !(flags & ~(0x800 | 0x08 | 0x06)) &&
    (method === 0 ||
      method === 8), "Handoff ZIP contains encrypted or unsupported entry compression.");
  const checksum = bytes.readUInt32LE(cursor + 16);
  const compressedSize = bytes.readUInt32LE(cursor + 20);
  const size = bytes.readUInt32LE(cursor + 24);
  require(!directory ||
    (size === 0 && checksum === 0), "Handoff ZIP directory contains file data.");
  return {
    path,
    directory,
    next,
    nameBytes,
    version,
    flags,
    method,
    checksum,
    compressedSize,
    size,
    offset: bytes.readUInt32LE(cursor + 42),
  };
}

function sameSizes(bytes, offset, { checksum, compressedSize, size }) {
  return (
    bytes.readUInt32LE(offset) === checksum &&
    bytes.readUInt32LE(offset + 4) === compressedSize &&
    bytes.readUInt32LE(offset + 8) === size
  );
}

function localEntry(bytes, entry, end) {
  const { offset, version, flags, method, nameBytes, compressedSize } = entry;
  require(offset + 30 <= end &&
    bytes.readUInt32LE(offset) === 0x04034b50, "Handoff ZIP has an invalid local entry.");
  const nameLength = bytes.readUInt16LE(offset + 26);
  const extraLength = bytes.readUInt16LE(offset + 28);
  const start = offset + 30 + nameLength + extraLength;
  const dataEnd = start + compressedSize;
  require(dataEnd <= end &&
    bytes.readUInt16LE(offset + 4) === version &&
    bytes.readUInt16LE(offset + 6) === flags &&
    bytes.readUInt16LE(offset + 8) === method &&
    nameBytes.equals(
      bytes.subarray(offset + 30, offset + 30 + nameLength),
    ), "Handoff ZIP local entry differs from its central entry.");
  verifyExtraFields(bytes.subarray(offset + 30 + nameLength, start));
  if (flags & 0x08) {
    const signed = end - dataEnd === 16 && bytes.readUInt32LE(dataEnd) === 0x08074b50;
    const descriptorStart = dataEnd + (signed ? 4 : 0);
    require(end - descriptorStart === 12 &&
      sameSizes(bytes, descriptorStart, entry) &&
      (sameSizes(bytes, offset + 14, entry) ||
        sameSizes(bytes, offset + 14, {
          checksum: 0,
          compressedSize: 0,
          size: 0,
        })), "Handoff ZIP has an invalid entry data descriptor.");
  } else {
    require(dataEnd === end &&
      sameSizes(
        bytes,
        offset + 14,
        entry,
      ), "Handoff ZIP local entry length or checksum is inconsistent.");
  }
  return bytes.subarray(start, dataEnd);
}

export function readZipDirectory(bytes, sizeLimit) {
  const input = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  const { end, count, offset } = directoryBounds(input);
  const files = new Map();
  const aliases = new Map();
  const directories = new Set();
  const ancestorPaths = new Set();
  const entries = [];
  let total = 0;
  let cursor = offset;
  for (let index = 0; index < count; index += 1) {
    const entry = centralEntry(input, cursor, end);
    const { path, directory, size, next } = entry;
    const ancestors = parents(path);
    require(!files.has(path) && !directories.has(path), "Handoff ZIP contains duplicate entries.");
    for (const alias of [...ancestors, path]) {
      const lower = alias.toLowerCase();
      require(!aliases.has(lower) ||
        aliases.get(lower) === alias, "Handoff ZIP contains colliding paths.");
      aliases.set(lower, alias);
    }
    if (directory) directories.add(path);
    else {
      files.set(path, entry);
      for (const ancestor of ancestors) ancestorPaths.add(ancestor);
    }
    total += size;
    require(total <= sizeLimit, "Handoff ZIP exceeds the uncompressed size limit.");
    entries.push(entry);
    cursor = next;
  }
  require(cursor === end, "Handoff ZIP has an invalid entry count.");
  require(files.size + ancestorPaths.size <= memberLimit, "Handoff ZIP exceeds the entry limit.");
  require([...directories].every((path) => ancestorPaths.has(path)) &&
    [...ancestorPaths].every(
      (path) => !files.has(path),
    ), "Handoff ZIP contains an unexpected directory or file ancestor.");
  entries.sort((a, b) => a.offset - b.offset);
  require(entries[0].offset === 0, "Handoff ZIP has an invalid first entry.");
  entries.forEach((entry, index) => {
    entry.compressed = localEntry(input, entry, entries[index + 1]?.offset ?? offset);
    if (entry.directory) readZipEntry(entry);
  });
  return files;
}

export function readZipEntry({ compressed, method, size, checksum }) {
  let bytes = compressed;
  if (method === 8) {
    let result;
    try {
      result = inflateRawSync(compressed, { maxOutputLength: Math.max(1, size), info: true });
    } catch {
      throw new Error("Handoff ZIP contains damaged compressed data or an oversized entry.");
    }
    require(result.engine.bytesWritten ===
      compressed.length, "Handoff ZIP contains excess compressed data.");
    bytes = result.buffer;
  }
  require(bytes.length === size &&
    crc32(bytes) === checksum, "Handoff ZIP entry length or checksum is invalid.");
  return bytes;
}
