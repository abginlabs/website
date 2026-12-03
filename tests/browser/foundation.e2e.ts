import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import framework from "../../framework.lock.json" with { type: "json" };
import { openPreferences, opticalRequest, setSitePreference } from "./preferences";

const installation = "/docs/installation/";
const button = "/docs/components/button/";
const rehearsal = "candidatePurpose" in framework && framework.candidatePurpose === "rehearsal";
const sourceRepository = rehearsal
  ? "https://local-rehearsal.invalid/abginlabs/abgin"
  : framework.sourceRepository.replace(/\.git$/, "");
const hasCanonicalExamples = Object.hasOwn(
  framework.documentationSourceObjects,
  "examples/documentation/examples.json",
);

function observe(page: Page) {
  const requests: { origin: string; path: string; type: string }[] = [];
  const failures: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    requests.push({ origin: url.origin, path: url.pathname, type: request.resourceType() });
  });
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      failures.push(response.status() + " " + new URL(response.url()).pathname);
  });
  return { requests, failures };
}

function checkLocalAssets(page: Page, evidence: ReturnType<typeof observe>) {
  const origin = new URL(page.url()).origin;
  expect(evidence.requests.filter((request) => request.origin !== origin)).toEqual([]);
  expect(evidence.requests.filter((request) => opticalRequest.test(request.path))).toEqual([]);
  expect(evidence.failures).toEqual([]);
}

async function checkReflow(page: Page) {
  expect(await page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth)).toBe(
    0,
  );
}

async function checkAccessibility(page: Page, info: TestInfo, state: string) {
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  await info.attach(state + "-accessibility", {
    body: JSON.stringify({
      state,
      violations: audit.violations,
      incomplete: audit.incomplete.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map(({ target }) => target),
      })),
      passed: audit.passes.map(({ id }) => id),
    }),
    contentType: "application/json",
  });
  expect(audit.violations).toEqual([]);
}

async function capture(page: Page, info: TestInfo, name: string) {
  if (info.project.name !== "chromium" && info.project.name !== "chrome") return;
  const path = info.outputPath(name + ".png");
  await page.screenshot({ path, animations: "disabled" });
  await info.attach(name, { path, contentType: "image/png" });
}

test("the production routes provide documentation, a pinned changelog, and simple placeholders", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Abgin", level: 1 })).toBeVisible();
  const mainNavigation = page.getByRole("navigation", { name: "Main", exact: true });
  await mainNavigation.getByRole("link", { name: "Documentation", exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/$/);
  await expect(page.getByRole("heading", { name: "Documentation", level: 1 })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("0.1.0");
  await page
    .getByRole("region", { name: "Start here" })
    .getByRole("link", { name: /^Installation\b/ })
    .click();
  await expect(page).toHaveURL(/\/docs\/installation\/$/);
  await expect(
    page.getByRole("heading", { name: "Installing and using Abgin", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("main")).toContainText(
    /The (?:public npm and CDN instructions below apply after publication|registry and CDN commands below apply once the packages are public)\./,
  );

  await mainNavigation.getByRole("link", { name: "Changelog", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Changelog", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Unreleased", level: 2 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "0.1.0 candidate", level: 2 })).toBeVisible();
  const nativeGroups = page.getByRole("link", { name: "native navigation groups", exact: true });
  await expect(nativeGroups).toHaveAttribute(
    "href",
    "/docs/components/menu/#expandable-navigation",
  );
  const source = page.locator(".source-note a");
  await expect(source).toHaveText(
    rehearsal ? "Rehearsal source reference" : "View the source in Core",
  );
  await expect(source).toHaveAttribute(
    "href",
    `${sourceRepository}/blob/${framework.documentationRevision}/CHANGELOG.md`,
  );

  for (const label of ["Playground", "Showcase", "Sponsors"]) {
    const response = await page.goto("/" + label.toLowerCase() + "/");
    expect(response?.status()).toBe(200);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: label, level: 1 })).toBeVisible();
    await expect(main).toContainText(/Under Construction/i);
    await expect(main.getByRole("link", { name: /Documentation/i })).toHaveAttribute(
      "href",
      "/docs/",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }

  const missing = await page.goto("/nonexistent-documentation-page/");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
});

test.describe("reading without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("keyboard navigation, selectable code, and tables fit narrow reading layouts", async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 375, height: 820 });
    const evidence = observe(page);
    const response = await page.goto(installation);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-appearance", "glass");
    await expect(page.getByRole("banner")).toBeVisible();
    const main = page.getByRole("main");
    await expect(
      main.getByRole("heading", { name: "Installing and using Abgin", level: 1 }),
    ).toBeVisible();
    expect(await response?.text()).toContain("Installing and using Abgin");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    expect(await skip.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
    await page.keyboard.press("Enter");
    await expect(main).toBeFocused();

    const code = main.locator(".code-scroll[tabindex='0']").filter({
      hasText: "npm install @abgin/css@0.1.0",
    });
    await expect(code).toBeVisible();
    await expect(code).toHaveCSS("overflow-x", "auto");
    const codeText = code.locator("code");
    await expect(codeText).toContainText("npm install @abgin/css@0.1.0");
    expect(await codeText.evaluate((element) => getComputedStyle(element).userSelect)).not.toBe(
      "none",
    );
    await code.focus();
    await expect(code).toBeFocused();

    const table = main.locator(".table-scroll[role='region'][tabindex='0']").first();
    await expect(table).toHaveCSS("overflow-x", "auto");
    await table.focus();
    await expect(table).toBeFocused();
    await expect(table.getByRole("columnheader", { name: "You have" })).toBeVisible();

    // The phone menu is a native popover, so it opens without scripts.
    const menuButton = page.getByRole("button", { name: "Open documentation menu" });
    await expect(menuButton).toBeVisible();
    await menuButton.focus();
    await page.keyboard.press("Enter");
    const menu = page.locator("#docs-sidebar");
    await expect(menu).toBeVisible();
    const navigation = menu.getByRole("navigation", { name: "Documentation", exact: true });
    await expect(
      navigation.getByRole("link", { name: "Installation", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    const disclosure = navigation.locator("details").filter({
      has: page.locator("summary").filter({ hasText: /^Components$/ }),
    });
    const summary = disclosure.locator(":scope > summary");
    await summary.focus();
    const initiallyOpen = await disclosure.evaluate(
      (element) => (element as HTMLDetailsElement).open,
    );
    await page.keyboard.press("Space");
    await expect
      .poll(() => disclosure.evaluate((element) => (element as HTMLDetailsElement).open))
      .toBe(!initiallyOpen);
    if (initiallyOpen) await page.keyboard.press("Enter");
    await checkReflow(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capture(page, info, "installation-mobile-no-javascript");

    // Inside a section, groups such as Actions are headings over their links.
    await expect(navigation.getByText("Actions", { exact: true })).toBeVisible();
    await expect(navigation.getByRole("link", { name: "Button", exact: true })).toBeVisible();
    await navigation.getByRole("link", { name: "Button", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Button", level: 1 })).toBeVisible();
    await expect(page.locator("#button-example-source")).toContainText('class="btn btn-primary"');
    await expect(page.getByRole("button", { name: "Copy example" })).toHaveCount(0);
    await expect(page.getByRole("tab", { name: "Preview" })).toHaveCount(0);
    await expect(page.locator("[data-search-trigger]")).toBeHidden();
    await expect(page.locator("[data-search-open]")).toBeHidden();
    await checkReflow(page);
    checkLocalAssets(page, evidence);
    expect(evidence.requests.filter((request) => request.type === "script")).toEqual([]);
  });
});

test("explicit Standard routes stay local and load only their intended behavior", async ({
  page,
  browser,
}, info) => {
  const evidence = observe(page);
  await page.addInitScript(() => {
    if (!PerformanceObserver.supportedEntryTypes.includes("layout-shift")) return;
    let shifts = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
        if (!shift.hadRecentInput) shifts += shift.value;
      }
    });
    observer.observe({ type: "layout-shift", buffered: true });
    Reflect.set(window, "__abginReadLayoutShift", () => shifts);
  });
  const pages = [];
  for (const route of ["/", "/docs/", installation, "/changelog/"]) {
    const offset = evidence.requests.length;
    await page.goto(route + "?appearance=standard", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-appearance", "standard");
    const requests = evidence.requests.slice(offset);
    const scripts = requests.filter((request) => request.type === "script");
    expect(
      scripts.filter((request) => /(?:button\.astro|button-example)/.test(request.path)),
    ).toEqual([]);
    const scriptsOnPage = page.locator("script[src][type='module']");
    await expect(scriptsOnPage).toHaveCount(route === installation && hasCanonicalExamples ? 2 : 1);
    await expect(page.locator("script[src*='SiteLayout.astro'][type='module']")).toHaveCount(1);
    await expect(page.locator("script[src*='CanonicalExample.astro'][type='module']")).toHaveCount(
      route === installation && hasCanonicalExamples ? 1 : 0,
    );
    await expect(page.locator("script[src]:not([type='module']), astro-island")).toHaveCount(0);
    checkLocalAssets(page, evidence);
    await checkReflow(page);
    const layoutShiftScore: number | null = await page.evaluate(() => {
      const readShift = Reflect.get(window, "__abginReadLayoutShift");
      return typeof readShift === "function" ? Number(readShift()) : null;
    });
    pages.push({ route, requests, layoutShiftScore });
  }
  await info.attach("standard-network", {
    body: JSON.stringify({ browserVersion: browser.version(), pages }),
    contentType: "application/json",
  });
});

test("Button renders Markdown and metadata and mounts accessible Tabs and Clipboard once", async ({
  page,
}) => {
  const evidence = observe(page);
  await page.addInitScript(() => {
    let calls = 0;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText(text: string): Promise<void> {
          const root = document.documentElement;
          root.dataset["clipboardCalls"] = String(++calls);
          if ("denyCopy" in root.dataset) {
            return Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
          }
          root.dataset["clipboardText"] = text;
          return Promise.resolve();
        },
      },
    });
  });
  await page.goto(button);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "Button", level: 1 })).toBeVisible();
  await expect(main.getByRole("heading", { name: "Classes", level: 2 })).toBeVisible();
  await expect(
    main
      .getByRole("table", { name: "Theme tokens used by the example" })
      .getByRole("rowheader", { name: "--ab-color-primary" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Documentation", exact: true })
      .getByRole("link", { name: "Button", exact: true }),
  ).toHaveAttribute("aria-current", "page");

  const example = page.getByRole("tablist", { name: "Button example", exact: true });
  const preview = example.getByRole("tab", { name: "Preview", exact: true });
  const code = example.getByRole("tab", { name: "Code", exact: true });
  await expect(preview).toHaveAttribute("aria-selected", "true");
  await expect(
    page.locator("#button-preview").getByRole("button", { name: "Save changes" }),
  ).toBeVisible();
  await preview.focus();
  await page.keyboard.press("ArrowRight");
  await expect(code).toBeFocused();
  await expect(code).toHaveAttribute("aria-selected", "true");

  const source = page.locator("#button-example-source");
  const expected = '<button type="button" class="btn btn-primary">Save changes</button>';
  expect(await source.textContent()).toBe(expected);
  const copy = page.getByRole("button", { name: "Copy example" });
  await copy.focus();
  await page.keyboard.press("Enter");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-clipboard-text", expected);
  await expect(root).toHaveAttribute("data-clipboard-calls", "1");
  await expect(page.locator("#button-copy-status")).toHaveText("Copied.");
  await root.evaluate((element) => {
    element.dataset["denyCopy"] = "";
  });
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-clipboard-calls", "2");
  await expect(page.locator("#button-copy-status")).toContainText(/copy.*manually/i);
  await expect(copy).toBeFocused();
  await expect(source).toBeVisible();
  expect(await source.textContent()).toBe(expected);
  checkLocalAssets(page, evidence);
});

test("the phone menu works right to left and restores keyboard focus", async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto(button + "?appearance=standard");
  const trigger = page.getByRole("button", { name: "Open documentation menu" });
  await expect(trigger).toBeVisible();
  await page.locator("html").evaluate((root) => {
    root.setAttribute("dir", "rtl");
  });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.locator("#docs-sidebar");
  await expect(menu).toBeVisible();
  expect(await menu.evaluate((element) => element.matches(":popover-open"))).toBe(true);
  // Right to left, the menu comes in from the right edge.
  const box = await menu.boundingBox();
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeGreaterThan(375 - 24);
  const close = menu.getByRole("button", { name: "Close documentation menu" });
  const links = menu.getByRole("navigation", { name: "Documentation", exact: true });
  await expect(links.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await checkReflow(page);
  await checkAccessibility(page, info, "mobile-rtl-menu");
  await capture(page, info, "button-mobile-menu-rtl");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
  await close.click();
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(trigger).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Documentation", exact: true })).toBeVisible();
});

test("CSS Glass changes material independently and respects themes and reduced preferences", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  const evidence = observe(page);
  await page.goto(button, { waitUntil: "networkidle" });
  const root = page.locator("html");
  const surface = page.locator("#site-navbar");
  const sample = page.locator("#optical-surface");
  const sampleAppearance = page.getByLabel("Sample appearance", { exact: true });
  await expect(page.getByRole("button", { name: "Appearance", exact: true })).toBeVisible();
  await expect(root).toHaveAttribute("data-appearance", "glass");
  await expect(surface).toHaveCSS("backdrop-filter", /blur\(/);
  await expect(sample).toHaveCSS("backdrop-filter", "none");
  const initial = [...evidence.requests];
  const auditActiveGlass =
    info.project.name !== "firefox" || process.env["ABGIN_RETRY_FIREFOX_GLASS"] === "1";

  await setSitePreference(page, "Appearance", "standard");
  await expect(root).toHaveAttribute("data-appearance", "standard");
  await expect(surface).toHaveCSS("backdrop-filter", "none");
  await setSitePreference(page, "Theme", "light");
  await expect(root).toHaveAttribute("data-theme", "light");
  await setSitePreference(page, "Appearance", "glass");
  await expect(root).toHaveAttribute("data-appearance", "glass");
  await expect(surface).toHaveCSS("backdrop-filter", /blur\(/);
  await sampleAppearance.selectOption("glass");
  await expect(sample).toHaveCSS("backdrop-filter", /blur\(/);
  if (auditActiveGlass) {
    const panel = await openPreferences(page);
    await checkAccessibility(page, info, "desktop-light-css-glass");
    await page.getByRole("button", { name: "Appearance", exact: true }).click();
    await expect(panel).toBeHidden();
  }

  await setSitePreference(page, "Theme", "dark");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(surface).toHaveCSS("backdrop-filter", /blur\(/);
  if (auditActiveGlass) {
    const panel = await openPreferences(page);
    await checkAccessibility(page, info, "desktop-dark-css-glass");
    await page.getByRole("button", { name: "Appearance", exact: true }).click();
    await expect(panel).toBeHidden();
  }
  await capture(page, info, "button-desktop-dark-css-glass");
  await page.locator("#button-example-title").scrollIntoViewIfNeeded();
  await capture(page, info, "button-example-desktop-dark-css-glass");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).toHaveCSS("--ab-motion-scale", "0");
  await root.evaluate((element) => {
    element.dataset["transparency"] = "reduced";
  });
  await expect(surface).toHaveCSS("backdrop-filter", "none");
  await expect(root).toHaveAttribute("data-appearance", "glass");
  await expect(page.getByRole("heading", { name: "Button", level: 1 })).toBeVisible();
  if (!auditActiveGlass) {
    await info.attach("firefox-css-glass-audit-limit", {
      body: JSON.stringify({
        skipped: [
          "light CSS Glass with blur",
          "dark CSS Glass with blur",
          "CSS Glass with reduced transparency",
        ],
        reason:
          "Headless Firefox on Windows crashed during axe analysis in both Glass rendering states.",
      }),
      contentType: "application/json",
    });
  }
  await sampleAppearance.selectOption("standard");
  await setSitePreference(page, "Appearance", "standard");
  await expect(root).toHaveAttribute("data-appearance", "standard");
  await expect(surface).toHaveCSS("backdrop-filter", "none");
  expect(evidence.requests.filter((request) => request.type === "script").length).toBeGreaterThan(
    0,
  );
  await expect(page.locator("astro-island, canvas[data-abgin-layer]")).toHaveCount(0);
  checkLocalAssets(page, evidence);
  await checkReflow(page);
  await info.attach("css-glass-network", {
    body: JSON.stringify({ initial, afterEnhancement: evidence.requests.slice(initial.length) }),
    contentType: "application/json",
  });
});

test("the Standard installation page has no automated accessibility violations", async ({
  page,
}, info) => {
  await page.goto(installation + "?appearance=standard");
  await checkAccessibility(page, info, "desktop-standard-installation");
});
