import { deepStrictEqual } from "node:assert/strict";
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
import { websiteRepository, websiteRepositoryId } from "../repository-identity.mjs";
import { extractHandoffArchive } from "./archive.mjs";
import { deliverPrivateProposal, previewDelivery } from "./delivery.mjs";
import { mintInstallationToken } from "./github-app-auth.mjs";
import {
  downloadCandidate,
  downloadRetained,
  projectPrivateHandoff,
  readAppToken,
  readProtectedRecord,
  readStagedRetained,
  receivePrivateHandoff,
  validatePrivateTrust,
} from "./hosted-inputs.mjs";
import { describePrivateArtifact, storePrivateArtifact } from "./private-artifacts.mjs";
import { validatePrivateDispatchPayload } from "./private-dispatch.mjs";
import {
  archivePreparedProposal,
  authorizePrivateProposal,
  inspectPrivateProposal,
} from "./proposal-archive.mjs";
import { privateSyncPath, requireSync, sha256, WEBSITE_REPOSITORY } from "./proposal.mjs";
import { handoffDownloadLimit } from "./transport.mjs";

const website = fileURLToPath(new URL("../../", import.meta.url));
const [action, ...args] = process.argv.slice(2);
const usage = [
  "npm run sync:receive -- --payload <file> --trust <file> --approval <file> --bundle <directory>",
  "npm run sync:verify -- --bundle <directory> --core <reviewed-core>",
  "npm run sync:prepare -- --bundle <directory> --core <reviewed-core> --out <directory>",
  "npm run sync:dry-run -- --proposal <proposal.json>",
  "node scripts/sync/cli.mjs store-proposal --proposal <directory> --out <new reference.json>",
  "node scripts/sync/cli.mjs review-proposal --asset-id <ID> --out <new delivery.json>",
  "node scripts/sync/cli.mjs deliver --approval <protected delivery.json>",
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
  const bytes = readRegular(path, 64 * 1024);
  return {
    bytes,
    trust: validatePrivateTrust(readProtectedRecord(bytes, process.env.ABGIN_SYNC_TRUST_SHA256)),
  };
}

function readApproved(path, trust) {
  const bytes = readRegular(path, 64 * 1024);
  requireSync(
    sha256(bytes) === trust.payload.provenance.approvalSha256,
    "The independently approved handoff record differs.",
  );
  return bytes;
}

function writeBundle(bundle, files, retained) {
  requireSync(!existsSync(bundle), "Use a new private retrieval directory.");
  const stage = mkdtempSync(join(dirname(bundle), ".sync-retrieve-"));
  try {
    for (const [file, bytes] of [
      ...files,
      ...[...retained].map(([digest, bytes]) => [digest + ".zip", bytes]),
    ]) {
      writeFileSync(join(stage, file), bytes, { flag: "wx", mode: 0o600 });
    }
    renameSync(stage, bundle);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

async function siteInputs(token) {
  const candidate = await downloadCandidate({
    root: website,
    reference: JSON.parse(process.env.ABGIN_CANDIDATE_REFERENCE_JSON || "null"),
    token,
  });
  const retained = await downloadRetained({
    root: website,
    references: JSON.parse(process.env.ABGIN_RETAINED_REFERENCES_JSON || "{}"),
    token,
  });
  return { candidate, retained };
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
  const payload = validatePrivateDispatchPayload(readObject(values.payload));
  const { bytes: trustBytes, trust } = readTrust(values.trust);
  const approval = readApproved(values.approval, trust);
  const { token: coreToken } = await readAppToken("coreRead");
  const { token: artifactToken } = await readAppToken("artifactRead");
  const { bytes, source } = await receivePrivateHandoff({
    input: payload,
    trust,
    approvalBytes: approval,
    coreToken,
    artifactToken,
  });
  const { candidate, retained } = await siteInputs(artifactToken);
  requireSync(
    !trust.publicationSha256 || retained.has(trust.publicationSha256),
    "The approved retained publication is absent from the Website context.",
  );
  writeBundle(
    bundle,
    [
      ["payload.json", JSON.stringify(payload)],
      ["trust.json", trustBytes],
      ["approval.json", approval],
      ["source.json", JSON.stringify(source)],
      ["handoff.zip", bytes],
      ["candidate.zip", candidate],
    ],
    retained,
  );
  console.log("Retrieved the authenticated private Core handoff and accepted Website packages.");
}

async function withVerifiedBundle(values, useVerified) {
  requireSync(values.bundle && values.core, usage);
  const bundle = privateSyncPath(website, values.bundle);
  const { trust } = readTrust(join(bundle, "trust.json"));
  const payload = validatePrivateDispatchPayload(readObject(join(bundle, "payload.json")));
  deepStrictEqual(
    payload,
    trust.payload,
    "The staged private handoff differs from its protected authorization.",
  );
  const source = readObject(join(bundle, "source.json"));
  const { provenance, artifactReference } = payload;
  requireSync(
    source.repository === provenance.sourceRepository &&
      source.repositoryId === String(provenance.sourceRepositoryId) &&
      source.runId === provenance.sourceRunId &&
      source.runAttempt === provenance.sourceRunAttempt &&
      source.artifactId === String(artifactReference.assetId) &&
      source.workflowRevision === provenance.workflowRevision,
    "The retrieved Core evidence differs from the independently pinned run and artifact.",
  );
  const stage = mkdtempSync(join(dirname(bundle), ".sync-verify-"));
  try {
    const { verifyIncomingHandoff } = await import("./verification.mjs");
    const { directory } = await extractHandoffArchive(
      readRegular(join(bundle, "handoff.zip"), handoffDownloadLimit),
      join(stage, "handoff"),
      {
        artifactSha256: artifactReference.sha256,
        manifestDigest: payload.manifestDigest,
      },
    );
    const candidate = join(bundle, "candidate.zip");
    const verified = await verifyIncomingHandoff({
      directory,
      payload: projectPrivateHandoff(payload),
      source,
      coreRepository: resolve(values.core),
      authorization: {
        approvalBytes: readApproved(join(bundle, "approval.json"), trust),
        approvalId: provenance.approvalId,
        approvalSha256: provenance.approvalSha256,
        manifestDigest: payload.manifestDigest,
        ...(trust.publicationSha256 ? { publicationSha256: trust.publicationSha256 } : {}),
      },
      candidate,
      ...(trust.publicationSha256
        ? { retained: join(bundle, trust.publicationSha256 + ".zip") }
        : {}),
    });
    requireSync(
      verified.manifest.intendedVersionContext === artifactReference.contextId,
      "The verified handoff targets a different private storage context.",
    );
    await useVerified({ candidate, verified, bundle });
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function positiveNumber(value, label) {
  requireSync(
    typeof value === "string" && /^[1-9][0-9]*$/.test(value) && Number.isSafeInteger(Number(value)),
    label + " must be a positive GitHub ID.",
  );
  return Number(value);
}

async function storeProposal(values) {
  requireSync(values.proposal && values.out && process.env.ABGIN_SYNC_ENABLED === "true", usage);
  const directory = privateSyncPath(website, values.proposal);
  const output = privateSyncPath(website, values.out);
  requireSync(!existsSync(output), "Use a new private proposal reference file.");
  const releaseId = positiveNumber(
    process.env.ABGIN_ARTIFACTS_RELEASE_ID,
    "The private storage release",
  );
  const { bytes, preparation } = archivePreparedProposal(website, directory, {
    runId: process.env.GITHUB_RUN_ID,
    runAttempt: positiveNumber(process.env.GITHUB_RUN_ATTEMPT, "The Website run attempt"),
    workflowRevision: process.env.GITHUB_WORKFLOW_SHA,
  });
  const { token } = await mintInstallationToken({
    purpose: "artifactWrite",
    privateKey: process.env.ABGIN_ARTIFACT_WRITER_PRIVATE_KEY,
  });
  const reference = await storePrivateArtifact({
    token,
    releaseId,
    scope: {
      kind: "proposal",
      sourceRepository: websiteRepository,
      sourceRepositoryId: websiteRepositoryId,
      runId: preparation.runId,
      runAttempt: preparation.runAttempt,
      contextId: preparation.contextId,
    },
    bytes,
  });
  writeFileSync(output, JSON.stringify(reference, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  console.log(
    `Retained private proposal asset ${reference.assetId} on release ${reference.releaseId}.`,
  );
}

async function reviewProposal(values) {
  requireSync(values["asset-id"] && values.out, usage);
  const output = privateSyncPath(website, values.out);
  requireSync(!existsSync(output), "Use a new private approval file.");
  const { token } = await readAppToken("artifactRead");
  const reference = await describePrivateArtifact({
    token,
    releaseId: positiveNumber(
      process.env.ABGIN_ARTIFACTS_RELEASE_ID,
      "The private storage release",
    ),
    assetId: positiveNumber(values["asset-id"], "The private proposal asset"),
  });
  const { proposal, preparation } = await inspectPrivateProposal({
    root: website,
    reference,
    artifactToken: token,
    websiteReadToken: process.env.ABGIN_SYNC_WEBSITE_READ_TOKEN,
  });
  const bytes = Buffer.from(
    JSON.stringify(
      {
        schemaVersion: 1,
        proposalDigest: proposal.proposalDigest,
        artifactReference: reference,
        workflowRevision: preparation.workflowRevision,
      },
      null,
      2,
    ) + "\n",
  );
  writeFileSync(output, bytes, { flag: "wx", mode: 0o600 });
  console.log(
    JSON.stringify({
      status: "independent approval pending",
      sha256: sha256(bytes),
      proposalDigest: proposal.proposalDigest,
      context: proposal.context,
      base: proposal.base,
      tree: proposal.tree,
      changes: proposal.changes.length,
      preparationRun: preparation.runId,
      runAttempt: preparation.runAttempt,
    }),
  );
}

async function deliverProposal(values) {
  requireSync(
    values.approval && process.env.ABGIN_SYNC_DELIVERY_ENABLED === "true",
    "The protected Website delivery operation is disabled.",
  );
  const { token: artifactToken } = await readAppToken("artifactRead");
  const proposal = await authorizePrivateProposal({
    root: website,
    approvalBytes: readRegular(values.approval, 64 * 1024),
    approvalSha256: process.env.ABGIN_SYNC_DELIVERY_SHA256,
    artifactToken,
    websiteReadToken: process.env.ABGIN_SYNC_WEBSITE_READ_TOKEN,
  });
  const { token } = await mintInstallationToken({
    purpose: "websiteDelivery",
    privateKey: process.env.ABGIN_WEBSITE_BOT_PRIVATE_KEY,
  });
  console.log(JSON.stringify(await deliverPrivateProposal(proposal, { token })));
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
      "asset-id": { type: "string" },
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
      await withVerifiedBundle(values, async ({ verified, candidate, bundle }) => {
        const { synchronizeHandoff } = await import("./synchronize.mjs");
        const result = await synchronizeHandoff({
          siteRoot: website,
          candidate,
          verified,
          output: privateSyncPath(website, values.out),
          retainedBundles: readStagedRetained(website, bundle),
          onCheck: ({ name, exit }) => console.log(`${name} ${exit === 0 ? "passed" : "failed"}.`),
        });
        console.log(
          result.duplicate
            ? "This exact handoff is already applied."
            : "Prepared a verified private Website proposal.",
        );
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
    case "store-proposal":
      await storeProposal(values);
      break;
    case "review-proposal":
      await reviewProposal(values);
      break;
    case "deliver":
      await deliverProposal(values);
      break;
    case "site-inputs": {
      requireSync(values.bundle, usage);
      const { token } = await readAppToken("artifactRead");
      const { candidate, retained } = await siteInputs(token);
      writeBundle(
        privateSyncPath(website, values.bundle),
        [["candidate.zip", candidate]],
        retained,
      );
      break;
    }
    case "prepare-retained": {
      requireSync(values.bundle, usage);
      const bundle = privateSyncPath(website, values.bundle);
      const { prepareReleasedContexts } = await import("./released-packages.mjs");
      await prepareReleasedContexts(website, undefined, {
        bundles: readStagedRetained(website, bundle),
      });
      break;
    }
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
