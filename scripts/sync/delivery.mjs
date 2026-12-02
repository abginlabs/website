import { websiteOwner } from "../repository-identity.mjs";
import {
  proposalBranch,
  proposalContent,
  requireSync,
  sha256,
  WEBSITE_REPOSITORY,
} from "./proposal.mjs";

const api = "https://api.github.com/repos/" + WEBSITE_REPOSITORY;
const oid = /^[a-f0-9]{40}$/;

function request(method, path, body) {
  return {
    method,
    url: api + path,
    headers: {
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2026-03-10",
    },
    ...(body === undefined ? {} : { body }),
  };
}

function verifyIdentity(proposal) {
  const { proposalDigest, ...identity } = proposal;
  requireSync(
    proposal.repository === WEBSITE_REPOSITORY &&
      proposal.baseBranch === "main" &&
      oid.test(proposal.base) &&
      oid.test(proposal.tree) &&
      proposal.branch === proposalBranch(proposal.context, proposal.handoffId) &&
      sha256(JSON.stringify(identity)) === proposalDigest,
    "Invalid proposal delivery identity.",
  );
}

function pullRequest(proposal) {
  return request("POST", "/pulls", {
    title: proposal.title,
    body: proposal.body,
    head: proposal.branch,
    base: proposal.baseBranch,
    draft: true,
    maintainer_can_modify: false,
  });
}

export function previewDelivery(proposal) {
  verifyIdentity(proposal);
  return {
    delivered: false,
    branch: proposal.branch,
    expectedBase: proposal.base,
    baseLookup: request("GET", "/git/ref/heads/main"),
    branchLookup: request("GET", "/git/ref/heads/" + proposal.branch),
    pullRequest: pullRequest(proposal),
  };
}

function commitMessage(proposal) {
  return `${proposal.title}\n\nHandoff: ${proposal.handoffId}\nProposal: ${proposal.proposalDigest}\n`;
}

export async function rehearseDelivery(proposal, transport) {
  verifyIdentity(proposal);
  requireSync(!proposal.synthetic, "Rehearsal proposals are restricted to local review.");
  const { contents } = proposalContent(proposal);
  requireSync(typeof transport === "function", "A mock delivery transport is required.");
  const send = async (item, ...statuses) => {
    let response;
    try {
      response = await transport(item);
    } catch {
      throw new Error("The mock pull request transport failed.");
    }
    requireSync(
      statuses.includes(response?.status),
      `Mock pull request request returned HTTP ${response?.status ?? "unknown"}.`,
    );
    return response;
  };
  const requireCurrentBase = async () => {
    const { body } = await send(request("GET", "/git/ref/heads/main"), 200);
    requireSync(body?.object?.sha === proposal.base, "The Website base changed before delivery.");
  };
  await requireCurrentBase();
  const branch = await send(request("GET", "/git/ref/heads/" + proposal.branch), 200, 404);
  let branchTip;
  if (branch.status === 200) {
    branchTip = branch.body?.object?.sha;
    requireSync(
      typeof branchTip === "string" && oid.test(branchTip),
      "Invalid existing synchronization branch.",
    );
    const { body } = await send(request("GET", "/git/commits/" + branchTip), 200);
    requireSync(
      body?.tree?.sha === proposal.tree &&
        body?.parents?.length === 1 &&
        body.parents[0].sha === proposal.base &&
        body.message === commitMessage(proposal),
      "The existing branch belongs to a different proposal.",
    );
  } else {
    const { body: baseCommit } = await send(request("GET", "/git/commits/" + proposal.base), 200);
    requireSync(
      typeof baseCommit?.tree?.sha === "string" && oid.test(baseCommit.tree.sha),
      "Invalid base tree.",
    );
    const tree = [];
    for (const change of proposal.changes) {
      let blob = null;
      if (change.sha256) {
        const content = contents.get(change.path);
        requireSync(
          content && sha256(content) === change.sha256,
          "The proposal file changed before delivery.",
        );
        const { body } = await send(
          request("POST", "/git/blobs", {
            content: content.toString("base64"),
            encoding: "base64",
          }),
          201,
        );
        requireSync(typeof body?.sha === "string" && oid.test(body.sha), "Invalid proposed blob.");
        blob = body.sha;
      }
      tree.push({ path: change.path, mode: "100644", type: "blob", sha: blob });
    }
    const { body: proposedTree } = await send(
      request("POST", "/git/trees", { base_tree: baseCommit.tree.sha, tree }),
      201,
    );
    requireSync(
      proposedTree?.sha === proposal.tree,
      "The proposed tree differs from the verified Website output.",
    );
    const { body: commit } = await send(
      request("POST", "/git/commits", {
        tree: proposal.tree,
        parents: [proposal.base],
        message: commitMessage(proposal),
      }),
      201,
    );
    branchTip = commit?.sha;
    requireSync(typeof branchTip === "string" && oid.test(branchTip), "Invalid proposed commit.");
    await requireCurrentBase();
    await send(
      request("POST", "/git/refs", { ref: "refs/heads/" + proposal.branch, sha: branchTip }),
      201,
    );
  }
  const query = new URLSearchParams({
    state: "open",
    head: websiteOwner + ":" + proposal.branch,
    base: "main",
  });
  const { body: pulls } = await send(request("GET", "/pulls?" + query.toString()), 200);
  requireSync(
    Array.isArray(pulls) && pulls.length <= 1,
    "Conflicting pull requests exist for this handoff.",
  );
  if (pulls.length) {
    const [existing] = pulls;
    requireSync(
      existing?.head?.ref === proposal.branch &&
        existing.head.sha === branchTip &&
        existing.base?.ref === "main" &&
        existing.body === proposal.body,
      "The existing pull request belongs to a different proposal.",
    );
    return { reused: true, transport: "mock", delivered: false, branch: proposal.branch };
  }
  await requireCurrentBase();
  await send(pullRequest(proposal), 201);
  return { reused: false, transport: "mock", delivered: false, branch: proposal.branch };
}
