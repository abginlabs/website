// The framework tells this website about every release. If that message is lost, or somebody starts the workflow by
// hand, this finds the release instead: it reads from GitHub and npm what the message would have said. The result goes
// through the same checks as the message (verify-npm-publication.mjs), so it is trusted no more than one.

import assert from "node:assert/strict";
import { coreRepository, coreRepositoryId, releasedPackages } from "../repository-identity.mjs";
import {
  coreApi,
  coreFiles,
  npmRegistry,
  readPublic,
  releaseWorkflowId as workflowId,
} from "./public-sources.mjs";

const stable = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** The run that published the release, in the attempt where publishing worked. A later step of it may have failed. */
async function publishingRun(tag, fetcher) {
  const query = new URLSearchParams({ event: "release", branch: tag, per_page: "10" });
  const { workflow_runs: runs } = await readPublic(
    `${coreApi}/actions/workflows/${workflowId}/runs?${query}`,
    fetcher,
  );
  for (const { id, run_attempt: last } of runs)
    for (let attempt = last; attempt > 0; attempt--) {
      const { jobs } = await readPublic(
        `${coreApi}/actions/runs/${id}/attempts/${attempt}/jobs?per_page=100`,
        fetcher,
      );
      if (jobs.some(({ name, conclusion }) => name === "publish" && conclusion === "success"))
        return { id, attempt, workflowId, conclusion: "success" };
    }
  return undefined;
}

/** What the framework writes about a release, in the same order, or nothing while it isn't on npm. */
export async function findPublication(version, fetcher = fetch) {
  const release = await readPublic(
    `${coreApi}/releases/${version ? `tags/v${version}` : "latest"}`,
    fetcher,
  );
  const { tag_name: tag, id: releaseId, published_at: publishedAt } = release;
  assert(stable.test(tag), `${tag} is not a stable release.`);
  const run = await publishingRun(tag, fetcher);
  if (!run) return undefined;
  const { object: named } = await readPublic(`${coreApi}/git/ref/tags/${tag}`, fetcher);
  const commit =
    named.type === "tag"
      ? (await readPublic(`${coreApi}/git/tags/${named.sha}`, fetcher)).object.sha
      : named.sha;
  const { tree } = await readPublic(`${coreApi}/git/commits/${commit}`, fetcher);
  const list = await readPublic(
    `${coreFiles}/${commit}/tools/release-packages.ts`,
    fetcher,
    "text",
  );
  const number = tag.slice(1);
  const packages = await Promise.all(
    releasedPackages([...list.matchAll(/name: "(@abgin\/[^"]+)"/g)].map(([, name]) => name)).map(
      async (name) => {
        const path = name.replace("/", "%2f");
        const [{ dist }, tags] = await Promise.all([
          readPublic(`${npmRegistry}/${path}/${number}`, fetcher),
          readPublic(`${npmRegistry}/-/package/${path}/dist-tags`, fetcher),
        ]);
        const { integrity, tarball } = dist;
        return { name, version: number, latest: tags.latest, integrity, tarball };
      },
    ),
  );
  const receipt = {
    schemaVersion: 1,
    repository: coreRepository,
    repositoryId: coreRepositoryId,
    tag,
    version: number,
    commit,
    releaseId,
    publishedAt,
    run,
    tree: tree.sha,
    packages,
  };
  return JSON.stringify(receipt) + "\n";
}
