import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const triggerSelector = "#documentation-search-trigger";
// On phones search moves out of the app bar to the button beside the tab bar.
const phoneTriggerSelector = "#site-tabbar [data-search-open]";
const dialogSelector = "[data-documentation-search]";
const routeManifest = "**/pagefind/routes.json";

async function audit(page: Page, info: TestInfo, target: string, state: string) {
  const result = await new AxeBuilder({ page }).include(target).withTags(wcagTags).analyze();
  await info.attach(state + "-accessibility", {
    body: JSON.stringify({
      state,
      violations: result.violations,
      incomplete: result.incomplete.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
      passed: result.passes.map(({ id }) => id),
    }),
    contentType: "application/json",
  });
  expect.soft(result.violations, state).toEqual([]);
}

async function auditResultContrast(page: Page, info: TestInfo, state: string) {
  const ratios = await page
    .locator("[data-search-results] a")
    .first()
    .evaluate((link) => {
      const surface = link.closest(".search-content")!;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const paint = canvas.getContext("2d", { willReadFrequently: true })!;
      const read = (color: string) => {
        paint.clearRect(0, 0, 1, 1);
        paint.fillStyle = color;
        paint.fillRect(0, 0, 1, 1);
        return [...paint.getImageData(0, 0, 1, 1).data];
      };
      const luminance = ([red, green, blue]: number[]) => {
        const linear = (value: number) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * linear(red!) + 0.7152 * linear(green!) + 0.0722 * linear(blue!);
      };
      const compose = (foreground: number[], background: number[]) =>
        background.slice(0, 3).map((channel, index) => {
          const opacity = foreground[3]! / 255;
          return foreground[index]! * opacity + channel * (1 - opacity);
        });

      return Object.fromEntries(
        [".search-result-title", ".search-result-meta", ".search-result-excerpt", "mark"].map(
          (selector) => {
            const sample = link.querySelector(selector)!;
            const layers: number[][] = [];
            for (let node = sample; node !== surface; node = node.parentElement!) {
              layers.unshift(read(getComputedStyle(node).backgroundColor));
            }
            const paper = read(getComputedStyle(surface).backgroundColor);
            if (paper[3] !== 255)
              throw new Error("Result contrast requires an opaque reading surface");
            const opaque = layers.reduce((base, layer) => compose(layer, base), paper);
            const text = compose(read(getComputedStyle(sample).color), opaque);
            const light = luminance(text);
            const dark = luminance(opaque);
            return [selector, (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05)];
          },
        ),
      );
    });
  await info.attach(state + "-result-contrast", {
    body: JSON.stringify({ state, ratios }),
    contentType: "application/json",
  });
  for (const [sample, ratio] of Object.entries(ratios)) {
    expect.soft(ratio, state + " " + sample).toBeGreaterThanOrEqual(4.5);
  }
}

test("search trigger and initial, loading, results and empty states pass WCAG axe checks", async ({
  browser,
  baseURL,
}, info) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  try {
    const auditPage = await context.newPage();
    const { promise: releaseManifest, resolve: resumeManifest } = Promise.withResolvers<void>();
    await auditPage.route(routeManifest, async (route) => {
      await releaseManifest;
      await route.continue();
    });
    await auditPage.goto("/docs/?theme=light&appearance=standard");
    const trigger = auditPage.locator(triggerSelector);
    await expect(trigger).toBeVisible();
    await audit(auditPage, info, triggerSelector, "desktop-light-standard-trigger");
    await trigger.click();
    const dialog = auditPage.locator(dialogSelector);
    const input = dialog.getByRole("searchbox", { name: "Search terms" });
    await expect(dialog.locator('[data-search-state="initial"]')).toBeVisible();
    await audit(auditPage, info, dialogSelector, "desktop-light-standard-initial");

    try {
      await input.fill("Button");
      await expect(dialog.locator('[data-search-state="loading"]')).toBeVisible();
      await audit(auditPage, info, dialogSelector, "desktop-light-standard-loading");
    } finally {
      resumeManifest();
    }

    const results = dialog.locator("[data-search-results] a");
    await expect(results.first()).toHaveAttribute("href", "/docs/components/button/");
    await audit(auditPage, info, dialogSelector, "desktop-light-standard-results");
    await auditResultContrast(auditPage, info, "desktop-light-standard-results");
    await input.fill("florpzmurk24719");
    await expect(dialog.locator('[data-search-state="empty"]')).toBeVisible();
    await audit(auditPage, info, dialogSelector, "desktop-light-standard-empty");
  } finally {
    await context.close();
  }
});

test("search results and recovery pass WCAG axe checks at a narrow dark CSS Glass viewport", async ({
  browser,
  baseURL,
}, info) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 700 },
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  try {
    const url = "/docs/?theme=dark&appearance=glass";
    const auditPage = await context.newPage();
    await auditPage.goto(url);
    await expect(auditPage.locator("html")).toHaveAttribute("data-appearance", "glass");
    await auditPage.locator(phoneTriggerSelector).click();
    const dialog = auditPage.locator(dialogSelector);
    await dialog.getByRole("searchbox", { name: "Search terms" }).fill("btn-primary");
    await expect(dialog.locator("[data-search-results] a").first()).toHaveAttribute(
      "href",
      "/docs/components/button/#classes",
    );
    await audit(auditPage, info, dialogSelector, "narrow-dark-css-glass-results");
    await auditResultContrast(auditPage, info, "narrow-dark-css-glass-results");
    await auditPage.close();

    const recoveryPage = await context.newPage();
    await recoveryPage.route(routeManifest, (route) => route.abort());
    await recoveryPage.goto(url);
    await recoveryPage.locator(phoneTriggerSelector).click();
    const recoveryDialog = recoveryPage.locator(dialogSelector);
    await recoveryDialog.getByRole("searchbox", { name: "Search terms" }).fill("Button");
    await expect(recoveryDialog.locator('[data-search-state="failure"]')).toBeVisible();
    await audit(recoveryPage, info, dialogSelector, "narrow-dark-css-glass-failure");
  } finally {
    await context.close();
  }
});
