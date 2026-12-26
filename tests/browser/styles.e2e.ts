import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const names = ["Standard", "Glass", "Neumorphism", "Clay", "Jelly", "Skeuo"];

test.beforeEach(async ({ page }) => {
  await page.goto("/styles/");
});

test("the switch puts out the light, and is made of the style people pick", async ({ page }) => {
  const hand = page.getByRole("switch", { name: "The light in the room" });
  const picture = page.locator(".switch-scene img").last();
  await expect(hand).toHaveAttribute("aria-checked", "true");
  await hand.click();
  await expect(hand).toHaveAttribute("aria-checked", "false");
  await expect(picture).toHaveAttribute("src", /glass-(wide|tall)-off/);
  await expect(page.locator("body")).toHaveAttribute("data-room", "off");
  await page.getByRole("radio", { name: "Clay" }).check({ force: true });
  await expect(picture).toHaveAttribute("src", /clay-(wide|tall)-off/);
  await expect(page.locator(".switch-scene :is(img, picture)")).toHaveCount(1);
});

test("the switch and its materials work from the keyboard", async ({ page }) => {
  const hand = page.getByRole("switch", { name: "The light in the room" });
  await hand.focus();
  await page.keyboard.press("Space");
  await expect(hand).toHaveAttribute("aria-checked", "false");
  // Past the two links of the first screen.
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Glass" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio", { name: "Neumorphism" })).toBeChecked();
  await expect(page.locator(".switch-scene img").last()).toHaveAttribute("src", /neumorphism-/);
});

test("each style has its part, its uses, and a piece of an app that wears it", async ({ page }) => {
  for (const name of names) {
    const chapter = page.getByRole("article", { name, exact: true });
    await expect(chapter.getByRole("heading", { name: "At its best in" })).toBeAttached();
    await expect(chapter.getByRole("listitem")).toHaveCount(3);
    await expect(chapter.locator(`[data-style="${name.toLowerCase()}"] .card`)).toBeAttached();
  }
});

test("the pieces answer: a lesson, a song, a recording", async ({ page }) => {
  const lesson = page.locator("[data-lesson]");
  await lesson.getByRole("button", { name: "8" }).click();
  await expect(lesson.getByRole("status")).toContainText("Almost");
  await lesson.getByRole("button", { name: "7" }).click();
  await expect(lesson.getByRole("status")).toContainText("Yes, seven");
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Record" }).click();
  await expect(page.getByText("Recording", { exact: true })).toBeVisible();
});

test("the sentence ends with the style that fits", async ({ page }) => {
  await page.getByLabel("I’m making").selectOption({ label: "a synthesizer" });
  await expect(page.locator(".chooser-style:visible")).toHaveText(["Then start with Skeuo."]);
});

test("more is coming, and the ways on lead somewhere", async ({ page, request }) => {
  const next = page.getByRole("region", { name: "More coming" });
  for (const link of await next.getByRole("link").all()) {
    const href = await link.getAttribute("href");
    expect((await request.get(href ?? "")).status(), href ?? "").toBe(200);
  }
});

for (const [width, height] of [
  [1440, 900],
  [1024, 768],
  [360, 640],
] as const) {
  test(`nothing sticks out at ${width} pixels, and a screen reader can read it`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide).toBeLessThanOrEqual(width);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
  });
}
