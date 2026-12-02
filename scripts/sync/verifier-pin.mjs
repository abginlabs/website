import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { gitObjectId, isObjectId } from "../content-source.mjs";
import {
  coreInitialCommit,
  coreRepository,
  coreRepositoryId,
  isOfficialCoreOrigin,
} from "../repository-identity.mjs";

export const coreVerifierFiles = Object.freeze([
  "docs/website-handoff/handoff-schema.json",
  "tools/documentation-inventory.ts",
  "tools/package-tarball.ts",
  "tools/website-handoff/approval.ts",
  "tools/website-handoff/artifact.ts",
  "tools/website-handoff/contract.ts",
  "tools/website-handoff/dispatch.ts",
  "tools/website-handoff/maintenance-scope.ts",
  "tools/website-handoff/packages.ts",
  "tools/website-handoff/release.ts",
  "tools/website-handoff/retained-publication.ts",
  "tools/website-handoff/source.ts",
  "tools/website-handoff/source-compatibility.ts",
  "tools/website-handoff/source-proof.ts",
]);
const pinPath = new URL("../../contracts/core-verifier.json", import.meta.url);
const digestPattern = /^[a-f0-9]{64}$/;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

export function officialCoreReader(repository) {
  const systemNames =
    /^(?:PATH|PATHEXT|SYSTEMROOT|WINDIR|TMP|TEMP|TMPDIR|LANG|LC_ALL|HOME|USERPROFILE)$/i;
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => systemNames.test(name)),
  );
  env.GIT_NO_LAZY_FETCH = "1";
  env.GIT_TERMINAL_PROMPT = "0";
  const git = (args, input) => {
    try {
      return execFileSync(
        "git",
        ["--no-optional-locks", "--no-replace-objects", "-C", resolve(repository), ...args],
        {
          env,
          input,
          windowsHide: true,
          timeout: 15_000,
          maxBuffer: 16 * 1024 * 1024,
          stdio: [input ? "pipe" : "ignore", "pipe", "ignore"],
        },
      );
    } catch (error) {
      throw new Error("Cannot read the requested immutable Core Git objects.", { cause: error });
    }
  };
  if (
    !isOfficialCoreOrigin(
      git(["config", "--local", "--get", "remote.origin.url"]).toString().trim(),
    )
  ) {
    throw new Error("The Core verifier repository has an unexpected origin.");
  }
  return git;
}

export function readExactCoreTree(git, revision) {
  if (!isObjectId(revision)) throw new Error("An exact immutable Core revision is required.");
  const commit = git(["cat-file", "commit", revision]);
  const tree = /^tree ([a-f0-9]{40})\n/.exec(commit.toString("utf8"))?.[1];
  if (!tree || gitObjectId("commit", commit) !== revision) {
    throw new Error("The Core commit identity is invalid.");
  }
  return tree;
}

export function validateVerifierPin(pin, purpose) {
  if (
    pin?.schemaVersion !== 1 ||
    pin.repository !== coreRepository ||
    pin.repositoryId !== coreRepositoryId ||
    pin.purpose !== purpose
  ) {
    throw new Error(
      "The verifier pin must identify the official Core repository and review purpose.",
    );
  }
  if (pin.status === "pending") {
    throw new Error("The independently reviewed Core verifier revision has not been pinned.");
  }
  if (
    pin.status !== "pinned" ||
    !isObjectId(pin.revision) ||
    !isObjectId(pin.tree) ||
    !pin.files ||
    typeof pin.files !== "object" ||
    Object.keys(pin.files).length !== coreVerifierFiles.length ||
    coreVerifierFiles.some((file) => !digestPattern.test(pin.files[file] ?? ""))
  ) {
    throw new Error("The Core verifier pin must cover the exact reviewed verifier file closure.");
  }
  return pin;
}

export function readProductionVerifierPin() {
  return validateVerifierPin(JSON.parse(readFileSync(pinPath, "utf8")), "official");
}

function verifierBlobs(git, revision) {
  const tree = git(["ls-tree", "-z", revision, "--", ...coreVerifierFiles]).toString("utf8");
  const objects = new Map(
    tree
      .split("\0")
      .slice(0, -1)
      .map((entry) => /^100644 blob ([a-f0-9]{40})\t(.+)$/.exec(entry))
      .filter(Boolean)
      .map(([, object, file]) => [file, object]),
  );
  const ids = coreVerifierFiles.map((file) => {
    const object = objects.get(file);
    if (!object) {
      throw new Error(`The reviewed Core verifier input is not a regular file: ${file}.`);
    }
    return object;
  });
  const batch = git(["cat-file", "--batch"], Buffer.from(ids.join("\n") + "\n"));
  let cursor = 0;
  const files = coreVerifierFiles.map((file, index) => {
    const object = ids[index];
    const end = batch.indexOf(10, cursor);
    const header = /^([a-f0-9]{40}) blob (\d+)$/.exec(batch.toString("ascii", cursor, end));
    if (!header || header[1] !== object) {
      throw new Error(`The reviewed Core verifier blob is missing at ${file}.`);
    }
    const next = end + Number(header[2]) + 1;
    const bytes = batch.subarray(end + 1, next);
    if (batch[next] !== 10 || gitObjectId("blob", bytes) !== object) {
      throw new Error(`The committed Core verifier bytes differ at ${file}.`);
    }
    cursor = next + 1;
    return [file, bytes];
  });
  if (cursor !== batch.length)
    throw new Error("The Core verifier object batch has unexpected data.");
  return files;
}

export function readPinnedVerifierFiles(repository, pin) {
  const git = officialCoreReader(repository);
  if (readExactCoreTree(git, pin.revision) !== pin.tree) {
    throw new Error("The Core verifier commit identifies a different tree.");
  }
  const blobs = verifierBlobs(git, pin.revision);
  for (const [file, bytes] of blobs) {
    if (sha256(bytes) !== pin.files[file]) {
      throw new Error(`The reviewed Core verifier input changed at ${file}.`);
    }
  }
  return blobs;
}

export function generateVerifierPin(repository, revision, purpose) {
  if (purpose !== "official" && purpose !== "rehearsal") {
    throw new Error("Choose official or rehearsal for the verifier purpose.");
  }
  const git = officialCoreReader(repository);
  const tree = readExactCoreTree(git, revision);
  if (purpose === "official") git(["merge-base", "--is-ancestor", coreInitialCommit, revision]);
  const files = Object.fromEntries(
    verifierBlobs(git, revision).map(([file, bytes]) => [file, sha256(bytes)]),
  );
  return {
    schemaVersion: 1,
    repository: coreRepository,
    repositoryId: coreRepositoryId,
    purpose,
    status: "pinned",
    revision,
    tree,
    files,
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const { values } = parseArgs({
    options: {
      core: { type: "string" },
      revision: { type: "string" },
      mode: { type: "string" },
      out: { type: "string" },
    },
  });
  if (!values.core || !values.revision || !values.mode || !values.out) {
    throw new Error(
      "Pass --core <checkout> --revision <SHA> --mode <official|rehearsal> --out <new JSON file>.",
    );
  }
  const pin = generateVerifierPin(values.core, values.revision, values.mode);
  writeFileSync(values.out, JSON.stringify(pin, null, 2) + "\n", { flag: "wx" });
}
