import { createPrivateKey, sign } from "node:crypto";
import {
  boundedRequest,
  discardResponse,
  githubApi,
  githubHeaders,
  readGitHubJson,
  validBearer,
} from "./github-rest.mjs";

const scopes = {
  artifactRead: {
    app: 6023134,
    installation: 188201923,
    repository: 1480541331,
    permissions: { contents: "read" },
  },
  coreRead: {
    app: 6023134,
    installation: 188201923,
    repository: 1480513076,
    permissions: { actions: "read", contents: "read" },
  },
  artifactWrite: {
    app: 6023142,
    installation: 188202023,
    repository: 1480541331,
    permissions: { contents: "write" },
  },
  dispatch: {
    app: 6023146,
    installation: 188202064,
    repository: 1480514377,
    permissions: { contents: "write" },
  },
  websiteDelivery: {
    app: 6023149,
    installation: 188202092,
    repository: 1480514377,
    permissions: { contents: "write", pull_requests: "write" },
  },
};

function base64Url(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function appJwt(app, privateKey, time) {
  if (typeof privateKey !== "string" || privateKey.length === 0 || privateKey.length > 16_384) {
    throw new Error("A protected GitHub App RSA private key is required.");
  }
  try {
    const key = createPrivateKey(privateKey);
    if (key.asymmetricKeyType !== "rsa" || key.asymmetricKeyDetails.modulusLength < 2048)
      throw new Error();
    const seconds = Math.floor(time / 1000);
    const message = `${base64Url({ alg: "RS256", typ: "JWT" })}.${base64Url({
      iss: String(app),
      iat: seconds - 60,
      exp: seconds + 540,
    })}`;
    return message + "." + sign("RSA-SHA256", Buffer.from(message), key).toString("base64url");
  } catch {
    throw new Error("The protected GitHub App key is not a supported RSA private key.");
  }
}

// Keep App and installation IDs fixed. Callers choose a scope, never an arbitrary repository or permission.
export async function mintInstallationToken({
  purpose,
  privateKey,
  fetcher = fetch,
  now = Date.now,
}) {
  if (!Object.hasOwn(scopes, purpose)) throw new Error("Unknown GitHub App credential purpose.");
  const { app, installation, repository, permissions } = scopes[purpose];
  const time = now();
  if (!Number.isSafeInteger(time) || time <= 0)
    throw new Error("The GitHub App authentication clock is invalid.");
  const jwt = appJwt(app, privateKey, time);
  const response = await boundedRequest(
    fetcher,
    `${githubApi}/app/installations/${installation}/access_tokens`,
    {
      method: "POST",
      headers: { ...githubHeaders(jwt), "Content-Type": "application/json" },
      body: JSON.stringify({ repository_ids: [repository], permissions }),
    },
  );
  if (response?.status !== 201) {
    await discardResponse(response);
    throw new Error(
      `The ${purpose} GitHub App could not issue a scoped credential (${response?.status ?? "network error"}).`,
    );
  }
  const credential = await readGitHubJson(response);
  const expiresAt =
    typeof credential?.expires_at === "string" ? Date.parse(credential.expires_at) : NaN;
  const actual = credential?.permissions;
  if (
    !validBearer(credential?.token) ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= now() + 60_000 ||
    expiresAt > time + 3_900_000 ||
    !actual ||
    Object.entries(permissions).some(([permission, level]) => actual[permission] !== level) ||
    Object.entries(actual).some(([permission, level]) =>
      permission === "metadata" ? level !== "read" : !Object.hasOwn(permissions, permission),
    ) ||
    (credential.repository_selection !== undefined &&
      credential.repository_selection !== "selected") ||
    (credential.repositories !== undefined &&
      (!Array.isArray(credential.repositories) ||
        credential.repositories.length !== 1 ||
        credential.repositories[0]?.id !== repository))
  ) {
    throw new Error(
      `The ${purpose} GitHub App returned an unexpected installation credential scope or expiry.`,
    );
  }
  return { token: credential.token, expiresAt: credential.expires_at };
}
