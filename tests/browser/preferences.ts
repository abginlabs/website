import { expect, type Page } from "@playwright/test";

export const opticalRequest =
  /(?:@abgin(?:\/|%2f)glass|\/(?:shared-optical|site-optical|optical-preview|loader|engine|optics|webgl-backend|motion-scene|glass)[.-][^/]*\.js)/;

export async function openPreferences(page: Page) {
  const panel = page.locator("#appearance-settings");
  if (!(await panel.evaluate((element) => element.matches(":popover-open")))) {
    await page.getByRole("button", { name: "Appearance", exact: true }).click();
  }
  await expect(panel).toBeVisible();
  return panel;
}

export async function setSitePreference(page: Page, field: "Appearance" | "Theme", value: string) {
  const panel = await openPreferences(page);
  await panel.getByLabel(field, { exact: true }).selectOption(value);
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  await expect(panel).toBeHidden();
}
