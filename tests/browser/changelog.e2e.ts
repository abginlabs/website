import { expect, test } from "@playwright/test";
import framework from "../../framework.lock.json" with { type: "json" };

const versions = (page: import("@playwright/test").Page) =>
  page.getByRole("article").getByRole("heading", { level: 2 });

test("the newest version is open, and every other one opens from the contents by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/changelog/");
  const headings = versions(page);
  const contents = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
  expect(await contents.allInnerTexts()).toEqual(await headings.allInnerTexts());
  await expect(headings.first()).toHaveText(framework.frameworkVersion);

  const old = page.locator("details", { has: page.locator('[id="release-0.4.0"]') });
  const update = old.getByRole("heading", { name: "How to update" });
  await expect(update).toBeHidden();
  await contents.filter({ hasText: "0.4.0" }).press("Enter");
  await expect(update).toBeVisible();
  await expect(old.getByRole("heading", { level: 2 })).toBeInViewport();
  const bar = await page.getByRole("banner").boundingBox();
  const heading = await old.getByRole("heading", { level: 2 }).boundingBox();
  expect(heading?.y ?? 0).toBeGreaterThanOrEqual((bar?.height ?? 0) - 1);
});

test("the sentences about older versions stand below each other", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/changelog/");
  const starts = await page
    .locator(".docs-releases summary p")
    .evaluateAll((lines) => lines.map((line) => Math.round(line.getBoundingClientRect().left)));
  expect(new Set(starts).size).toBe(1);
});

test("what is new is shown as real components that lead to their pages", async ({ page }) => {
  await page.goto("/changelog/#release-0.4.0-new");
  const parts = page.locator('[id="release-0.4.0-new"] + ul > li');
  // The address opened the row of that version.
  await expect(parts.first()).toBeVisible();
  const chat = parts.filter({ has: page.getByRole("link", { name: "Chat", exact: true }) });
  await expect(chat.locator(".chat-bubble").first()).toBeVisible();
  await chat.getByRole("link").click();
  await expect(page).toHaveURL(/\/docs\/components\/chat\/$/);
});

test("a change leads to the component it is about", async ({ page }) => {
  await page.goto("/changelog/#release-0.4.0-improved");
  const links = page.locator(".docs-changes dt");
  // Every line names a component, and every name is a link.
  for (const line of await links.all()) await expect(line.locator("a").first()).toHaveCount(1);
  await links.getByRole("link", { name: "Combobox", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Combobox", level: 1 })).toBeVisible();
});

test("every version fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 840 });
  await page.goto("/changelog/");
  await page.locator("details").evaluateAll((rows) => {
    for (const row of rows) (row as HTMLDetailsElement).open = true;
  });
  expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(320);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the versions open and are readable on a narrow dark phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 840 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/changelog/");
    await expect(versions(page).first()).toHaveText(framework.frameworkVersion);
    await page.locator('[id="release-0.4.0"]').click();
    await expect(page.locator('[id="release-0.4.0-improved"]')).toBeVisible();
    expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(320);
  });
});
