import AxeBuilder from "@axe-core/playwright";
import catalog from "@abgin/css/themes.json" with { type: "json" };
import { expect, test, type Page } from "@playwright/test";

test.use({ timezoneId: "Asia/Tehran", locale: "en-GB" });

async function open(page: Page, time = "2026-12-25T10:10:24+03:30", width = 1440) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date(time) });
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/themes/");
  await expect(page.locator("[data-today]")).toBeVisible();
}

for (const [light, hour] of [
  ["day", "10:10"],
  ["night", "21:10"],
] as const)
  test(`the stage has the light of the ${light}, and every word can be read`, async ({ page }) => {
    await open(page, `2026-12-25T${hour}:24+03:30`);
    await expect(page.locator("[data-stage]")).toHaveAttribute("data-light", light);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
  });

test("every theme has a glass, a name and a room", async ({ page }) => {
  await open(page);
  const names = await page
    .locator("[data-glass]")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  // The built-in theme isn't in the list of the package.
  expect(names).toHaveLength(catalog.themes.length + 1);
  for (const name of names) {
    await expect(page.locator(`article${name}`)).toHaveCount(1);
    await expect(page.locator(`[data-finder] a[href="${name}"]`)).toHaveCount(1);
  }
  const worn = await page
    .locator("[data-wears]")
    .evaluateAll(
      (cards) => new Set(cards.map((card) => getComputedStyle(card).backgroundColor)).size,
    );
  expect(worn).toBeGreaterThan(12);
});

test("a glass lights the room and leads to its own", async ({ page }) => {
  await open(page);
  const glass = page.locator("[data-glass='lajevard']");
  await glass.hover();
  await expect(page.locator("[data-stage]")).toHaveAttribute("data-lit", "");
  await expect(glass.getByText("Trust, in one color.")).toBeVisible();
  await glass.click();
  await expect(page.locator("#lajevard-name")).toBeInViewport();
});

test("the longest night belongs to Yalda", async ({ page }) => {
  await open(page, "2026-12-21T20:00:00+03:30");
  await expect(page.locator("[data-today] a")).toHaveText("Yalda");
  await expect(page.locator("[data-today] a")).toHaveAttribute("href", "#yalda");
});

test("a feeling picks its themes, and lets go again", async ({ page }) => {
  await open(page);
  const trust = page.getByRole("button", { name: "Trust" });
  const fits = page.locator("[data-fits]");
  await trust.click();
  await expect(trust).toHaveAttribute("aria-pressed", "true");
  await expect(fits.first()).toContainText("Lajevard");
  await page.getByRole("button", { name: "Joy" }).click();
  await expect(trust).toHaveAttribute("aria-pressed", "false");
  await expect(fits.filter({ hasText: "Lajevard" })).toHaveCount(0);
  await page.getByRole("button", { name: "Joy" }).click();
  await expect(fits).toHaveCount(0);
});

test("a room turns its card, gives its name and opens the generator", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  const room = page.locator("#caspian");
  const card = room.locator("[data-wears]");
  await expect(card).toHaveAttribute("data-theme", /-light$/);
  await room.getByRole("button", { name: "Caspian in the dark" }).click();
  await expect(card).toHaveAttribute("data-theme", /-dark$/);
  await room.getByRole("button", { name: "Use this theme: Caspian" }).click();
  const worn = (await card.getAttribute("data-theme"))?.replace("-dark", "");
  await expect(page.locator("[data-said]")).toContainText(`<html data-theme="${worn}">`);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    `@import "@abgin/css/themes/${worn}.css";`,
  );
  await room.getByRole("link", { name: "Make it yours, starting from Caspian" }).click();
  await expect(page).toHaveURL(/\/themes\/generator\/\?t=/);
});

for (const width of [360, 768, 1024, 1280, 1920])
  test(`nothing leaves a window of ${width} pixels`, async ({ page }) => {
    await open(page, undefined, width);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide).toBeLessThanOrEqual(width);
    const cut = await page
      .locator("[data-wears], .room-words, .stage-picture li")
      .evaluateAll((parts) =>
        parts
          .filter((part) => {
            const { left, right } = part.getBoundingClientRect();
            return left < -1 || right > innerWidth + 1;
          })
          .map((part) => part.outerHTML.slice(0, 90)),
      );
    expect(cut).toEqual([]);
  });
