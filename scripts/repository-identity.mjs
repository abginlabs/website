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

// Every package the framework publishes together, under one version number.
export const publicPackages = [
  "abgin",
  "core",
  "create",
  "css",
  "glass",
  "icons",
  "styles",
  "tailwind",
  "ui",
].map((name) => "@abgin/" + name);
