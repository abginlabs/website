export const githubApi = "https://api.github.com";
const apiVersion = "2026-03-10";
const githubJson = "application/vnd.github+json";
const maximumTokenLength = 16_384;

export function validBearer(value) {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= maximumTokenLength &&
    /^[A-Za-z0-9._~+/-]+=*$/.test(value)
  );
}

export function githubHeaders(token, accept = githubJson) {
  if (!validBearer(token)) throw new Error("A valid GitHub credential is required.");
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    "Accept-Encoding": "identity",
    "X-GitHub-Api-Version": apiVersion,
  };
}

export async function boundedRequest(fetcher, url, options, timeout = 15_000) {
  try {
    return await fetcher(url, {
      ...options,
      redirect: "manual",
      credentials: "omit",
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    // Transport errors can contain the headers or a signed download URL.
    return null;
  }
}

export async function discardResponse(response) {
  if (response?.body && !response.body.locked) await response.body.cancel().catch(() => undefined);
}

export async function readBoundedBody(response, limit, exactLength) {
  const rawLength = response.headers.get("content-length");
  const encoding = response.headers.get("content-encoding");
  const length = rawLength === null ? null : Number(rawLength);
  if (
    (rawLength !== null &&
      (!/^\d+$/.test(rawLength) || !Number.isSafeInteger(length) || length > limit)) ||
    (exactLength !== undefined &&
      ((encoding && encoding !== "identity") || (length !== null && length !== exactLength)))
  ) {
    await discardResponse(response);
    throw new Error("GitHub response length or encoding differs from the allowed bounds.");
  }
  if (!response.body) throw new Error("GitHub returned an empty response.");

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) throw new Error("GitHub response exceeds the allowed size.");
      chunks.push(Buffer.from(value));
    }
  } catch {
    throw new Error("GitHub response was interrupted or exceeded the allowed size.");
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
  if (exactLength !== undefined && total !== exactLength) {
    throw new Error("GitHub response ended before the expected bytes arrived.");
  }
  return Buffer.concat(chunks, total);
}

export async function readGitHubJson(response) {
  const body = await readBoundedBody(response, 4 * 1024 * 1024);
  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    throw new Error("GitHub returned invalid JSON.");
  }
}
