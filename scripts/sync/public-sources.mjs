// What everybody can read about a release of the framework: its repository on GitHub, and its packages on npm.

import { coreRepository } from "../repository-identity.mjs";
import {
  boundedRequest,
  discardResponse,
  githubApi,
  readBoundedBody,
  readGitHubJson,
} from "./github-rest.mjs";

export const coreApi = `${githubApi}/repos/${coreRepository}`;
export const coreFiles = `https://raw.githubusercontent.com/${coreRepository}`;
export const npmRegistry = "https://registry.npmjs.org";
export const releaseWorkflowId = 439709868;

/**
 * Many workflows share one address, and GitHub answers only a few questions an hour to an address it doesn't know. The
 * token of the workflow, in `ABGIN_READ_TOKEN`, gives this one a count of its own. It opens nothing that isn't public.
 */
export async function readPublic(url, fetcher = fetch, kind = "json") {
  const github = url.startsWith(githubApi + "/");
  const token = github && process.env.ABGIN_READ_TOKEN;
  const headers = {
    Accept: github ? "application/vnd.github+json" : kind === "json" ? "application/json" : "*/*",
    "X-GitHub-Api-Version": "2026-03-10",
    "Cache-Control": "no-cache",
  };
  let response;
  for (const authorization of token ? [`Bearer ${token}`, undefined] : [undefined]) {
    await discardResponse(response);
    response = await boundedRequest(fetcher, url, {
      headers: { ...headers, ...(authorization && { Authorization: authorization }) },
    });
    if (response?.status === 200) break;
  }
  if (response?.status !== 200) {
    await discardResponse(response);
    throw new Error(
      `Could not independently verify ${url} (HTTP ${response?.status ?? "unavailable"}).`,
    );
  }
  return kind === "json"
    ? readGitHubJson(response)
    : (await readBoundedBody(response, 1024 * 1024)).toString("utf8");
}
