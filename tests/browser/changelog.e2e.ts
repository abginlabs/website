import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import framework from "../../framework.lock.json" with { type: "json" };

const rehearsal = "candidatePurpose" in framework && framework.candidatePurpose === "rehearsal";
const sourceRepository = rehearsal
  ? "https://local-rehearsal.invalid/abginlabs/abgin"
  : framework.sourceRepository.replace(/\.git$/, "");

test("the verified release outline reaches the current candidate by keyboard", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  try {
    const url = "/changelog/?appearance=standard";
    // Keep axe and keyboard inspection on separate pages so each uses a fresh accessibility tree.
    const auditPage = await context.newPage();
    const auditResponse = await auditPage.goto(url, {
      waitUntil: "networkidle",
    });
    expect(auditResponse?.ok()).toBe(true);
    const audit = await new AxeBuilder({ page: auditPage })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(audit.violations).toEqual([]);
    await auditPage.close();

    const page = await context.newPage();
    const response = await page.goto(url);
    expect([200, 304]).toContain(response?.status());
    const article = page.getByRole("article");
    await expect(article.getByRole("heading", { level: 1, name: "Changelog" })).toBeVisible();
    await expect(article.getByRole("region", { name: "Unreleased", exact: true })).toBeVisible();
    const candidate = article.getByRole("region", { name: "0.1.0 candidate", exact: true });
    await expect(candidate).toHaveAttribute("data-release-status", "candidate");
    await expect(candidate.getByRole("link", { name: "draft release notes" })).toHaveAttribute(
      "href",
      `${sourceRepository}/blob/${framework.documentationRevision}/docs/RELEASE_NOTES.md`,
    );
    await expect(candidate.locator('a[href*="/releases/tag/"]')).toHaveCount(0);
    await expect(candidate.locator("time")).toHaveCount(0);

    const outline = page.getByRole("complementary", { name: "Document outline" });
    const jump = outline.getByRole("link", { name: "0.1.0 candidate", exact: true });
    await expect(jump).toHaveAttribute("href", "#010-candidate");
    await jump.focus();
    await expect(jump).toBeFocused();
    expect(await jump.evaluate((node) => node.matches(":focus-visible"))).toBe(true);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#010-candidate$/);
    const heading = candidate.getByRole("heading", { level: 2 });
    await expect(heading).toBeInViewport();
    const headerBottom = await page
      .locator("[data-site-appbar]")
      .evaluate((node) => node.getBoundingClientRect().bottom);
    const headingTop = await heading.evaluate((node) => node.getBoundingClientRect().top);
    expect(headingTop).toBeGreaterThanOrEqual(headerBottom - 1);
  } finally {
    await context.close();
  }
});

test.describe("JavaScript-free release history", () => {
  test.use({ javaScriptEnabled: false });

  test("the narrow dark layout keeps release jump links and the current version available", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 840 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/changelog/");
    await expect(page.locator("html")).toHaveAttribute("data-appearance", "glass");
    await expect(page.locator(".changelog-version")).toContainText("0.1.0");
    await page.getByRole("button", { name: "Open documentation menu" }).press("Enter");
    const menu = page.locator("#docs-sidebar");
    const version = menu
      .getByRole("group", { name: "Documentation version" })
      .or(menu.getByRole("navigation", { name: "Documentation versions" }));
    await expect(version).toContainText("0.1.0");
    await menu.getByRole("button", { name: "Close documentation menu" }).press("Enter");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "On this page", exact: true }).press("Enter");
    const outline = page.getByRole("dialog", { name: "On this page" });
    await outline.getByRole("link", { name: "Unreleased", exact: true }).press("Enter");
    await expect(page).toHaveURL(/#unreleased$/);
    await expect(page.getByRole("heading", { name: "Unreleased", level: 2 })).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(outline).toBeHidden();
    expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(320);
  });
});
