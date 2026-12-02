import { equal, rejects, throws } from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { assertVerifiedHandoff, verifyIncomingHandoff } from "../../scripts/sync/verification.mjs";

const [coreRoot, reportFile] = process.argv.slice(2);
if (!coreRoot || !reportFile) {
  throw new Error("Supply the Core reference checkout and the local rehearsal report path.");
}
const coreRepository = resolve(coreRoot);
const original = join(
  coreRepository,
  ".review",
  "phase-14-07-a-r01",
  "archive",
  "evidence",
  "candidate-lifecycle",
);
const candidate = join(coreRepository, ".review", "abgin-phase-14-01-a.zip");
const fixture = join(original, "d3-website-handoff");
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const bytes = (value) => Buffer.from(JSON.stringify(value, null, 2) + "\n");
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const approvalBytes = readFileSync(join(original, "candidate-r01-lifecycle-d3.json"));
const authorization = {
  approvalId: "candidate-r01-lifecycle-d3",
  approvalBytes,
  approvalSha256: "3e890f5b713e2e83787620d521789489407a00d2b4dacaea14f7a6a16bc17025",
  manifestDigest: "9be00905d1c93c257dd7742908b73f5e18d96455239603b9838ae0ff62bb8db0",
};
const source = {
  repository: "mrezdev/abgin",
  runId: "25001",
  runAttempt: 1,
  artifactId: "25002",
  workflowRevision: "0f463a9464c7c1343d0f7a6ad4c251dd78904851",
};

function envelope(manifest, manifestDigest) {
  return {
    schemaVersion: 1,
    handoffId: manifest.handoffId,
    mode: manifest.mode,
    sourceRepository: manifest.sourceRepository,
    sourceRunId: source.runId,
    manifestDigest,
    // Transport and outer ZIP validation have independent tests. This run isolates the portable verifier.
    artifactReference: { id: source.artifactId, sha256: "0".repeat(64) },
    frameworkVersion: manifest.frameworkVersion,
    packageRevision: manifest.packageSource.revision,
    documentationRevision: manifest.documentation.proposed.revision,
  };
}

const manifestName = "website-handoff.json";
const fixtureOptions = {
  directory: fixture,
  coreRepository,
  candidate,
  authorization,
  source,
  payload: envelope(read(join(fixture, manifestName)), authorization.manifestDigest),
};
const verified = await verifyIncomingHandoff(fixtureOptions);
equal(assertVerifiedHandoff(verified), verified);
throws(() => assertVerifiedHandoff({ ...verified }), /unchanged evidence/);
const [verifiedPackage] = verified.packageInputs.values();
verifiedPackage[0] ^= 1;
throws(() => assertVerifiedHandoff(verified), /unchanged evidence/);
verifiedPackage[0] ^= 1;
equal(assertVerifiedHandoff(verified), verified);
equal(verified.sourceFiles.size, 69);
equal(verified.manifest.documentation.maintenance.length, 25);
equal(verified.packageInputs.size, 6);
equal(verified.synthetic, false);

function rebindFixture(options, update, changes = {}) {
  const manifestPath = join(options.directory, manifestName);
  const manifest = read(manifestPath);
  for (const [path, content] of Object.entries(changes)) {
    writeFileSync(join(options.directory, path), content);
    const changed = { path, sha256: sha256(content), bytes: content.length };
    const index = manifest.files.findIndex((file) => file.path === path);
    if (index >= 0) manifest.files[index] = changed;
    else manifest.files.push(changed);
  }
  manifest.files.sort((a, b) => (a.path < b.path ? -1 : 1));
  update(manifest);
  const manifestBytes = bytes(manifest);
  const manifestDigest = sha256(manifestBytes);
  writeFileSync(manifestPath, manifestBytes);
  const checksums = [...manifest.files, { path: manifestName, sha256: manifestDigest }]
    .sort((a, b) => (a.path < b.path ? -1 : 1))
    .map(({ path, sha256: sum }) => `${sum}  ${path}\n`)
    .join("");
  writeFileSync(join(options.directory, "SHA256SUMS.txt"), checksums);
  return {
    ...options,
    payload: envelope(manifest, manifestDigest),
    authorization: { ...authorization, manifestDigest },
  };
}

const negatives = [];
async function rejectCase(message, change, error) {
  const root = mkdtempSync(join(tmpdir(), "abgin-core-verification-rehearsal-"));
  try {
    const directory = join(root, "handoff");
    cpSync(fixture, directory, { recursive: true });
    const broken = change({ ...fixtureOptions, directory }, root);
    await rejects(() => verifyIncomingHandoff(broken), error);
    negatives.push({ message, rejected: true });
  } finally {
    rmSync(root, { force: true, recursive: true });
  }
}

await rejectCase(
  "unsupported manifest schema",
  (options) =>
    rebindFixture(options, (manifest) => {
      manifest.schemaVersion = 3;
    }),
  /reviewed Core schema/,
);
await rejectCase(
  "wrong manifest destination",
  (options) =>
    rebindFixture(options, (manifest) => {
      manifest.targetRepository = "mrezdev/other";
    }),
  /reviewed Core schema/,
);
await rejectCase(
  "dispatch wrong source repository",
  (options) => ({ ...options, payload: { ...options.payload, sourceRepository: "mrezdev/other" } }),
  /originate from the Abgin Core repository/,
);
await rejectCase(
  "dispatch carries an extra instruction",
  (options) => ({ ...options, payload: { ...options.payload, instructions: "fixture only" } }),
  /missing or unexpected fields/,
);
await rejectCase(
  "dispatch artifact belongs to another authenticated source",
  (options) => ({ ...options, source: { ...source, artifactId: "25003" } }),
  /does not match the authenticated source run/,
);
await rejectCase(
  "self-declared approval in an otherwise valid schema",
  (options) =>
    rebindFixture(options, (manifest) => {
      manifest.approval.id = "self-declared";
    }),
  /does not identify the independently approved/,
);
await rejectCase(
  "modified independent approval bytes",
  (options) => {
    const approval = JSON.parse(approvalBytes);
    approval.documentation.maintenance[0].proposed.gitObject = "1".repeat(40);
    return { ...options, authorization: { ...authorization, approvalBytes: bytes(approval) } };
  },
  /review record does not match the trusted digest/,
);
await rejectCase(
  "incorrect documentation Git commit",
  (options) =>
    rebindFixture(options, (manifest) => {
      manifest.documentation.proposed.revision = "2".repeat(40);
    }),
  /different|does not match|differs/,
);
await rejectCase(
  "incorrect package Git tree",
  (options) =>
    rebindFixture(options, (manifest) => {
      manifest.packageSource.tree = "3".repeat(40);
    }),
  /different|does not match|differs/,
);
await rejectCase(
  "modified root maintenance proof with rebuilt checksums",
  (options) => rebindFixture(options, () => {}, { "maintenance-proof.json": Buffer.from("{}\n") }),
  /root package.json|maintenance proof|proof for/i,
);
await rejectCase(
  "modified canonical source with rebuilt checksums",
  (options) =>
    rebindFixture(options, () => {}, {
      "source/docs/components/drawer.md": Buffer.from("Fixture mutation.\n"),
    }),
  /digest|Git blob|source bytes/i,
);
await rejectCase(
  "missing canonical live example with rebuilt checksums",
  (options) => {
    const example = "source/examples/documentation/overlays.html";
    unlinkSync(join(options.directory, example));
    return rebindFixture(options, (manifest) => {
      manifest.files = manifest.files.filter(({ path }) => path !== example);
    });
  },
  /manifest|exist|missing|example|ENOENT/i,
);
await rejectCase(
  "forged verification summary with rebuilt checksums",
  (options) =>
    rebindFixture(options, () => {}, {
      "verification-summary.json": Buffer.from('{"success":true}\n'),
    }),
  /verification summary.*differs/i,
);
await rejectCase(
  "unapproved executable added to the handoff",
  (options) =>
    rebindFixture(options, () => {}, { "unexpected.mjs": Buffer.from("// Test fixture only.\n") }),
  /unexpected files/i,
);
await rejectCase(
  "corrupted approved candidate archive",
  (options, root) => {
    const target = join(root, "candidate.zip");
    const corrupted = readFileSync(candidate);
    corrupted[0] ^= 0xff;
    writeFileSync(target, corrupted);
    return { ...options, candidate: target };
  },
  /candidate ZIP.*digest|candidate ZIP.*SHA-256|outer.*digest/i,
);

const report = resolve(reportFile);
mkdirSync(dirname(report), { recursive: true });
writeFileSync(
  report,
  bytes({
    verifierRevision: verified.coreVerifierRevision,
    fixture: "Core R01 D3 candidate lifecycle",
    fixtureIsSynthetic: true,
    positive: {
      manifestDigest: verified.manifestDigest,
      handoffId: verified.manifest.handoffId,
      sourceFiles: verified.sourceFiles.size,
      maintenanceEntries: verified.manifest.documentation.maintenance.length,
      packageInputs: verified.packageInputs.size,
    },
    negativeCases: negatives,
    networkRequests: 0,
  }),
);
console.log(
  `Verified the pinned Core D3 artifact and rejected ${negatives.length} controlled mutations.`,
);
