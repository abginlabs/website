import { expect, test, type Locator } from "@playwright/test";
import registry from "../../documentation-versions.json" with { type: "json" };

const guide = "/docs/components/button/";
const versionControl = (scope: Locator) =>
  registry.versions.length === 1
    ? scope.getByRole("group", { name: "Documentation version" })
    : scope.getByRole("navigation", { name: "Documentation versions" });

test("the approved documentation version is presented in the desktop sidebar and phone menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(guide + "?appearance=standard");
  const sidebar = page.locator(".docs-sidebar");
  const version = versionControl(sidebar);
  await expect(version).toBeVisible();
  await expect(version).toContainText("0.1.0");
  await expect(version).toContainText("Development candidate");
  if (registry.versions.length > 1) {
    await version.locator("summary").press("Enter");
    const options = version.getByRole("link");
    await expect(options).toHaveCount(registry.versions.length);
    await expect(version.locator('[aria-current="true"]')).toHaveAttribute("href", guide);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const menuButton = page.getByRole("button", { name: "Open documentation menu" });
  await menuButton.press("Enter");
  const menu = page.locator("#docs-sidebar");
  await expect(menu).toBeVisible();
  await expect(versionControl(menu)).toContainText("0.1.0");
  await expect(versionControl(menu)).toContainText("Development candidate");
  await expect(menu.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(menuButton).toBeFocused();
});

test.describe("with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("the 320-pixel documentation menu keeps its version and navigation", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(guide);
    await page.getByRole("button", { name: "Open documentation menu" }).press("Enter");
    const menu = page.locator("#docs-sidebar");
    const version = versionControl(menu);
    await expect(version).toContainText("0.1.0");
    await expect(version).toContainText("Development candidate");
    await expect(menu.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await menu.getByRole("link", { name: "All components", exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/components\/$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
