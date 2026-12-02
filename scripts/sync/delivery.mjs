import { setTimeout as wait } from "node:timers/promises";
import { gitObjectId } from "../content-source.mjs";
import { websiteOwner, websiteRepositoryId } from "../repository-identity.mjs";
import { boundedRequest, discardResponse, githubHeaders, readGitHubJson } from "./github-rest.mjs";
import { isAuthorizedPrivateProposal } from "./proposal-archive.mjs";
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

async function deliver(proposal, transport, hosted) {
  verifyIdentity(proposal);
  requireSync(!proposal.synthetic, "Rehearsal proposals are restricted to local review.");
  const { contents } = proposalContent(proposal);
  requireSync(typeof transport === "function", "A mock delivery transport is required.");
  const send = async (item, ...statuses) => {
    let response;
    try {
      response = await transport(item);
    } catch {
      throw new Error("The pull request transport result is unknown.");
    }
    requireSync(
      statuses.includes(response?.status),
      `Pull request operation returned HTTP ${response?.status ?? "unknown"}.`,
    );
    return response;
  };
  const requireCurrentBase = async () => {
    const { body } = await send(request("GET", "/git/ref/heads/main"), 200);
    requireSync(body?.object?.sha === proposal.base, "The Website base changed before delivery.");
  };
  if (hosted) {
    const { body: target } = await send(request("GET", ""), 200);
    requireSync(
      target?.id === websiteRepositoryId &&
        target.full_name === WEBSITE_REPOSITORY &&
        target.private === false,
      "The GitHub delivery repository differs from the fixed Website identity.",
    );
  }
  const lookupBranch = () => send(request("GET", "/git/ref/heads/" + proposal.branch), 200, 404);
  const verifyBranch = async (result) => {
    const tip = result.body?.object?.sha;
    requireSync(
      typeof tip === "string" && oid.test(tip),
      "Invalid existing synchronization branch.",
    );
    const { body } = await send(request("GET", "/git/commits/" + tip), 200);
    requireSync(
      body?.tree?.sha === proposal.tree &&
        body?.parents?.length === 1 &&
        body.parents[0].sha === proposal.base &&
        body.message === commitMessage(proposal),
      "The existing branch belongs to a different proposal.",
    );
    return tip;
  };
  await requireCurrentBase();
  const branch = await lookupBranch();
  let branchTip;
  if (branch.status === 200) {
    branchTip = await verifyBranch(branch);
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
        requireSync(
          body?.sha === gitObjectId("blob", content),
          "The returned Git blob differs from the verified proposal file.",
        );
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
    try {
      await send(
        request("POST", "/git/refs", { ref: "refs/heads/" + proposal.branch, sha: branchTip }),
        201,
      );
    } catch (error) {
      if (!hosted) throw error;
      const observed = await lookupBranch();
      if (observed.status === 404) throw error;
      branchTip = await verifyBranch(observed);
    }
  }
  const query = new URLSearchParams({
    state: hosted ? "all" : "open",
    head: websiteOwner + ":" + proposal.branch,
    base: "main",
  });
  const lookupPull = async () => {
    const { body: pulls } = await send(request("GET", "/pulls?" + query.toString()), 200);
    requireSync(
      Array.isArray(pulls) && pulls.length <= 1,
      "Conflicting pull requests exist for this handoff.",
    );
    return pulls[0];
  };
  const verifyPull = (existing) => {
    requireSync(
      existing?.head?.ref === proposal.branch &&
        existing.head.sha === branchTip &&
        existing.base?.ref === "main" &&
        existing.body === proposal.body &&
        (!hosted ||
          (existing.title === proposal.title &&
            existing.draft === true &&
            existing.state === "open" &&
            existing.base.sha === proposal.base &&
            existing.head.repo?.id === websiteRepositoryId &&
            existing.base.repo?.id === websiteRepositoryId &&
            existing.user?.login === "abgin-website-bot[bot]" &&
            Number.isSafeInteger(existing.number) &&
            existing.number > 0)),
      "The existing pull request belongs to a different proposal.",
    );
    return existing.number;
  };
  const result = (reused, number) => ({
    reused,
    transport: hosted ? "github" : "mock",
    delivered: hosted,
    branch: proposal.branch,
    ...(hosted && { pullRequestNumber: number }),
  });
  const existing = await lookupPull();
  if (existing) return result(true, verifyPull(existing));
  await requireCurrentBase();
  if (hosted) {
    const observed = await lookupBranch();
    requireSync(
      observed.status === 200 && (await verifyBranch(observed)) === branchTip,
      "The synchronization branch changed before opening the draft.",
    );
  }
  let created;
  try {
    ({ body: created } = await send(pullRequest(proposal), 201));
  } catch (error) {
    if (!hosted) throw error;
    // A lost response may have created the draft. Reconcile before any retry.
    for (let attempt = 0; attempt < 3; attempt++) {
      const observed = await lookupPull();
      if (observed) return result(true, verifyPull(observed));
      if (attempt < 2) await wait(250 * (attempt + 1));
    }
    throw error;
  }
  return result(false, hosted ? verifyPull(created) : undefined);
}

export async function rehearseDelivery(proposal, transport) {
  return deliver(proposal, transport, false);
}

export async function deliverPrivateProposal(proposal, { token, fetcher = globalThis.fetch }) {
  requireSync(
    isAuthorizedPrivateProposal(proposal),
    "Hosted delivery requires independently approved and reconstructed preparation evidence.",
  );
  const headers = githubHeaders(token);
  const transport = async ({ url, method, body }) => {
    requireSync(
      url === api || url.startsWith(api + "/"),
      "The delivery destination is not the fixed Website API.",
    );
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await boundedRequest(fetcher, url, {
        method,
        headers: { ...headers, "Content-Type": "application/json" },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      });
      if (
        method === "GET" &&
        (!response || response.status === 429 || response.status >= 500) &&
        attempt < 2
      ) {
        await discardResponse(response);
        await wait(250 * (attempt + 1));
        continue;
      }
      if (!response) return { status: 0 };
      if (response.status < 200 || response.status >= 300) {
        await discardResponse(response);
        return { status: response.status };
      }
      return { status: response.status, body: await readGitHubJson(response) };
    }
  };
  return deliver(proposal, transport, true);
}
