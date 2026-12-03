import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { applyContextUpdate, planContextUpdate, prepareReleasedContexts } from "./contexts.mjs";
import { assertVerifiedHandoff } from "./verification.mjs";
import {
  commandEnv,
  createProposal,
  gitText,
  privateSyncPath,
  publishProposal,
  requireSync,
  validateProposalChanges,
} from "./proposal.mjs";

const gitCommit = /^[a-f0-9]{40}$/;
const checks = [
  "candidate:verify",
  "candidate:verify-installed",
  "content:verify",
  "versions:verify",
  "changelog:verify",
  "verify",
  "search:verify",
  "test:browser",
];
let nextPort = 4370;

function runCommand(executable, args, { root, browserPort }) {
  if (executable === "npm" && process.platform === "win32") {
    const npm =
      process.env.npm_execpath ??
      join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
    requireSync(existsSync(npm), "Run Website synchronization through npm run.");
    executable = process.execPath;
    args = [npm, ...args];
  }
  return execFileSync(executable, args, {
    cwd: root,
    env: commandEnv(browserPort ? { ABGIN_TEST_PORT: String(browserPort) } : {}),
    windowsHide: true,
    maxBuffer: 8 * 1024 * 1024,
    timeout: 15 * 60 * 1000,
    stdio: ["ignore", "pipe", "pipe"],
  }).toString("utf8");
}

function prepareCheckout(siteRoot, checkout, base, hooks) {
  gitText(
    siteRoot,
    "clone",
    "--shared",
    "--no-checkout",
    "--no-tags",
    "--no-recurse-submodules",
    "--",
    siteRoot,
    checkout,
  );
  gitText(checkout, "config", "core.hooksPath", hooks);
  gitText(checkout, "checkout", "--detach", base);
  requireSync(
    gitText(checkout, "rev-parse", "HEAD") === base,
    "The isolated Website checkout is on a different base.",
  );
}

/** Build in a detached disposable checkout, with no credential environment in build commands. */
export async function synchronizeHandoff({
  siteRoot,
  verified,
  candidate,
  retainedBundles,
  releasedArchiveBase,
  releasePolicy,
  output,
  offlineStore,
  onCheck,
  observe,
  currentBase,
  run = runCommand,
}) {
  assertVerifiedHandoff(verified);
  const repository = resolve(siteRoot);
  const destination = privateSyncPath(repository, output);
  requireSync(
    typeof candidate === "string" && candidate.length > 0,
    "The approved root candidate ZIP is required.",
  );
  const base = gitText(repository, "rev-parse", "HEAD");
  requireSync(gitCommit.test(base), "Invalid Website base commit.");
  const getCurrentBase = currentBase ?? (() => gitText(repository, "rev-parse", "HEAD"));
  const checkBase = async () => {
    requireSync(
      (await getCurrentBase()) === base,
      "The accepted Website base changed. Prepare the handoff again.",
    );
  };
  await checkBase();
  const stage = mkdtempSync(join(realpathSync.native(tmpdir()), "abgin-sync-"));
  const checkout = join(stage, "checkout");
  const hooks = join(stage, "no-hooks");
  mkdirSync(hooks);
  const browserPort = nextPort++;
  try {
    prepareCheckout(repository, checkout, base, hooks);
    async function runStep(name, executable, args, browser = false) {
      try {
        const log = await run(executable, args, {
          root: checkout,
          ...(browser ? { browserPort } : {}),
        });
        await onCheck?.({ name, exit: 0, log });
      } catch (error) {
        const log = [error.stdout, error.stderr].filter(Boolean).map(String).join("\n");
        await onCheck?.({ name, exit: typeof error.status === "number" ? error.status : 1, log });
        throw new Error(`The isolated Website check failed at ${name}.`, { cause: error });
      }
    }

    await runStep("candidate:prepare", process.execPath, [
      "scripts/framework.mjs",
      "prepare",
      resolve(candidate),
    ]);
    await runStep("frozen install", "npm", [
      "ci",
      "--ignore-scripts",
      ...(offlineStore ? ["--offline", "--cache", resolve(offlineStore)] : []),
    ]);
    await prepareReleasedContexts(checkout, releasedArchiveBase, { bundles: retainedBundles });
    const plan = await planContextUpdate(checkout, verified, releasePolicy);
    if (plan.duplicate) {
      await checkBase();
      return { duplicate: true, base, handoffId: verified.manifest.handoffId };
    }
    await applyContextUpdate(checkout, verified, plan);
    validateProposalChanges(
      checkout,
      base,
      plan.contextId,
      verified.manifest.mode,
      plan.contextRoot,
    );
    for (const command of checks) {
      await runStep(command, "npm", ["run", command], command === "test:browser");
    }
    await observe?.({ checkout, plan });
    const proposal = createProposal(
      checkout,
      base,
      plan.contextId,
      verified,
      checks,
      plan.contextRoot,
    );
    await checkBase();
    return { ...publishProposal(destination, proposal), duplicate: false };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

export function writeCheckLog(directory, result) {
  const safe = result.name.replaceAll(/[^a-zA-Z0-9-]+/g, "-");
  writeFileSync(join(directory, safe + ".log"), result.log ?? "");
}
