import AxeBuilder from "@axe-core/playwright";
import { ABOUTS } from "@abgin/widgets/about";
import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, time = "2026-12-25T10:10:24+03:30") {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date(time) });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/widgets/");
  await expect(page.locator("body[data-hour]")).toBeVisible();
}
const angle = (page: Page, hand: string) =>
  page
    .locator(`.dial-metal [data-hand="${hand}"]`)
    .evaluate((element) => parseFloat(getComputedStyle(element).rotate));

test.describe("in Tehran", () => {
  test.use({ timezoneId: "Asia/Tehran", locale: "en-GB" });

  test("the dial and its widgets show the time of the device", async ({ page }) => {
    await open(page);
    await expect(page.locator(".dial-now")).toContainText("10:10");
    await expect(page.locator(".dial-now")).toContainText("Tehran time");
    // The clock runs while the page loads.
    expect(Math.abs((await angle(page, "hour")) - 305.2)).toBeLessThan(1);
    expect(Math.abs((await angle(page, "minute")) - 62.4)).toBeLessThan(6);
    await expect(page.locator("body")).toHaveAttribute("data-hour", "day");
    await expect(page.locator(".dial .widget-goal .widget-value")).toHaveText("42%");
    await expect(page.locator(".dial [aria-current='time']")).toContainText("Design review");
    await page.clock.runFor(11 * 3_600_000);
    await expect(page.locator(".dial-now")).toContainText("21:10");
    await expect(page.locator("body")).toHaveAttribute("data-hour", "night");
    await expect(page.locator("[data-trays]")).toHaveAttribute("data-theme", "dark");
  });

  for (const [name, time] of [
    ["dawn", "06:20"],
    ["day", "11:00"],
    ["gold", "17:00"],
    ["dusk", "19:00"],
    ["night", "23:00"],
  ] as const)
    test(`every word can be read at ${name}`, async ({ page }) => {
      await open(page, `2026-12-25T${time}:00+03:30`);
      await expect(page.locator("body")).toHaveAttribute("data-hour", name);
      const { violations } = await new AxeBuilder({ page })
        .exclude(".tray-live")
        .exclude(".sizes-live")
        .analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([]);
    });
});

test.describe("in New York", () => {
  test.use({ timezoneId: "America/New_York", locale: "en-US" });
  test("the same moment is another time", async ({ page }) => {
    await open(page);
    await expect(page.locator(".dial-now")).toContainText("1:40 AM");
    await expect(page.locator(".dial-now")).toContainText("New York time");
  });
});

test("the bar leads to the generator and down to the widgets", async ({ page }) => {
  await open(page);
  const bar = page.getByRole("navigation", { name: "Widgets" });
  await expect(bar.getByRole("link", { name: "Widget generator" })).toHaveAttribute(
    "href",
    "/widgets/generator/",
  );
  await expect(bar.getByRole("link", { name: "Docs of the widgets" })).toHaveAttribute(
    "href",
    "/docs/widgets/",
  );
  await bar.getByRole("link", { name: "See the widgets" }).click();
  await expect(page.locator("#sizes-title")).toBeInViewport();
});

test("every widget has its place, rests in metal and shows its color", async ({ page }) => {
  await open(page);
  const places = page.locator("[data-trays] li[data-widget]");
  await expect(places).toHaveCount(Object.keys(ABOUTS).length);
  const filter = (name: string) =>
    page
      .locator(`[data-trays] li[data-widget="${name}"] .tray-live`)
      .evaluate((element) => getComputedStyle(element).filter);
  expect(await filter("rings")).toContain("grayscale(0)");
  expect(await filter("number")).toContain("grayscale(1)");
  await page.locator('[data-trays] li[data-widget="number"]').hover();
  await expect.poll(() => filter("number")).toContain("grayscale(0)");
});

test("a finish goes to every widget and along to the generator", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Jelly" }).click();
  for (const wall of await page.locator("[data-wall]").all())
    await expect(wall).toHaveAttribute("data-style", "jelly");
  await expect(page.getByRole("link", { name: "Make Weather yours" })).toHaveAttribute(
    "href",
    /\/widgets\/generator\/\?widget=weather&style=jelly$/,
  );
});

test("nothing leaves the window, from a phone to a wide desk", async ({ page }) => {
  await open(page);
  for (const width of [360, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      `${width} px`,
    ).toBeLessThanOrEqual(0);
  }
});
