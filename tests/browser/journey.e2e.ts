// The rules of contracts/JOURNEY_CONTRACT.md that a test can see.
import { expect, test, type Page } from "@playwright/test";

const menu = [
  ["Docs", "/docs/"],
  ["Styles", "/styles/"],
  ["Themes", "/themes/"],
  ["Widgets", "/widgets/"],
];
/** One page of every kind, and the place in the menu that is marked on it. */
const pages = [
  ["/", undefined],
  ["/styles/", "Styles"],
  ["/themes/", "Themes"],
  ["/widgets/", "Widgets"],
  ["/docs/", "Docs"],
  ["/docs/installation/", "Docs"],
  ["/docs/components/", "Docs"],
  ["/docs/components/button/", "Docs"],
  ["/docs/styling/themes/", "Docs"],
  ["/changelog/", "Docs"],
] as const;

const links = (page: Page) =>
  page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link")
    .evaluateAll((all) =>
      all.map((link) => [
        link.textContent!.trim(),
        new URL((link as HTMLAnchorElement).href).pathname,
      ]),
    );

for (const [name, width, height] of [
  ["a computer", 1440, 900],
  ["a phone", 360, 740],
] as const) {
  test(`every page has the same menu and the search on ${name}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height });
    for (const [route, marked] of pages) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(await links(page), route).toEqual(menu);
      const main = page.getByRole("navigation", { name: "Main", exact: true });
      for (const link of await main.getByRole("link").all())
        await expect(link, route).toBeInViewport({ ratio: 1 });
      const current = main.locator("[aria-current]");
      if (marked) await expect(current, route).toHaveText(marked);
      else await expect(current, route).toHaveCount(0);
      await expect(page.locator("[data-search-trigger]"), route).toBeInViewport({ ratio: 1 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        route,
      ).toBeLessThanOrEqual(0);
    }
  });
}

test("the search opens from the home page with the keyboard and leads to a component", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-search-trigger]")).toBeVisible();
  await page.keyboard.press("Control+K");
  const field = page.getByRole("dialog").getByRole("searchbox");
  await expect(field).toBeFocused();
  await field.fill("button");
  await expect(page.getByRole("dialog").getByRole("link").first()).toContainText("Button");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/docs\/components\/button\/$/);
});
