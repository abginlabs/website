import { expect, type Locator, type Page } from "@playwright/test";

export const opticalRequest =
  /(?:@abgin(?:\/|%2f)glass|\/(?:shared-optical|site-optical|optical-preview|loader|engine|optics|webgl-backend|motion-scene|glass)[.-][^/]*\.js)/;

/** The site preference and the name of its segmented control in the Appearance popover. */
const groups = { Theme: "Theme", Appearance: "Material" } as const;
export type SitePreference = keyof typeof groups;

export async function openPreferences(page: Page) {
  const panel = page.locator("#appearance-settings");
  if (!(await panel.evaluate((element) => element.matches(":popover-open")))) {
    await page.getByRole("button", { name: "Appearance", exact: true }).click();
  }
  await expect(panel).toBeVisible();
  return panel;
}

/** The radio for one value of a preference, such as `dark` for Theme. */
export function preferenceOption(panel: Locator, field: SitePreference, value: string) {
  return panel
    .getByRole("group", { name: groups[field], exact: true })
    .locator(`input[type="radio"][value="${value}"]`);
}

export async function expectPreference(panel: Locator, field: SitePreference, value: string) {
  await expect(preferenceOption(panel, field, value)).toBeChecked();
}

export async function setSitePreference(page: Page, field: SitePreference, value: string) {
  const panel = await openPreferences(page);
  await preferenceOption(panel, field, value).check();
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  await expect(panel).toBeHidden();
}
