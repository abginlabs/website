import { expect, test } from "@playwright/test";
import framework from "../../framework.lock.json" with { type: "json" };

test("every release can be reached from the contents by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/changelog/");
  const headings = page.getByRole("article").getByRole("heading", { level: 2 });
  const contents = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
  expect(await contents.allInnerTexts()).toEqual(await headings.allInnerTexts());
  // What comes next may stand above the newest release.
  await expect(headings.filter({ hasNotText: "Unreleased" }).first()).toContainText(
    framework.frameworkVersion,
  );

  await contents.nth(2).press("Enter");
  await expect(headings.nth(2)).toBeInViewport();
  const bar = await page.getByRole("banner").boundingBox();
  const heading = await headings.nth(2).boundingBox();
  expect(heading?.y ?? 0).toBeGreaterThanOrEqual((bar?.height ?? 0) - 1);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the releases are readable on a narrow dark phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 840 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/changelog/");
    await expect(
      page.getByRole("heading", { name: framework.frameworkVersion, level: 2 }),
    ).toBeVisible();
    expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(320);
  });
});
