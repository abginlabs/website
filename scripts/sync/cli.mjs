import {
  existsSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { readFrameworkLock } from "../framework.mjs";
import { coreRepository, coreRepositoryId } from "../repository-identity.mjs";
import { extractHandoffArchive } from "./archive.mjs";
import { previewDelivery } from "./delivery.mjs";
import { privateSyncPath, requireSync, sha256, WEBSITE_REPOSITORY } from "./proposal.mjs";
import {
  downloadTrustedArchive,
  handoffDownloadLimit,
  retrieveHandoffArtifact,
  validateDispatchPayload,
  validateHostedTrust,
} from "./transport.mjs";

const website = fileURLToPath(new URL("../../", import.meta.url));
const digest = /^[a-f0-9]{64}$/;
const [action, ...args] = process.argv.slice(2);
const usage = [
  "pnpm sync:receive --payload <file> --trust <file> --approval <file> --bundle <directory>",
  "pnpm sync:verify --bundle <directory> --core <reviewed-core>",
  "pnpm sync:prepare --bundle <directory> --core <reviewed-core> --out <directory>",
  "pnpm sync:dry-run --proposal <proposal.json>",
].join("\n");

function readRegular(path, maximum) {
  const stat = lstatSync(path);
  requireSync(
    stat.isFile() && stat.size <= maximum,
    "Expected a bounded regular synchronization input.",
  );
  return readFileSync(path);
}

function readObject(path) {
  return JSON.parse(readRegular(path, 256 * 1024).toString("utf8"));
}

function readTrust(path) {
  const trusted = process.env.ABGIN_SYNC_TRUST_SHA256;
  const bytes = readRegular(path, 64 * 1024);
  requireSync(
    trusted && digest.test(trusted) && sha256(bytes) === trusted,
    "The independently configured synchronization trust digest is missing or differs.",
  );
  return { bytes, trust: validateHostedTrust(JSON.parse(bytes.toString("utf8"))) };
}

function readApproved(path, trust) {
  const bytes = readRegular(path, 64 * 1024);
  requireSync(
    sha256(bytes) === trust.approvalSha256,
    "The independently approved handoff record differs.",
  );
  return bytes;
}

async function receive(values) {
  requireSync(values.payload && values.trust && values.approval && values.bundle, usage);
  const { readProductionVerifierPin } = await import("./verifier-pin.mjs");
  readProductionVerifierPin();
  const candidateLock = readFrameworkLock(join(website, "framework.lock.json"));
  requireSync(
    candidateLock.candidatePurpose === "official",
    "Website synchronization requires the independently accepted official candidate lock.",
  );
  const bundle = privateSyncPath(website, values.bundle);
  requireSync(!existsSync(bundle), "Use a new private retrieval directory.");
  const payload = validateDispatchPayload(readObject(values.payload));
  const { bytes: trustBytes, trust } = readTrust(values.trust);
  const approval = readApproved(values.approval, trust);
  const { bytes, source } = await retrieveHandoffArtifact({
    payload,
    trust,
    token: process.env.ABGIN_SYNC_CORE_READ_TOKEN,
  });
  const candidate = await downloadTrustedArchive(
    process.env.ABGIN_CANDIDATE_ARCHIVE_URL,
    candidateLock.handoffArchive.sha256,
  );
  const retained = trust.publicationSha256
    ? await downloadTrustedArchive(
        process.env.ABGIN_SYNC_RETAINED_ARCHIVE_URL,
        trust.publicationSha256,
      )
    : null;
  const stage = mkdtempSync(join(dirname(bundle), ".sync-retrieve-"));
  try {
    const write = (name, data) => writeFileSync(join(stage, name), data, { flag: "wx" });
    write("payload.json", JSON.stringify(payload));
    write("trust.json", trustBytes);
    write("approval.json", approval);
    write("source.json", JSON.stringify(source));
    write("handoff.zip", bytes);
    write("candidate.zip", candidate);
    if (retained) write("retained.zip", retained);
    renameSync(stage, bundle);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  console.log("Retrieved the authenticated Core handoff and its approved package inputs.");
}

async function withVerifiedBundle(values, useVerified) {
  requireSync(values.bundle && values.core, usage);
  const bundle = privateSyncPath(website, values.bundle);
  const { trust } = readTrust(join(bundle, "trust.json"));
  const payload = validateDispatchPayload(readObject(join(bundle, "payload.json")));
  const source = readObject(join(bundle, "source.json"));
  requireSync(
    source.repository === coreRepository &&
      source.repositoryId === String(coreRepositoryId) &&
      source.repositoryId === trust.repositoryId &&
      String(source.runId) === trust.runId &&
      source.runAttempt === trust.runAttempt &&
      String(source.artifactId) === trust.artifactId &&
      source.workflowRevision === trust.workflowRevision &&
      payload.sourceRunId === trust.runId &&
      payload.artifactReference.id === trust.artifactId &&
      payload.artifactReference.sha256 === trust.artifactSha256 &&
      payload.manifestDigest === trust.manifestDigest,
    "The retrieved Core evidence differs from the independently pinned run and artifact.",
  );
  const stage = mkdtempSync(join(dirname(bundle), ".sync-verify-"));
  try {
    const { verifyIncomingHandoff } = await import("./verification.mjs");
    const { directory } = await extractHandoffArchive(
      readRegular(join(bundle, "handoff.zip"), handoffDownloadLimit),
      join(stage, "handoff"),
      {
        artifactSha256: trust.artifactSha256,
        manifestDigest: trust.manifestDigest,
      },
    );
    const candidate = join(bundle, "candidate.zip");
    const verified = await verifyIncomingHandoff({
      directory,
      payload,
      source,
      coreRepository: resolve(values.core),
      authorization: {
        approvalBytes: readApproved(join(bundle, "approval.json"), trust),
        approvalId: trust.approvalId,
        approvalSha256: trust.approvalSha256,
        manifestDigest: trust.manifestDigest,
        ...(trust.publicationSha256 ? { publicationSha256: trust.publicationSha256 } : {}),
      },
      candidate,
      ...(trust.publicationSha256 ? { retained: join(bundle, "retained.zip") } : {}),
    });
    await useVerified({ candidate, verified });
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

async function checkHostedBase(proposal) {
  const token = process.env.ABGIN_SYNC_WEBSITE_READ_TOKEN;
  requireSync(token, "A Website read credential is required to recheck the hosted proposal base.");
  const response = await fetch(
    "https://api.github.com/repos/" + WEBSITE_REPOSITORY + "/git/ref/heads/main",
    {
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2026-03-10",
      },
    },
  );
  requireSync(response.ok, "Unable to recheck the current Website base.");
  const branch = await response.json();
  requireSync(
    branch.object?.sha === proposal.base,
    "The remote Website base changed. Prepare a new proposal.",
  );
}

async function main() {
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage);
    return;
  }
  const { values } = parseArgs({
    args,
    options: {
      payload: { type: "string" },
      trust: { type: "string" },
      approval: { type: "string" },
      bundle: { type: "string" },
      core: { type: "string" },
      out: { type: "string" },
      proposal: { type: "string" },
    },
  });
  switch (action) {
    case "receive":
      await receive(values);
      break;
    case "verify":
      await withVerifiedBundle(values, ({ verified }) => {
        console.log(
          JSON.stringify({
            handoffId: verified.manifest.handoffId,
            manifestDigest: verified.manifestDigest,
          }),
        );
      });
      break;
    case "prepare":
      requireSync(values.out, usage);
      await withVerifiedBundle(values, async ({ verified, candidate }) => {
        const { synchronizeHandoff } = await import("./synchronize.mjs");
        const result = await synchronizeHandoff({
          siteRoot: website,
          candidate,
          verified,
          output: privateSyncPath(website, values.out),
          releasedArchiveBase: process.env.ABGIN_RELEASED_ARCHIVE_BASE_URL,
          onCheck: ({ name, exit }) => console.log(`${name} ${exit === 0 ? "passed" : "failed"}.`),
        });
        console.log(JSON.stringify(result));
      });
      break;
    case "dry-run":
      requireSync(values.proposal, usage);
      console.log(JSON.stringify(previewDelivery(readObject(values.proposal)), null, 2));
      break;
    case "check-base":
      requireSync(values.proposal, usage);
      await checkHostedBase(readObject(values.proposal));
      break;
    case "reviewed-verifier-revision": {
      const { readProductionVerifierPin } = await import("./verifier-pin.mjs");
      const pin = readProductionVerifierPin();
      const lock = readFrameworkLock();
      requireSync(
        lock.candidatePurpose === "official",
        "Website synchronization requires the independently accepted official candidate lock.",
      );
      console.log(pin.revision);
      break;
    }
    default:
      throw new Error(usage);
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Website synchronization failed.");
  process.exitCode = 1;
}
