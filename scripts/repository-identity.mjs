import assert from "node:assert/strict";

export const coreRepository = "abginlabs/abgin";
export const coreRepositoryId = 1480513076;
export const coreInitialCommit = "a9cafbcb0bed15107628badcb3a9e30b91aa91da";
export const coreGitUrl = `https://github.com/${coreRepository}.git`;
export const websiteRepository = "abginlabs/website";
export const websiteRepositoryId = 1480514377;
export const websiteOwner = websiteRepository.split("/")[0];

export const historicalCoreGitUrl = "https://github.com/mrezdev/abgin.git";
export const historicalWebsiteRepository = "mrezdev/abgin-website";

export function isOfficialCoreOrigin(url) {
  return url === coreGitUrl || url === coreGitUrl.slice(0, -4);
}

// The packages of the framework's first public releases. They always come together, under one version number.
const firstPackages = [
  "abgin",
  "core",
  "create",
  "css",
  "glass",
  "icons",
  "styles",
  "tailwind",
  "ui",
];

/**
 * The names of a release in order. A release may bring new packages, such as the widgets, and an older one stays as it
 * was, so the names come from the release itself.
 */
export function releasedPackages(names) {
  const sorted = [...names].sort();
  assert(
    sorted.every((name) => typeof name === "string" && /^@abgin\/[a-z][a-z0-9-]*$/.test(name)) &&
      new Set(sorted).size === sorted.length &&
      firstPackages.every((name) => sorted.includes("@abgin/" + name)),
    "The release must name every Abgin package once",
  );
  return sorted;
}
