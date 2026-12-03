import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const versions = readJson("documentation-versions.json");
const receipt = readJson("registry-publication.json");
const indexRoot = "dist/pagefind";
const integrity = readJson(join(indexRoot, "integrity.json"));
const assets = new Set(integrity.assets.map(({ file }) => file));
const origin = "http://abgin-release-test.invalid";
const pages = new Map([
  ["/docs/installation/", "dist/docs/installation/index.html"],
  ["/changelog/", "dist/changelog/index.html"],
]);
assert.equal(versions.default, `v${receipt.version.replaceAll(".", "-")}`);
const queries = [
  {
    query: "quick start",
    route: "/docs/installation/",
    filters: { kind: "documentation", context: versions.default },
  },
  { query: "changelog", route: "/changelog/", filters: { kind: "changelog" } },
];

const browser = await chromium.launch({ channel: process.env.ABGIN_BROWSER_CHANNEL });
try {
  const context = await browser.newContext({ serviceWorkers: "block" });
  await context.route("**/*", (request) => {
    const url = new URL(request.request().url());
    if (url.origin !== origin || request.request().method() !== "GET") return request.abort();
    if (pages.has(url.pathname)) {
      return request.fulfill({ contentType: "text/html", path: pages.get(url.pathname) });
    }
    if (url.pathname.startsWith("/pagefind/")) {
      const file = decodeURIComponent(url.pathname.slice("/pagefind/".length));
      if (
        assets.has(file) &&
        file.split("/").every((part) => /^[\w.-]+$/.test(part) && part !== "." && part !== "..")
      ) {
        return request.fulfill({ path: join(indexRoot, file) });
      }
    }
    return request.abort();
  });
  const page = await context.newPage();
  await page.goto(origin + "/docs/installation/");
  assert.equal(await page.locator('[id="quick-start"]').count(), 1);
  await page.goto(origin + "/changelog/");
  assert.equal(await page.locator(`[id="release-${receipt.version}"]`).count(), 1);
  const result = await page.evaluate(async (queries) => {
    const pagefind = await import("/pagefind/pagefind.js");
    const matches = [];
    for (const { query, route, filters } of queries) {
      const { results } = await pagefind.search(query, { filters });
      const entries = await Promise.all(results.map((result) => result.data()));
      matches.push({
        query,
        route,
        found: entries.some(({ url }) => url.split("#", 1)[0] === route),
      });
    }
    return matches;
  }, queries);
  assert(
    result.every(({ found }) => found),
    "The generated Pagefind index missed a release page",
  );
  console.log(
    JSON.stringify({
      version: receipt.version,
      indexSourceDigest: integrity.sourceDigest,
      queries: result,
    }),
  );
} finally {
  await browser.close();
}
