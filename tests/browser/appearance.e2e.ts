import { expect, test } from "@playwright/test";
import { openPreferences, opticalRequest, setSitePreference } from "./preferences";

const docs = "/docs/";
const installation = "/docs/installation/";
const changelog = "/changelog/";
const storageKey = "abgin.website.preferences";

test("shared CSS Glass is the first-visit default and persists preferences through history", async ({
  page,
}, info) => {
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
  });
  await page.addInitScript(() => {
    document.addEventListener("readystatechange", () => {
      if (document.readyState === "interactive") {
        const root = document.documentElement;
        Reflect.set(window, "__abginInitialMaterial", {
          theme: root.dataset["theme"],
          appearance: root.dataset["appearance"],
        });
      }
    });
  });
  const root = page.locator("html");
  await page.goto(docs);
  await expect(root).toHaveAttribute("data-theme", "auto");
  await expect(root).toHaveAttribute("data-appearance", "glass");
  await expect(page.locator("#site-navbar")).toHaveCSS("backdrop-filter", /blur\(/);
  const initial = await page.evaluate(() => Reflect.get(window, "__abginInitialMaterial"));
  expect(initial).toEqual({ theme: "auto", appearance: "glass" });

  const trigger = page.getByRole("button", { name: "Appearance", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const preferences = page.locator("#appearance-settings");
  await expect(preferences).toBeVisible();
  await expect(preferences.getByLabel("Theme", { exact: true })).toHaveValue("auto");
  await expect(preferences.getByLabel("Appearance", { exact: true })).toHaveValue("glass");
  await page.keyboard.press("Escape");
  await expect(preferences).toBeHidden();
  await expect(trigger).toBeFocused();

  await setSitePreference(page, "Theme", "dark");
  await setSitePreference(page, "Appearance", "standard");
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Changelog" })
    .click();
  await expect(page).toHaveURL(/\/changelog\/$/);
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveAttribute("data-appearance", "standard");
  const entered = await page.evaluate(() => Reflect.get(window, "__abginInitialMaterial"));
  expect(entered).toEqual({ theme: "dark", appearance: "standard" });
  const enteredPreferences = await openPreferences(page);
  await expect(enteredPreferences.getByLabel("Theme", { exact: true })).toHaveValue("dark");
  await expect(enteredPreferences.getByLabel("Appearance", { exact: true })).toHaveValue(
    "standard",
  );

  await setSitePreference(page, "Theme", "light");
  await setSitePreference(page, "Appearance", "glass");
  await page.goBack();
  await expect(page).toHaveURL(/\/docs\/$/);
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(root).toHaveAttribute("data-appearance", "glass");
  await page.goForward();
  await expect(page).toHaveURL(/\/changelog\/$/);
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(root).toHaveAttribute("data-appearance", "glass");

  await page.goto(installation + "?appearance=standard");
  await expect(root).toHaveAttribute("data-appearance", "standard");
  await expect(
    page.getByRole("heading", { name: "Installing and using Abgin", level: 1 }),
  ).toBeVisible();
  const stored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    storageKey,
  );
  expect(stored).toMatchObject({ theme: "light", appearance: "glass" });
  await page.goto(changelog);
  await expect(root).toHaveAttribute("data-appearance", "glass");
  expect(scripts.filter((path) => opticalRequest.test(path))).toEqual([]);
  await info.attach("appearance-history", {
    body: JSON.stringify({
      firstVisit: initial,
      parserCompleteOnNavigation: entered,
      persisted: stored,
      scripts,
    }),
    contentType: "application/json",
  });
});

test("System responds to media changes while invalid and unavailable storage preserve reading", async ({
  page,
  browser,
}) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, '{"theme":"other","appearance":"other"}');
  }, storageKey);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(installation);
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "auto");
  await expect(root).toHaveAttribute("data-appearance", "glass");
  const heading = page.getByRole("heading", { name: "Installing and using Abgin", level: 1 });
  const light = await heading.evaluate((element) => getComputedStyle(element).color);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect
    .poll(() => heading.evaluate((element) => getComputedStyle(element).color))
    .not.toBe(light);
  await expect(root).toHaveAttribute("data-theme", "auto");
  await expect(heading).toBeVisible();

  const unavailable = await browser.newContext();
  try {
    await unavailable.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Storage disabled by the browser", "SecurityError");
        },
      });
    });
    const webPage = await unavailable.newPage();
    const errors: string[] = [];
    webPage.on("pageerror", (error) => errors.push(error.message));
    await webPage.goto(new URL(changelog, page.url()).href);
    await expect(webPage.locator("html")).toHaveAttribute("data-appearance", "glass");
    await expect(webPage.getByRole("heading", { name: "Unreleased", level: 2 })).toBeVisible();
    await setSitePreference(webPage, "Appearance", "standard");
    await expect(webPage.locator("html")).toHaveAttribute("data-appearance", "standard");
    await expect(webPage.getByRole("heading", { name: "0.1.0 candidate", level: 2 })).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await unavailable.close();
  }
});

test("article text and its opaque reading surface retain AA contrast throughout a theme change", async ({
  page,
}, info) => {
  await page.goto(installation);
  await setSitePreference(page, "Theme", "light");
  const panel = await openPreferences(page);
  const theme = panel.getByLabel("Theme", { exact: true });
  const ratios = await theme.evaluate((element: HTMLSelectElement) => {
    const heading = document.querySelector("main h1");
    if (!heading) throw new Error("The reading heading is missing.");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Cannot sample color.");
    const rgba = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data);
    };
    const channel = (value: number) => {
      const srgb = value / 255;
      return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
    };
    const luminance = ([r = 0, g = 0, b = 0]: number[]) =>
      0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    const measure = () => {
      for (let parent: Element | null = heading; parent; parent = parent.parentElement) {
        const background = rgba(getComputedStyle(parent).backgroundColor);
        if (background[3] !== 255) continue;
        const [lighter = 0, darker = 0] = [
          luminance(rgba(getComputedStyle(heading).color)),
          luminance(background),
        ].sort((a, b) => b - a);
        return (lighter + 0.05) / (darker + 0.05);
      }
      throw new Error("No opaque reading surface was found.");
    };
    const values = [measure()];
    element.value = "dark";
    element.dispatchEvent(new Event("change", { bubbles: true }));
    values.push(measure());
    return new Promise<number[]>((resolve) => {
      const start = performance.now();
      const sample = () => {
        values.push(measure());
        if (performance.now() - start < 350) requestAnimationFrame(sample);
        else resolve(values);
      };
      requestAnimationFrame(sample);
    });
  });
  expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await info.attach("theme-transition-contrast", {
    body: JSON.stringify({ minimum: Math.min(...ratios), ratios }),
    contentType: "application/json",
  });
});

test("the narrow Installation Drawer preserves reading position and restores keyboard focus", async ({
  page,
}, info) => {
  let releaseDrawer: () => void = () => {};
  const startup = new Promise<void>((resolve) => {
    releaseDrawer = resolve;
  });
  await page.route(/\/drawer[.-][^/]*\.js$/, async (route) => {
    await startup;
    await route.continue();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  const summary = page.locator(".docs-native-menu > summary");
  const heading = page.getByRole("heading", { name: "Installing and using Abgin", level: 1 });
  let before: number;
  try {
    await page.goto(installation, { waitUntil: "domcontentloaded" });
    await expect(summary).toBeVisible();
    before = await heading.evaluate((element) => element.getBoundingClientRect().top);
  } finally {
    releaseDrawer();
  }

  const trigger = page.locator("button#documentation-menu-trigger");
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveAccessibleName("Open documentation menu");
  await expect(summary).toBeHidden();
  const after = await heading.evaluate((element) => element.getBoundingClientRect().top);
  expect(after).toBeCloseTo(before, 0);
  await info.attach("drawer-layout-stability", {
    body: JSON.stringify({
      viewport: { width: 390, height: 844 },
      headingTopBefore: before,
      headingTopAfter: after,
    }),
    contentType: "application/json",
  });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Documentation menu" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Installation", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(drawer.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("forced colors and reduced motion leave the shared CSS Glass shell readable", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto(installation);
  expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
  await expect(page.locator("#site-navbar")).toHaveCSS("backdrop-filter", "none");
  await expect(page.locator("html")).toHaveCSS("--ab-motion-scale", "0");
  await expect(
    page.getByRole("heading", { name: "Installing and using Abgin", level: 1 }),
  ).toBeVisible();
  const trigger = page.getByRole("button", { name: "Appearance", exact: true });
  await trigger.focus();
  expect(await trigger.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
  await page.keyboard.press("Enter");
  const panel = page.locator("#appearance-settings");
  await expect(panel.getByLabel("Appearance", { exact: true })).toHaveValue("glass");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
