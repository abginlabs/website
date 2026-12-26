import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import registry from "../../content-snapshot/registry.json" with { type: "json" };
import { openDocuments } from "../../scripts/documents.mjs";

const button = "/docs/components/button/";
const { partOf = {} } = openDocuments("documents", registry.frameworkVersion)?.map ?? {};
const guides = registry.documents.filter(({ kind }) => kind === "component");
const sidebar = (page: Page) =>
  page.getByRole("navigation", { name: "Documentation", exact: true });
const openGroups = (page: Page) => sidebar(page).locator("details[open] > summary").allInnerTexts();

async function expectNoSideScroll(page: Page) {
  expect(
    await page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth),
  ).toBeLessThanOrEqual(0);
}

test("the list of components leads to every guide, and the menu opens the group you read", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/");
  expect(await openGroups(page)).toEqual(["Get started"]);

  await page
    .getByRole("navigation", { name: "Documentation" })
    .getByRole("link", { name: "Components", exact: true })
    .click();
  const article = page.locator("article[data-document=components]");
  await expect(article).toBeVisible();
  const links = await article
    .locator('a[href^="/docs/components/"]')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
  const own = guides.filter(({ id }) => !(id in partOf)).map(({ route }) => route);
  expect(links.toSorted()).toEqual([...own, "/docs/components/input-kinds/"].sort());

  // Other words for a component find it too, and one result is a press of Enter away.
  const field = article.getByRole("searchbox", { name: "Find a component" });
  await field.fill("switch");
  await expect(article.getByRole("link", { name: "Toggle", exact: true })).toBeVisible();
  await expect(article.getByRole("link", { name: "Button", exact: true })).toBeHidden();
  await field.fill("unicorn");
  await expect(article.getByRole("status")).toContainText("No component is called “unicorn”.");
  await field.fill("");
  await expect(article.getByRole("status")).toBeEmpty();

  await article.getByRole("link", { name: "Tabs", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tabs", level: 1 })).toBeVisible();
  expect(await openGroups(page)).toEqual(["Get started", "Navigation"]);
  await expect(sidebar(page).getByRole("link", { name: "Tabs", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );

  // A heading reached from the contents stays clear of the bar.
  await page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link", { name: "With icons", exact: true })
    .click();
  await expect(page).toHaveURL(/#with-icons$/);
  const bar = await page.getByRole("banner").boundingBox();
  await expect
    .poll(async () => (await page.locator("#with-icons").boundingBox())?.y ?? -1)
    .toBeGreaterThanOrEqual((bar?.y ?? 0) + (bar?.height ?? 0));
});

test("dark mode turns the page and its components, and stays for the next visit", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(button);
  const root = page.locator("html");
  const stage = page.locator("docs-stage.docs-stage").first();
  const mode = page.getByRole("button", { name: "Dark mode" });
  await expect(mode).toHaveAttribute("aria-pressed", "false");
  await mode.click();
  await expect(mode).toHaveAttribute("aria-pressed", "true");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(stage).toHaveAttribute("data-theme", "dark");
  await page.goto("/docs/installation/");
  await expect(root).toHaveAttribute("data-theme", "dark");

  // Back at what the device says, the page follows the device again.
  await mode.click();
  await expect(root).toHaveAttribute("data-theme", "auto");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(mode).toHaveAttribute("aria-pressed", "true");
});

test("the phone menu works right to left and gives the focus back", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto(button);
  await page.locator("html").evaluate((root) => root.setAttribute("dir", "rtl"));
  const opener = page.getByRole("button", { name: "Open the menu" });
  await opener.press("Enter");
  const menu = page.locator("#docs-menu");
  await expect(menu).toBeVisible();
  await expect
    .poll(async () => {
      const box = await menu.boundingBox();
      return Math.round((box?.x ?? 0) + (box?.width ?? 0));
    })
    .toBe(375);
  await expect(menu.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expectNoSideScroll(page);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.press("Enter");
  await menu.getByRole("button", { name: "Close the menu" }).click();
  await expect(menu).toBeHidden();
});

test("the bar keeps its menu and its tools on a row each inside the screen at every width", async ({
  page,
}) => {
  // The style with the longest name.
  await page.addInitScript(() => {
    localStorage.setItem("abgin.docs.look", JSON.stringify({ style: "neumorphism" }));
  });
  await page.goto(button);
  for (const width of [320, 375, 430, 640, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    // Next to each other on a computer, below each other on a phone.
    for (const [row, least] of [
      [".docs-brand, .docs-links a", 5],
      [":is(.docs-menu-button, .docs-find, .docs-tools > *):not([popover])", 4],
    ] as const) {
      const boxes = await page
        .getByRole("banner")
        .locator(row)
        .evaluateAll((all) =>
          all
            .filter((node) => node.checkVisibility())
            .map((node) => node.getBoundingClientRect().toJSON() as DOMRect),
        );
      expect(boxes.length, `${row} at ${width}px`).toBeGreaterThanOrEqual(least);
      expect(Math.min(...boxes.map(({ left }) => left)), `${width}px`).toBeGreaterThanOrEqual(0);
      expect(Math.max(...boxes.map(({ right }) => right)), `${width}px`).toBeLessThanOrEqual(width);
      const middles = boxes.map(({ top, height }) => top + height / 2);
      expect(Math.max(...middles) - Math.min(...middles), `${width}px`).toBeLessThanOrEqual(2);
    }
    await expectNoSideScroll(page);
  }
});

test("wide tables of the API and the guides scroll by themselves", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/api/");
  const api = page.getByRole("main");
  await expect(api.getByRole("heading", { name: "TypeScript signatures", level: 2 })).toBeVisible();
  await expect(api).toContainText("configure(");
  await expect(api.locator(".source-note a")).toHaveAttribute(
    "href",
    new RegExp("/blob/" + registry.revision + "/docs/public-api.json$"),
  );
  await expectNoSideScroll(page);

  await page.goto("/docs/api/configuration/");
  const table = page.locator("main .source-article .table-scroll").first();
  await table.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expectNoSideScroll(page);
});

test("the pages load nothing from elsewhere and don't jump while they load", async ({ page }) => {
  const problems: string[] = [];
  const origins = new Set<string>();
  page.on("request", (request) => origins.add(new URL(request.url()).origin));
  page.on("pageerror", (error) => problems.push(error.message));
  await page.addInitScript(() => {
    let moved = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) moved += (entry as unknown as { value: number }).value;
    }).observe({ type: "layout-shift", buffered: true });
    Reflect.set(window, "moved", () => moved);
  });
  for (const route of [
    "/docs/",
    "/docs/installation/",
    "/docs/glass/renderer/",
    button,
    "/changelog/",
  ]) {
    await page.goto(route, { waitUntil: "networkidle" });
    const moved = await page.evaluate(() => (Reflect.get(window, "moved") as () => number)());
    expect(moved, route).toBeLessThan(0.02);
  }
  expect([...origins]).toEqual([new URL(page.url()).origin]);
  expect(problems).toEqual([]);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the ${colorScheme} pages pass the automatic accessibility checks`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const route of [
      "/docs/",
      "/docs/installation/",
      "/docs/components/",
      "/docs/glass/renderer/",
      button,
      "/changelog/",
    ]) {
      await page.goto(route, { waitUntil: "networkidle" });
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html.slice(0, 160))]),
        route,
      ).toEqual([]);
    }
  });
}

test("the pages work when the browser stores nothing", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage is off", "SecurityError");
      },
    });
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(button);
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(problems).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the menu, the code and the samples are all there", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(button);
    const main = page.getByRole("main");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(main).toBeFocused();
    await expect(main.getByRole("button", { name: "Send invoice" })).toBeVisible();
    await expect(main.getByRole("region", { name: "Code of Basic" })).toContainText(
      'class="btn btn-primary"',
    );
    // What needs a script isn't offered.
    await expect(page.locator("[data-search-trigger]")).toBeHidden();
    await expect(page.locator("[data-docs-mode]")).toBeHidden();
    await expect(page.getByRole("button", { name: "Theme" })).toHaveCount(0);
    await expect(main.getByRole("button", { name: "Copy the code" })).toHaveCount(0);
    await expectNoSideScroll(page);

    await page.getByRole("button", { name: "Open the menu" }).press("Enter");
    const menu = page.locator("#docs-menu");
    await menu.locator("summary", { hasText: "Text fields" }).press("Enter");
    await menu.getByRole("link", { name: "Code entry", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Code entry", level: 1 })).toBeVisible();
    await expectNoSideScroll(page);
  });
});
