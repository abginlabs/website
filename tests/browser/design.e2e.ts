import { expect, test, type Page } from "@playwright/test";

test.use({ deviceScaleFactor: 2 });

const docs = "/docs/";
const installation = "/docs/installation/";

async function selectedArtwork(page: Page) {
  const image = page.locator("#site-artwork img");
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute("alt", "");
  await expect
    .poll(() =>
      image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0),
    )
    .toBe(true);
  return image.evaluate((element: HTMLImageElement) => new URL(element.currentSrc).pathname);
}

test("documentation selects one local artwork variant for each theme and viewport", async ({
  page,
  browser,
}) => {
  const requests = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "image") requests.add(request.url());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(docs);
  const base = page.url();
  const wideLight = await selectedArtwork(page);
  expect([...requests]).toContain(new URL(wideLight, base).href);
  expect([...requests].filter((path) => path.includes("light"))).toHaveLength(1);
  expect([...requests].filter((path) => path.includes("dark"))).toEqual([]);

  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => selectedArtwork(page)).not.toBe(wideLight);
  const wideDark = await selectedArtwork(page);

  const compactDark = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    colorScheme: "dark",
  });
  const mobileRequests = new Set<string>();
  try {
    compactDark.on("request", (request) => {
      if (request.resourceType() === "image") mobileRequests.add(request.url());
    });
    await compactDark.goto(base);
    const mobilePath = await selectedArtwork(compactDark);
    expect(mobilePath).not.toBe(wideLight);
    expect(mobilePath).not.toBe(wideDark);
    expect([...mobileRequests]).toContain(new URL(mobilePath, base).href);
    expect([...mobileRequests].filter((path) => path.includes("dark"))).toHaveLength(1);
    expect([...mobileRequests].filter((path) => path.includes("light"))).toEqual([]);
    await expect(compactDark.locator("html")).toHaveAttribute("data-appearance", "glass");
    expect(
      await compactDark.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth),
    ).toBe(0);
  } finally {
    await compactDark.close();
  }
});

test("pinned headings remain visible after a native outline jump", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(installation);
  const outline = page.getByRole("navigation", { name: "On this page" });
  const jump = outline.getByRole("link", { name: /Theme, direction, appearance/ });
  const anchor = await jump.getAttribute("href");
  expect(anchor).toMatch(/^#/);
  await jump.focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => new URL(page.url()).hash).toBe(anchor);
  const heading = page.getByRole("heading", { level: 2, name: /Theme, direction, appearance/ });
  await expect(heading).toBeInViewport();
  const headerEnd = await page
    .getByRole("banner")
    .evaluate((element) => element.getBoundingClientRect().bottom);
  const headingStart = await heading.evaluate((element) => element.getBoundingClientRect().top);
  expect(headingStart).toBeGreaterThanOrEqual(headerEnd - 1);
});

test("the floating Navbar contains its wordmark and navigation links at narrow and wide widths", async ({
  page,
}) => {
  await page.goto(docs);
  const bar = page.locator("#site-navbar");
  await expect(bar).toBeVisible();
  await expect(bar.getByRole("button", { name: "Appearance", exact: true })).toBeVisible();
  await expect(
    bar.getByRole("button", { name: "Search documentation", exact: true }),
  ).toBeVisible();
  for (const width of [320, 369, 390, 416, 417, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => window.innerWidth)).toBe(width);
    const geometry = await bar.evaluate((element) => {
      const frame = element.getBoundingClientRect();
      const controls = element.querySelectorAll(
        ".navbar-brand, .navbar-link, .search-trigger, .appearance-toggle",
      );
      const controlBoxes = Array.from(controls, (control) => control.getBoundingClientRect());
      const overflow = controlBoxes.map((box) => {
        return Math.max(
          0,
          frame.left - box.left,
          box.right - frame.right,
          frame.top - box.top,
          box.bottom - frame.bottom,
        );
      });
      const sections = element.querySelectorAll(
        ":scope > .navbar-brand, :scope > .navbar-items, :scope > .navbar-end",
      );
      const rowCenters = Array.from(sections, (section) => {
        const box = section.getBoundingClientRect();
        return box.top + box.height / 2;
      });
      return {
        overflow,
        rowCenters,
        controlCenters: controlBoxes.map((box) => box.top + box.height / 2),
      };
    });
    expect(geometry.overflow).toHaveLength(5);
    expect(Math.max(...geometry.overflow)).toBeLessThanOrEqual(1);
    expect(geometry.rowCenters).toHaveLength(3);
    expect(Math.max(...geometry.rowCenters) - Math.min(...geometry.rowCenters)).toBeLessThanOrEqual(
      6,
    );
    expect(
      Math.max(...geometry.controlCenters) - Math.min(...geometry.controlCenters),
      `controls share one row at ${width}px`,
    ).toBeLessThanOrEqual(6);
  }
});
