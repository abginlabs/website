import { defineConfig, devices, type Project } from "@playwright/test";

const port = Number(process.env["ABGIN_TEST_PORT"] ?? 4330);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("ABGIN_TEST_PORT must be a valid TCP port.");
}

const baseURL = "http://127.0.0.1:" + port;
const requested = (process.env["ABGIN_TEST_BROWSERS"] ?? "chromium").split(",");
const chromiumOptions = {
  args: ["--blink-settings=prefersReducedTransparency=false", "--enable-unsafe-swiftshader"],
};
const available: Record<string, Project> = {
  chromium: {
    name: "chromium",
    use: { ...devices["Desktop Chrome"], launchOptions: chromiumOptions },
  },
  chrome: {
    name: "chrome",
    use: { ...devices["Desktop Chrome"], channel: "chrome", launchOptions: chromiumOptions },
  },
  msedge: {
    name: "msedge",
    use: { ...devices["Desktop Edge"], channel: "msedge", launchOptions: chromiumOptions },
  },
  firefox: { name: "firefox", use: { ...devices["Desktop Firefox"] } },
};
const projects = requested.map((name) => {
  const project = available[name];
  if (!project) throw new Error("Unsupported test browser " + name);
  return project;
});

export default defineConfig({
  testDir: "tests/browser",
  testMatch: "**/*.e2e.ts",
  forbidOnly: Boolean(process.env["CI"]),
  // The computers of GitHub draw without a graphics card, and a slow moment there is no mistake.
  retries: process.env["CI"] ? 1 : 0,
  workers: 2,
  reporter: [["list"], ["json", { outputFile: "test-results/browser-results.json" }]],
  use: { baseURL, trace: "retain-on-failure" },
  projects,
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port " + port,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
