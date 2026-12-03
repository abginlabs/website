import { expect, test, type Page } from "@playwright/test";

function controls(page: Page) {
  const trigger = page.getByRole("button", { name: "Search documentation", exact: true });
  const dialog = page.getByRole("dialog", { name: "Search documentation" });
  return {
    trigger,
    dialog,
    input: dialog.getByRole("searchbox", { name: "Search terms" }),
    results: dialog.locator("[data-search-results] a"),
  };
}

test("loads Pagefind on a query and supports shortcuts and native keyboard navigation", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    requests.push(new URL(request.url()).pathname);
  });
  const searchAssets = () =>
    requests.filter(
      (path) => path.startsWith("/pagefind/") || /\/[^/]*search[^/]*\.(js|css)$/.test(path),
    );
  await page.goto("/docs/?appearance=standard");
  const { trigger, dialog, input, results } = controls(page);
  await expect(trigger).toBeVisible();
  expect(searchAssets()).toEqual([]);
  await trigger.focus();
  await page.keyboard.press("Control+k");
  await expect(input).toBeFocused();
  await expect(dialog.locator('[data-search-state="initial"]')).toBeVisible();
  expect(searchAssets().some((path) => path.startsWith("/pagefind/"))).toBe(false);
  expect(searchAssets().some((path) => path.endsWith(".css"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Meta+k");
  await input.fill("btn-primary");
  const destination = "/docs/components/button/#classes";
  await expect(results.first()).toHaveAttribute("href", destination);
  expect(requests).toContain("/pagefind/pagefind.js");
  expect(requests.some((path) => path.includes("/optical-preview."))).toBe(false);
  await expect(dialog.getByRole("status")).toContainText(/results? shown/);
  await input.press("ArrowDown");
  await expect(results.first()).toBeFocused();
  await results.first().press("ArrowUp");
  await expect(input).toBeFocused();
  await input.press("ArrowDown");
  await results.first().press("Enter");
  await expect(page).toHaveURL(new RegExp(destination + "$"));
  await expect(page.locator("#classes")).toBeVisible();
});

test("keeps Changelog results separate and renders highlights without inserting HTML", async ({
  page,
}) => {
  await page.goto("/docs/");
  const { trigger, dialog, input, results } = controls(page);
  await trigger.click();
  await input.fill("Button");
  await expect(results.first()).toHaveAttribute("href", /^\/docs\/components\/button\//);
  await expect(results.first().locator("mark").first()).toBeVisible();
  await dialog.locator('[data-search-scope][value="changelog"]').check();
  await input.fill('"low-contrast text"');
  // The release, or the New, Improved, or Fixed group inside it.
  await expect(results.first()).toHaveAttribute("href", /^\/changelog\/#unreleased(?:-[a-z]+)?$/);
  await expect(dialog.locator('[data-search-results] a:not([href^="/changelog/"])')).toHaveCount(0);

  await input.fill('<img src=x onerror="window.abginSearchProbe=1">florpzmurk24719');
  await expect(dialog.locator('[data-search-state="empty"]')).toBeVisible();
  await expect(dialog.locator("[data-search-results] img")).toHaveCount(0);
  await expect(results).toHaveCount(0);
  expect(await page.evaluate(() => Reflect.has(window, "abginSearchProbe"))).toBe(false);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(input).toHaveValue("");
  await expect(dialog.locator('[data-search-scope][value="documentation"]')).toBeChecked();
});

test("shows loading, recovers from index failure, and shows only the latest query", async ({
  page,
}) => {
  let release!: () => void;
  const stalled = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = page.waitForRequest("**/pagefind/routes.json");
  await page.route("**/pagefind/routes.json", async (route) => {
    await stalled;
    await route.abort();
  });
  await page.goto("/docs/");
  const { trigger, dialog, input, results } = controls(page);
  await trigger.click();
  await input.fill("Button");
  try {
    await requested;
    await expect(dialog.locator('[data-search-state="loading"]')).toBeVisible();
  } finally {
    release();
  }
  await expect(dialog.locator('[data-search-state="failure"]')).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Browse the documentation" })).toHaveAttribute(
    "href",
    "/docs/",
  );
  await page.unroute("**/pagefind/routes.json");
  await dialog.getByRole("button", { name: "Retry" }).click();
  await expect(results.first()).toHaveAttribute("href", /^\/docs\/components\/button\//);
  await input.fill("Drawer");
  await input.fill("--ab-background-scrim");
  await expect(results.first()).toHaveAttribute("href", /^\/docs\/glass\/background\//);
  await input.fill("Tooltip");
  await input.press("Escape");
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(input).toHaveValue("");
  await expect(results).toHaveCount(0);
});

test("keeps search and documentation navigation usable without horizontal overflow at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/docs/installation/?theme=dark&appearance=glass");
  const { trigger, dialog, input, results } = controls(page);
  const menu = page.locator("#docs-sidebar");
  await page.getByRole("button", { name: "Open documentation menu" }).click();
  await expect(menu).toBeVisible();
  // The shortcut still reaches search, and the open menu steps aside for it.
  await page.keyboard.press("Control+k");
  await expect(input).toBeFocused();
  await expect(menu).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  // On phones the search button sits beside the tab bar.
  await expect(trigger).toHaveAttribute("data-search-open");
  await trigger.click();
  await expect(input).toBeFocused();
  await input.fill("@abgin/ui/modal");
  await expect(results.first()).toHaveAttribute("href", /^\/docs\//);
  expect(
    await dialog.evaluate((element) => {
      const { left, right } = element.getBoundingClientRect();
      return left >= 0 && right <= document.documentElement.clientWidth;
    }),
  ).toBe(true);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(trigger).toBeFocused();
});

test.describe("JavaScript-free documentation", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps ordinary documentation links available", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(new URL(request.url()).pathname));
    await page.goto("/docs/");
    const { trigger } = controls(page);
    await expect(trigger).toBeHidden();
    const guide = page.locator('a[href="/docs/installation/"]').filter({ visible: true }).first();
    await expect(guide).toBeVisible();
    await guide.click();
    await expect(page).toHaveURL(/\/docs\/installation\/$/);
    expect(requests.some((path) => path.startsWith("/pagefind/"))).toBe(false);
  });
});
