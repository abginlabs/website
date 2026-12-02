import { expect, test } from "@playwright/test";
import registry from "../../content-snapshot/registry.json" with { type: "json" };

const catalog = "/docs/components/";
const guides = registry.documents.filter(({ kind }) => kind === "component");

test("the complete catalog connects to generated pages and open navigation branches", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const response = await page.goto(catalog);
  expect(response?.ok()).toBe(true);
  const article = page.locator("article[data-document=components]");
  const links = await article
    .locator('.source-article a[href^="/docs/components/"]')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
  expect(links).toEqual(guides.map(({ route }) => route));
  await article.getByRole("link", { name: "Tabs", exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/components\/tabs\/$/);
  await expect(page.getByRole("heading", { name: "Tabs", level: 1 })).toBeVisible();

  const sidebar = page.locator(".docs-sidebar");
  const navigation = sidebar.getByRole("navigation", { name: "Documentation", exact: true });
  const active = navigation.getByRole("link", { name: "Tabs", exact: true });
  await expect(active).toHaveAttribute("aria-current", "page");
  expect(
    await active.evaluate((node) => {
      const group = node.closest("details");
      const parent = group?.parentElement?.closest("details");
      return [group, parent].map((branch) => branch?.open);
    }),
  ).toEqual([true, true]);

  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb", exact: true });
  await expect(breadcrumb.getByText("Navigation", { exact: true })).toBeVisible();
  await expect(breadcrumb.getByRole("link", { name: "Components" })).toHaveAttribute(
    "href",
    catalog,
  );
  await expect(breadcrumb.locator("[aria-current=page]")).toHaveText("Tabs");

  const outline = page.locator(".docs-toc").getByRole("navigation", { name: "On this page" });
  await outline.getByRole("link", { name: "Accessibility", exact: true }).click();
  await expect(page).toHaveURL(/#accessibility$/);
  await expect(page.locator("#accessibility")).toBeInViewport();

  const reading = page.getByRole("navigation", { name: "Read next or previous" });
  await expect(reading.locator("a[rel=prev]")).toHaveAttribute(
    "href",
    "/docs/components/pagination/",
  );
  await reading.locator("a[rel=next]").click();
  await expect(page).toHaveURL(/\/docs\/components\/toolbar\/$/);
  await expect(page.getByRole("heading", { name: "Toolbar", level: 1 })).toBeVisible();
});

test("the API and long guide tables stay local and keyboard-scrollable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/api/?appearance=standard");
  await expect(page.getByRole("heading", { name: "API reference", level: 1 })).toBeVisible();
  const api = page.getByRole("main");
  await expect(api.getByRole("heading", { name: "TypeScript signatures", level: 2 })).toBeVisible();
  await expect(api).toContainText("configure(");
  await expect(api.locator(".source-note a")).toHaveAttribute(
    "href",
    new RegExp("/blob/" + registry.revision + "/docs/public-api.json$"),
  );

  await page.goto("/docs/glass/renderer/?appearance=standard");
  const wideTable = page.locator("main .source-article .table-scroll").first();
  await expect(wideTable).toHaveAttribute("tabindex", "0");
  const { content, viewport } = await wideTable.evaluate((table) => ({
    content: table.scrollWidth,
    viewport: table.clientWidth,
  }));
  expect(content).toBeGreaterThan(viewport);
  await wideTable.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => wideTable.evaluate((table) => table.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("a narrow JavaScript-free guide exposes nested navigation and a local outline", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/docs/components/kbd/");
    const native = page.locator(".docs-native-menu");
    await native.locator(":scope > summary").focus();
    await page.keyboard.press("Enter");
    await expect(native).toHaveAttribute("open", "");
    await expect(native.getByRole("link", { name: "Keyboard key", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const menu = native.getByRole("navigation", { name: "Documentation" });
    await expect(menu.getByText("Optional presentation components", { exact: true })).toBeVisible();
    await native.locator(":scope > summary").click();

    const outline = page.locator(".docs-inline-outline");
    await outline.locator(":scope > summary").focus();
    await page.keyboard.press("Enter");
    await outline.getByRole("link", { name: "Accessibility", exact: true }).click();
    await expect(page).toHaveURL(/#accessibility$/);
    await expect(page.locator("#accessibility")).toBeInViewport();
    await expect(page.locator("button#documentation-menu-trigger")).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
