import { expect, test, type Page } from "@playwright/test";

const sample = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const copied = (page: Page, name: string) => sample(page, name).locator("[data-docs-copy]").first();

test.use({ colorScheme: "light" });

test(
  "the templates stand on top of the menu, and their pictures and commands wear the chosen style",
  { tag: "@page" },
  async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/docs/");
    const menu = page.getByRole("navigation", { name: "Documentation" });
    await menu.getByRole("link", { name: "Templates" }).click();
    await expect(page.getByRole("heading", { name: "Templates", level: 1 })).toBeVisible();
    // A picture can't change its theme, so there is nothing to choose.
    await expect(page.getByRole("button", { name: "Theme" })).toHaveCount(0);

    const picture = page.locator("[data-template=dashboard]");
    const first = await picture.getAttribute("src");
    await page.getByRole("button", { name: "Style:" }).click();
    await page.locator("#docs-styles").getByRole("radio", { name: "Clay" }).check({ force: true });
    await expect(copied(page, "Dashboard")).toHaveAttribute(
      "data-docs-copy",
      "npm create @abgin@latest my-app -- --template dashboard --style clay",
    );
    await expect(sample(page, "Dashboard").locator("pre")).toContainText("--style clay");
    await expect(picture).not.toHaveAttribute("src", first ?? "");
    const clay = await picture.getAttribute("src");
    await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(picture).not.toHaveAttribute("src", clay ?? "");
    await picture.scrollIntoViewIfNeeded();
    await expect
      .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(900);
  },
);

test(
  "a style and a theme can be chosen on the page too, and the menu knows",
  { tag: "@page" },
  async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/docs/styling/styles/");
    const stage = sample(page, "One part of a page").locator("docs-stage").first();
    await sample(page, "Six styles").getByRole("radio", { name: "Jelly" }).check({ force: true });
    await expect(stage).toHaveAttribute("data-style", "jelly");
    await sample(page, "Twenty themes")
      .getByRole("radio", { name: "Zarin" })
      .check({ force: true });
    await expect(stage).toHaveAttribute("data-theme", /^zarin/);
    await page.getByRole("button", { name: "Theme", exact: true }).click();
    const menu = page.locator("#docs-themes");
    await expect(menu.getByRole("radio", { name: "Zarin" })).toBeChecked();
    await menu.getByRole("link", { name: "Make your own" }).click();
    await expect(page.getByRole("heading", { name: "Customize", level: 1 })).toBeVisible();
  },
);

test(
  "the sliders make a theme, and the file to copy follows",
  { tag: "@page" },
  async ({ page }) => {
    await page.goto("/docs/styling/themes/");
    const own = sample(page, "Your own theme");
    const button = own.getByRole("button", { name: "Order" });
    const before = await button.evaluate((element) => getComputedStyle(element).backgroundColor);
    await own.getByRole("slider", { name: "Color" }).fill("330");
    await own.getByRole("slider", { name: "Corners" }).fill("1.5");
    await expect(button).not.toHaveCSS("background-color", before);
    await expect(button).toHaveCSS("border-start-start-radius", "24px");
    const file = JSON.parse(
      (await copied(page, "Your own theme").getAttribute("data-docs-copy")) ?? "",
    );
    expect(file).toEqual({
      name: "ocean",
      light: { primary: "oklch(52% 0.12 330)" },
      radius: { control: "1.5rem" },
    });
  },
);
