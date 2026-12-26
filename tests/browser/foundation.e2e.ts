import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import framework from "../../framework.lock.json" with { type: "json" };

const rehearsal = "candidatePurpose" in framework && framework.candidatePurpose === "rehearsal";
const sourceRepository = rehearsal
  ? "https://local-rehearsal.invalid/abginlabs/abgin"
  : framework.sourceRepository.replace(/\.git$/, "");

test("the home page leads to the documentation, the installation and the changelog", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Docs", exact: true })
    .click();
  await expect(page).toHaveURL(/\/docs\/$/);
  await page
    .getByRole("navigation", { name: "Documentation", exact: true })
    .getByRole("link", { name: "Installation", exact: true })
    .click();
  await expect(page).toHaveURL(/\/docs\/installation\/$/);
  await expect(page.getByRole("main")).toContainText("npm install @abgin/css");

  await page
    .getByRole("navigation", { name: "Documentation", exact: true })
    .getByRole("link", { name: "Changelog", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Changelog", level: 1 })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: framework.frameworkVersion, level: 2 }),
  ).toBeVisible();
  await expect(page.locator(".source-note a")).toHaveAttribute(
    "href",
    `${sourceRepository}/blob/${framework.documentationRevision}/CHANGELOG.md`,
  );
});

test("the pages that are still to come, and a wrong address, lead back to the documentation", async ({
  page,
}) => {
  for (const label of ["Playground", "Showcase", "Sponsors"]) {
    const response = await page.goto("/" + label.toLowerCase() + "/");
    expect(response?.status()).toBe(200);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: label, level: 1 })).toBeVisible();
    await expect(main.getByRole("link", { name: /Documentation/i })).toHaveAttribute(
      "href",
      "/docs/",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
  const missing = await page.goto("/nonexistent-documentation-page/");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations).toEqual([]);
});
