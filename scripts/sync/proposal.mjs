import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { tmpdir } from "node:os";
import {
  coreRepository,
  websiteRepository as WEBSITE_REPOSITORY,
} from "../repository-identity.mjs";

export { WEBSITE_REPOSITORY };
const hash = /^[a-f0-9]{64}$/;
const oid = /^[a-f0-9]{40}$/;
const contextPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const prepared = new WeakMap();

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

export function requireSync(condition, message) {
  if (!condition) throw new Error(message);
}

export function privateSyncPath(repository, path) {
  const root = realpathSync.native(repository);
  const requested = resolve(path);
  const folder = existsSync(requested)
    ? realpathSync.native(requested)
    : join(realpathSync.native(dirname(requested)), basename(requested));
  const scoped = (parent, child) => relative(parent, child).replaceAll("\\", "/");
  const relativePath = scoped(root, folder);
  const requestedPath = scoped(resolve(repository), requested);
  const inReview = (value) => value.startsWith(".review/");
  const outside = (value) => value.startsWith("../") || /^[a-zA-Z]:\//.test(value);
  requireSync(
    (inReview(requestedPath) && inReview(relativePath)) ||
      (outside(requestedPath) && (outside(relativePath) || inReview(relativePath))),
    "Use a private synchronization directory outside public Website paths.",
  );
  return folder;
}

export function commandEnv(extra = {}) {
  const keys = [
    "PATH",
    "Path",
    "SystemRoot",
    "WINDIR",
    "ComSpec",
    "PATHEXT",
    "HOME",
    "USERPROFILE",
    "APPDATA",
    "LOCALAPPDATA",
    "TMP",
    "TEMP",
    "TMPDIR",
    "CI",
    "PLAYWRIGHT_BROWSERS_PATH",
    "ABGIN_TEST_BROWSERS",
    "ABGIN_TEST_PORT",
    "pnpm_config_verify_deps_before_run",
    "XDG_CACHE_HOME",
    "XDG_CONFIG_HOME",
  ];
  return {
    ...Object.fromEntries(
      keys.flatMap((name) => {
        const value = process.env[name];
        return value ? [[name, value]] : [];
      }),
    ),
    ASTRO_TELEMETRY_DISABLED: "1",
    GIT_OPTIONAL_LOCKS: "0",
    ...extra,
  };
}

export function gitBytes(root, args, input) {
  return execFileSync("git", ["--no-replace-objects", "-c", "core.fsmonitor=false", ...args], {
    cwd: root,
    env: commandEnv(),
    input,
    maxBuffer: 96 * 1024 * 1024,
    windowsHide: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
}

export function gitText(root, ...args) {
  return gitBytes(root, args).toString("utf8").trim();
}

export function proposalBranch(context, handoffId) {
  requireSync(
    typeof context === "string" && context.length <= 64 && contextPattern.test(context),
    "Invalid proposal context.",
  );
  requireSync(
    typeof handoffId === "string" && hash.test(handoffId),
    "Invalid proposal handoff ID.",
  );
  return `sync/${context}/${handoffId}`;
}

function allowedChange(path, contextRoot, mode) {
  if (path === "handoff-receipts.json") return true;
  if (mode === "release" && path === "documentation-versions.json") return true;
  const root = contextRoot === "." ? "" : contextRoot + "/";
  return (
    path === root + "framework.lock.json" ||
    (path.startsWith(root + "content-snapshot/") &&
      path
        .slice((root + "content-snapshot/").length)
        .split("/")
        .every((part) => /^[a-zA-Z0-9_+-][a-zA-Z0-9_.+-]*$/.test(part)))
  );
}

function changePaths(root, base) {
  const tracked = gitBytes(root, ["diff", "--name-only", "--no-renames", "-z", base]).toString(
    "utf8",
  );
  const added = gitBytes(root, ["ls-files", "--others", "--exclude-standard", "-z"]).toString(
    "utf8",
  );
  return [...new Set((tracked + added).split("\0").filter(Boolean))].sort();
}

function proposalPatch(root, base) {
  return gitBytes(root, [
    "diff",
    "--cached",
    "--binary",
    "--full-index",
    "--no-ext-diff",
    "--no-textconv",
    "--no-renames",
    "--src-prefix=a/",
    "--dst-prefix=b/",
    base,
  ]);
}

export function reconstructProposal(root, proposal, patch) {
  const { proposalDigest, ...fields } = proposal;
  requireSync(
    proposal.schemaVersion === 1 &&
      proposal.repository === WEBSITE_REPOSITORY &&
      proposal.baseBranch === "main" &&
      proposal.mode === "documentation" &&
      oid.test(proposal.base) &&
      oid.test(proposal.tree) &&
      sha256(JSON.stringify(fields)) === proposalDigest &&
      sha256(patch) === proposal.patchSha256 &&
      proposal.branch === proposalBranch(proposal.context, proposal.handoffId),
    "The exported Website proposal identity or patch differs.",
  );
  const registry = JSON.parse(
    gitText(root, "show", proposal.base + ":documentation-versions.json"),
  );
  const contextRoot = registry.versions.find(({ id }) => id === proposal.context)?.root;
  requireSync(
    contextRoot === "." || contextRoot === "documentation-contexts/" + proposal.context,
    "The proposal context is absent from its approved Website base.",
  );
  requireSync(
    Array.isArray(proposal.changes) &&
      proposal.changes.length > 0 &&
      proposal.changes.length <= 2048,
    "The proposal changes are missing or exceed their limit.",
  );
  const paths = proposal.changes.map(({ path }) => path);
  requireSync(
    JSON.stringify(paths) === JSON.stringify([...new Set(paths)].sort()) &&
      paths.every(
        (path) => typeof path === "string" && allowedChange(path, contextRoot, "documentation"),
      ),
    "The proposal changes include an unauthorized Website path.",
  );
  const stage = mkdtempSync(join(realpathSync.native(tmpdir()), "abgin-proposal-index-"));
  try {
    // The patch applies to a clean index with read-only access to the base objects.
    gitText(stage, "init", "--quiet");
    const objects = gitText(root, "rev-parse", "--path-format=absolute", "--git-path", "objects");
    requireSync(!/[\r\n]/.test(objects), "The Website Git object directory is invalid.");
    writeFileSync(join(stage, ".git/objects/info/alternates"), objects + "\n", { flag: "wx" });
    gitText(stage, "read-tree", proposal.base + "^{commit}");
    gitBytes(stage, ["apply", "--cached", "--whitespace=nowarn", "-"], patch);
    const actualPaths = gitBytes(stage, [
      "diff",
      "--cached",
      "--name-only",
      "--no-renames",
      "-z",
      proposal.base,
    ])
      .toString("utf8")
      .split("\0")
      .filter(Boolean)
      .sort();
    requireSync(
      JSON.stringify(actualPaths) === JSON.stringify(paths),
      "The proposal patch changes paths outside its exact file manifest.",
    );
    const contents = new Map();
    for (const change of proposal.changes) {
      const { path, sha256: expected, bytes: size } = change;
      const prior = gitText(stage, "ls-tree", proposal.base, "--", path);
      requireSync(
        !prior || /^100644 blob [a-f0-9]{40}\t/.test(prior),
        "The approved base contains a nonregular proposed file.",
      );
      const entry = gitText(stage, "ls-files", "--stage", "--", path);
      if (expected === null) {
        requireSync(
          prior && !entry && size === 0,
          "The proposal deletion does not match the approved base.",
        );
      } else {
        requireSync(
          hash.test(expected) && /^100644 [a-f0-9]{40} 0\t/.test(entry),
          "The proposal contains a nonregular file or invalid digest.",
        );
        const content = gitBytes(stage, ["show", ":" + path]);
        requireSync(
          content.length === size && sha256(content) === expected,
          "The proposal file bytes differ from the approved digest.",
        );
        contents.set(path, content);
      }
    }
    requireSync(
      gitText(stage, "write-tree") === proposal.tree &&
        proposalPatch(stage, proposal.base).equals(patch),
      "The proposed tree or canonical patch differs from the approved Website base.",
    );
    prepared.set(proposal, { contents, patch });
    return proposal;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

export function validateProposalChanges(
  root,
  base,
  context,
  mode,
  contextRoot = context === "candidate" ? "." : `documentation-contexts/${context}`,
) {
  requireSync(
    contextPattern.test(context) &&
      (contextRoot === "." || contextRoot === "documentation-contexts/" + context),
    "Invalid Website proposal root.",
  );
  requireSync(
    mode !== "release" || contextRoot !== ".",
    "A release proposal must register a separate context.",
  );
  const paths = changePaths(root, base);
  requireSync(paths.length > 0, "The proposed handoff made no reviewable changes.");
  for (const path of paths) {
    requireSync(allowedChange(path, contextRoot, mode), `Unexpected Website change at ${path}.`);
    const stat = lstatSync(join(root, path), { throwIfNoEntry: false });
    requireSync(!stat || stat.isFile(), `Nonregular Website file at ${path}.`);
  }
  return paths;
}

function description(manifest, info) {
  const previous = manifest.documentation.previous?.revision ?? "New context";
  const lines = [
    `## ${info.title}`,
    "",
    `Context \`${info.context}\` uses Abgin \`${manifest.frameworkVersion}\`.`,
    `Documentation advances from \`${previous}\` to \`${manifest.documentation.proposed.revision}\`.`,
    manifest.mode === "documentation"
      ? "The verified package identities and publication metadata are preserved."
      : "This proposal adds a separately verified release context and its exact package references.",
    "",
    "### Reviewed sources",
    "",
    ...manifest.documentation.changedPaths.map((path) => "- `" + path + "`"),
    "",
    "### Verification",
    "",
    ...info.checks.map((check) => "- `" + check + "` passed."),
    "",
    `Handoff \`${manifest.handoffId}\``,
  ];
  if (info.source) {
    lines.push(
      "",
      `[Core preparation run](https://github.com/${coreRepository}/actions/runs/${info.source.runId}/attempts/${info.source.runAttempt})`,
    );
  }
  if (manifest.mode === "release")
    lines.push("", "Release verification used controlled fixture evidence.");
  return lines.join("\n") + "\n";
}

export function createProposal(root, base, context, verified, checks, contextRoot) {
  const { manifest, manifestDigest } = verified;
  requireSync(oid.test(base) && hash.test(manifestDigest), "Invalid verified proposal identities.");
  const branch = proposalBranch(context, manifest.handoffId);
  const paths = validateProposalChanges(root, base, context, manifest.mode, contextRoot);
  gitBytes(
    root,
    ["add", "-A", "--pathspec-from-file=-", "--pathspec-file-nul"],
    Buffer.from(paths.join("\0") + "\0"),
  );
  const stagedPaths = gitBytes(root, [
    "diff",
    "--cached",
    "--name-only",
    "--no-renames",
    "-z",
    base,
  ])
    .toString("utf8")
    .split("\0")
    .filter(Boolean)
    .sort();
  requireSync(
    JSON.stringify(stagedPaths) === JSON.stringify(paths),
    "The proposed tree contains unexpected staged Website files.",
  );
  const tree = gitText(root, "write-tree");
  const contents = new Map();
  const changes = paths.map((path) => {
    const entry = gitText(root, "ls-files", "--stage", "--", path);
    if (!entry) return { path, sha256: null, bytes: 0 };
    requireSync(/^100644 [a-f0-9]{40} 0\t/.test(entry), `Unexpected Git mode at ${path}.`);
    const bytes = gitBytes(root, ["show", ":" + path]);
    contents.set(path, bytes);
    return { path, sha256: sha256(bytes), bytes: bytes.length };
  });
  const patch = proposalPatch(root, base);
  const title =
    manifest.mode === "documentation"
      ? "Documentation-only update for " + context
      : "Framework release update for " + context;
  const metadata = {
    schemaVersion: 1,
    repository: WEBSITE_REPOSITORY,
    base,
    baseBranch: "main",
    tree,
    branch,
    context,
    handoffId: manifest.handoffId,
    manifestDigest,
    mode: manifest.mode,
    frameworkVersion: manifest.frameworkVersion,
    packageRevision: manifest.packageSource.revision,
    previousDocumentation: manifest.documentation.previous?.revision ?? null,
    documentationRevision: manifest.documentation.proposed.revision,
    synthetic: manifest.mode === "release" || verified.synthetic === true,
    checks: [...checks],
    changes,
    patchSha256: sha256(patch),
    title,
  };
  const body = description(manifest, { title, context, checks, source: verified.source });
  const proposal = {
    ...metadata,
    body,
    proposalDigest: sha256(JSON.stringify({ ...metadata, body })),
  };
  prepared.set(proposal, { contents, patch });
  return proposal;
}

export function proposalContent(proposal) {
  const content = prepared.get(proposal);
  requireSync(content, "Delivery requires a proposal verified during this run.");
  const { proposalDigest, ...fields } = proposal;
  requireSync(
    sha256(JSON.stringify(fields)) === proposalDigest,
    "The prepared proposal identity changed.",
  );
  return content;
}

function reuseProposal(destination, proposal, patch) {
  const existing = JSON.parse(readFileSync(join(destination, "proposal.json"), "utf8"));
  requireSync(
    existing.proposalDigest === proposal.proposalDigest &&
      JSON.stringify(existing) === JSON.stringify(proposal) &&
      readFileSync(join(destination, "changes.patch")).equals(patch),
    "The proposal destination contains a different update.",
  );
  return { proposal, reused: true, directory: destination };
}

export function publishProposal(output, proposal) {
  const destination = resolve(output);
  const { patch } = proposalContent(proposal);
  if (existsSync(destination)) return reuseProposal(destination, proposal, patch);
  const stage = mkdtempSync(join(dirname(destination), ".website-proposal-"));
  try {
    writeFileSync(join(stage, "proposal.json"), JSON.stringify(proposal, null, 2) + "\n", {
      flag: "wx",
    });
    writeFileSync(join(stage, "changes.patch"), patch, { flag: "wx" });
    writeFileSync(join(stage, "pull-request.md"), proposal.body, { flag: "wx" });
    try {
      renameSync(stage, destination);
    } catch (error) {
      if (!existsSync(destination)) throw error;
      return reuseProposal(destination, proposal, patch);
    }
    return { proposal, reused: false, directory: destination };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
