import { expect, test, type Locator } from "@playwright/test";
import registry from "../../documentation-versions.json" with { type: "json" };

const guide = "/docs/components/button/";
const versionControl = (scope: Locator) =>
  registry.versions.length === 1
    ? scope.getByRole("group", { name: "Documentation version" })
    : scope.getByRole("navigation", { name: "Documentation versions" });

test("the approved documentation version is presented in the desktop sidebar and mobile Drawer", async ({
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
  const drawerTrigger = page.getByRole("button", { name: "Open documentation menu" });
  await drawerTrigger.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Documentation menu" });
  await expect(versionControl(drawer)).toContainText("0.1.0");
  await expect(versionControl(drawer)).toContainText("Development candidate");
  await expect(drawer.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.keyboard.press("Escape");
  await expect(drawerTrigger).toBeFocused();
});

test.describe("with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("the 320-pixel native documentation menu retains its version and navigation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(guide);
    const native = page.locator(".docs-native-menu");
    await native.locator(":scope > summary").press("Enter");
    const version = versionControl(native);
    await expect(version).toContainText("0.1.0");
    await expect(version).toContainText("Development candidate");
    await expect(native.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await native.getByRole("link", { name: "All components", exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/components\/$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
