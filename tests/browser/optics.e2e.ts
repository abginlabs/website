import { expect, test } from "@playwright/test";
import type { OpticalScene } from "../../src/scripts/optical-preview";
import { opticalRequest, setSitePreference } from "./preferences";

const button = "/docs/components/button/?renderer=software";

test("optical Glass uses one real WebGL layer, settles and releases it", async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== "chromium", "Real WebGL proof uses the Chromium projects.");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.goto(button);
  const appearance = page.getByLabel("Sample appearance", { exact: true });
  const scene = page.locator("#optical-scene");
  const surface = page.locator("#optical-surface");
  const status = page.locator("#optical-status");
  const inspect = () => scene.evaluate((element) => (element as OpticalScene).inspectOptical?.());
  const contrastPositions: Record<
    string,
    { text: string; x: number; y: number; width: number; height: number; rgb: number[] }[]
  > = {};
  async function capture(name: string) {
    const path = info.outputPath(name + ".png");
    contrastPositions[name] = await surface.evaluate((element) => {
      const pixel = document.createElement("canvas");
      pixel.width = pixel.height = 1;
      const context = pixel.getContext("2d");
      if (!context) throw new Error("Cannot read the rendered text color.");
      return Array.from(element.querySelectorAll(".navbar-brand, .navbar-link"), (label) => {
        const range = document.createRange();
        range.selectNodeContents(label);
        const { x, y, width, height } = range.getBoundingClientRect();
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = getComputedStyle(label).color;
        context.fillRect(0, 0, 1, 1);
        return {
          text: label.textContent?.trim() ?? "",
          x,
          y,
          width,
          height,
          rgb: Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3),
        };
      });
    });
    await page.screenshot({ path });
    await info.attach(name, { path, contentType: "image/png" });
  }
  const layer = {
    loader: "running",
    surface: { path: "layer", classification: { class: "B1" }, scroll: "together" },
    stats: { layers: 1, backend: { name: "webgl2", state: "ready" } },
  };

  await expect(status).toHaveText("Standard");
  await expect(surface).toHaveCSS("backdrop-filter", "none");
  expect(requests.filter((url) => opticalRequest.test(url))).toEqual([]);

  await setSitePreference(page, "Theme", "light");
  await appearance.selectOption("glass");
  await scene.scrollIntoViewIfNeeded();
  await expect(status).toHaveText("CSS Glass");
  await expect(surface).toHaveCSS("backdrop-filter", /blur\(/);
  expect(requests.filter((url) => opticalRequest.test(url))).toEqual([]);

  const cssRequestCount = requests.length;
  await appearance.selectOption("optical");
  await scene.scrollIntoViewIfNeeded();
  await expect.poll(inspect, { timeout: 12000 }).toMatchObject(layer);
  await expect(status).toHaveText("Optical Glass is active through WebGL 2.");
  await expect(surface.locator("canvas")).toHaveCount(1);
  const light = await inspect();
  expect(light?.source?.url).toMatch(/estuary-light(?:-compact)?\.jpg$/);
  await capture("optical-glass-light-desktop");

  await setSitePreference(page, "Theme", "dark");
  await scene.scrollIntoViewIfNeeded();
  await expect.poll(inspect, { timeout: 12000 }).toMatchObject({
    ...layer,
    source: { state: "ready", url: expect.stringMatching(/estuary-dark(?:-compact)?\.jpg$/) },
  });
  const dark = await inspect();
  const clip = await scene.boundingBox();
  expect(clip?.width).toBeGreaterThan(0);
  await capture("optical-glass-desktop");

  const scrollBefore = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 60);
  await expect.poll(() => page.evaluate(() => window.scrollY)).not.toBe(scrollBefore);
  await expect.poll(inspect).toMatchObject(layer);
  const scrolled = await inspect();

  // A settled sample must add neither a frame request nor a scene update pass.
  const beforeIdle = await inspect();
  await page.waitForTimeout(450);
  const afterIdle = await inspect();
  expect(afterIdle?.stats?.framesRequested).toBe(beforeIdle?.stats?.framesRequested);
  expect(afterIdle?.stats?.passes).toBe(beforeIdle?.stats?.passes);

  await scene.evaluate((element) => {
    (element as HTMLElement).style.setProperty("--ab-background-scrim", "rgb(0 0 0 / 45%)");
  });
  await expect.poll(inspect).toMatchObject({
    surface: {
      path: "css",
      classification: { class: "B0", reason: "background-composition" },
    },
  });
  const scrim = await inspect();
  await expect(surface.locator("canvas")).toHaveCount(0);
  await scene.evaluate((element) => {
    (element as HTMLElement).style.removeProperty("--ab-background-scrim");
  });
  await expect.poll(inspect, { timeout: 12000 }).toMatchObject(layer);

  const reference = await scene.evaluateHandle(
    (element) => (element as OpticalScene).inspectOptical,
  );
  await page.locator("html").evaluate((element) => {
    element.setAttribute("data-transparency", "reduced");
  });
  await expect(status).toHaveText("Glass with reduced transparency.");
  await expect(surface).toHaveCSS("backdrop-filter", "none");
  await expect(surface.locator("canvas")).toHaveCount(0);
  const closed = await reference.evaluate((read) => read?.());
  expect(closed?.loader).toBe("closed");
  expect(closed?.stats).toBeUndefined();

  await appearance.selectOption("standard");
  await expect(status).toHaveText("Standard");
  await expect(scene.locator("img")).toHaveCount(0);
  expect(requests.filter((url) => /\/motion-scene[.-]/.test(url))).toEqual([]);
  await info.attach("optical-rendering", {
    body: JSON.stringify({
      light,
      dark,
      scrolled,
      beforeIdle,
      afterIdle,
      scrim,
      closed,
      contrastPositions,
      loadedAfterOptIn: requests.slice(cssRequestCount),
    }),
    contentType: "application/json",
  });
});

test("an unavailable image leaves CSS Glass and never requests the optical code", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.route("**/art/*.jpg", (route) => route.abort());
  await page.goto(button);
  await page.getByLabel("Sample appearance", { exact: true }).selectOption("optical");
  await page.locator("#optical-scene").scrollIntoViewIfNeeded();
  await expect(page.locator("#optical-status")).toHaveText(
    "The background image could not load. CSS Glass is active.",
  );
  await expect(page.locator("#optical-surface")).toHaveCSS("backdrop-filter", /blur\(/);
  await expect(page.locator("#optical-surface canvas")).toHaveCount(0);
  expect(requests.filter((url) => opticalRequest.test(url))).toEqual([]);
});

const installation = "/docs/installation/?renderer=software";
const sharedLayer = {
  loader: "running",
  surface: { path: "layer", classification: { class: "B1" }, scroll: "together" },
  stats: { backend: { name: "webgl2", state: "ready" } },
};

test("the Documentation Navbar uses genuine shared optical Glass and releases it offscreen", async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== "chromium", "Real WebGL proof uses the Chromium projects.");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto(installation);
  const environment = page.locator("#site-environment");
  const navbar = page.locator("#site-navbar");
  const read = () =>
    environment.evaluate((element) => (element as OpticalScene).inspectOptical?.());
  await expect(navbar).toBeInViewport();
  await expect(navbar).toHaveCSS("backdrop-filter", /blur\(/);
  await expect(navbar.locator("canvas")).toHaveCount(0);
  expect(requests.filter((path) => opticalRequest.test(path))).toEqual([]);

  await setSitePreference(page, "Appearance", "optical");
  await expect(page.locator("html")).toHaveAttribute("data-appearance", "glass");
  await expect.poll(read, { timeout: 12000 }).toMatchObject({
    ...sharedLayer,
    source: { state: "ready", url: expect.stringMatching(/estuary-light(?:-compact)?\.jpg$/) },
  });
  await expect(navbar.locator("canvas[data-abgin-layer]")).toHaveCount(1);
  const light = await read();
  const lightPath = info.outputPath("shared-optical-glass-light.png");
  await page.screenshot({ path: lightPath, animations: "disabled" });
  await info.attach("shared-optical-glass-light", { path: lightPath, contentType: "image/png" });

  await setSitePreference(page, "Theme", "dark");
  await expect.poll(read, { timeout: 12000 }).toMatchObject({
    ...sharedLayer,
    source: { state: "ready", url: expect.stringMatching(/estuary-dark(?:-compact)?\.jpg$/) },
  });
  const dark = await read();
  const darkPath = info.outputPath("shared-optical-glass-dark.png");
  await page.screenshot({ path: darkPath, animations: "disabled" });
  await info.attach("shared-optical-glass-dark", { path: darkPath, contentType: "image/png" });

  const by = await navbar.boundingBox();
  await page.evaluate(() => window.scrollBy(0, 30));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect.poll(read).toMatchObject(sharedLayer);
  const scrolled = await read();
  const afterScroll = await navbar.boundingBox();
  expect(afterScroll?.y).toBeLessThan(by?.y ?? 0);
  const canvas = await navbar.locator("canvas[data-abgin-layer]").boundingBox();
  expect(canvas?.x).toBeCloseTo(afterScroll?.x ?? 0, 0);
  expect(canvas?.y).toBeCloseTo(afterScroll?.y ?? 0, 0);

  const beforeIdle = await read();
  await page.waitForTimeout(450);
  const afterIdle = await read();
  expect(afterIdle?.stats?.framesRequested).toBe(beforeIdle?.stats?.framesRequested);
  expect(afterIdle?.stats?.passes).toBe(beforeIdle?.stats?.passes);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(navbar).not.toBeInViewport();
  await expect(navbar.locator("canvas")).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(read, { timeout: 12000 }).toMatchObject(sharedLayer);

  const savedInspection = await environment.evaluateHandle(
    (element) => (element as OpticalScene).inspectOptical,
  );
  await page.locator("html").evaluate((root) => root.setAttribute("data-transparency", "reduced"));
  await expect(navbar).toHaveCSS("backdrop-filter", "none");
  await expect(navbar.locator("canvas")).toHaveCount(0);
  await expect.poll(() => savedInspection.evaluate((inspect) => inspect?.().loader)).toBe("closed");
  await page.locator("html").evaluate((root) => root.removeAttribute("data-transparency"));
  await expect.poll(read, { timeout: 12000 }).toMatchObject(sharedLayer);
  await setSitePreference(page, "Appearance", "standard");
  await expect(navbar.locator("canvas")).toHaveCount(0);

  expect(requests.filter((path) => /\/motion-scene[.-]/.test(path))).toEqual([]);
  await info.attach("shared-optical-rendering", {
    body: JSON.stringify({
      light,
      dark,
      scrolled,
      bounds: { before: by, after: afterScroll, canvas },
      beforeIdle,
      afterIdle,
      advancedRequests: requests.filter((path) => opticalRequest.test(path)),
    }),
    contentType: "application/json",
  });
});

test("the shell and component sample share the optical engine when both are visible", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Real WebGL proof uses the Chromium projects.");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.setViewportSize({ width: 1440, height: 2600 });
  await page.goto(button);
  const shell = page.locator("#site-environment");
  const sample = page.locator("#optical-scene");
  const shellBar = page.locator("#site-navbar");
  const sampleBar = page.locator("#optical-surface");
  const sampleSelect = page.getByLabel("Sample appearance", { exact: true });
  const inspect = (selector: "#site-environment" | "#optical-scene") =>
    page.locator(selector).evaluate((element) => (element as OpticalScene).inspectOptical?.());
  await setSitePreference(page, "Appearance", "optical");
  await expect
    .poll(() => inspect("#site-environment"), { timeout: 12000 })
    .toMatchObject(sharedLayer);
  await expect(sampleSelect).toHaveValue("standard");
  await expect(sampleBar.locator("canvas")).toHaveCount(0);
  await expect(shell).toBeInViewport();
  await expect(sample).toBeInViewport();

  await sampleSelect.selectOption("optical");
  await expect.poll(() => inspect("#optical-scene"), { timeout: 12000 }).toMatchObject(sharedLayer);
  const shellState = await inspect("#site-environment");
  const sampleState = await inspect("#optical-scene");
  expect(shellState?.stats?.layers).toBe(2);
  expect(sampleState?.stats).toEqual(shellState?.stats);
  await expect(shellBar.locator("canvas")).toHaveCount(1);
  await expect(sampleBar.locator("canvas")).toHaveCount(1);
  expect(requests.filter((path) => /\/engine[.-]/.test(path))).toHaveLength(1);

  await sampleSelect.selectOption("standard");
  await expect(sampleBar.locator("canvas")).toHaveCount(0);
  await expect
    .poll(() => inspect("#site-environment"))
    .toMatchObject({
      ...sharedLayer,
      stats: { ...sharedLayer.stats, layers: 1 },
    });
  await expect(shellBar.locator("canvas")).toHaveCount(1);
});

test("blocked shared artwork retains CSS Glass without importing the optical modules", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.route("**/art/*.jpg", (route) => route.abort());
  await page.goto(installation);
  const navbar = page.locator("#site-navbar");
  const blocked = page.waitForEvent("requestfailed", (request) => request.url().endsWith(".jpg"));
  await setSitePreference(page, "Appearance", "optical");
  await blocked;
  await expect(page.locator("html")).toHaveAttribute("data-appearance", "glass");
  await expect(navbar).toHaveCSS("backdrop-filter", /blur\(/);
  await expect(navbar.locator("canvas")).toHaveCount(0);
  expect(requests.filter((path) => opticalRequest.test(path))).toEqual([]);
});

test("disabling the WebGL context leaves the shared Navbar on the CSS path", async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== "chromium", "The Chromium path supports explicit WebGL disablement.");
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value(this: HTMLCanvasElement, ...args: unknown[]) {
        if (args[0] === "webgl2") return null;
        return Reflect.apply(getContext, this, args);
      },
    });
  });
  await page.goto(installation);
  const environment = page.locator("#site-environment");
  const navbar = page.locator("#site-navbar");
  const read = () =>
    environment.evaluate((element) => (element as OpticalScene).inspectOptical?.());
  await setSitePreference(page, "Appearance", "optical");
  await expect.poll(read, { timeout: 12000 }).toMatchObject({
    surface: { path: "css", classification: { class: "B1" } },
    stats: { layers: 0, backend: { name: "webgl2", state: "failed" } },
  });
  await expect(navbar).toHaveCSS("backdrop-filter", /blur\(/);
  await expect(navbar.locator("canvas")).toHaveCount(0);
  await info.attach("shared-webgl-disabled", {
    body: JSON.stringify(await read()),
    contentType: "application/json",
  });
});
