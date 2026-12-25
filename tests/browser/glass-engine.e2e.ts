import { expect, test, type Page } from "@playwright/test";

const engine = "/docs/glass/renderer/";
const sample = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
/** The pieces of a sample that the engine draws itself. */
const drawn = (page: Page, name: string) => sample(page, name).locator("canvas[data-abgin-layer]");

test(
  "the samples are glass whatever style was chosen elsewhere",
  { tag: "@page" },
  async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem("abgin.docs.look", JSON.stringify({ style: "clay", theme: "golab" })),
    );
    await page.goto(engine);
    const stage = sample(page, "Turn it on").locator("docs-stage");
    await expect(stage).toHaveAttribute("data-style", "glass");
    await expect(stage).toHaveAttribute("data-theme", "golab");
    await expect(stage.locator(".card")).not.toHaveCSS("backdrop-filter", "none");
    await expect(page.locator('[popovertarget="docs-styles"]')).toHaveCount(0);
    await expect(page.locator('[popovertarget="docs-themes"]')).toBeVisible();
  },
);

test(
  "light and dark each have their own photo, and only one is fetched",
  { tag: "@page" },
  async ({ page }) => {
    const photos: string[] = [];
    page.on("request", (request) => {
      const name = /(window|garden)-(light|dark)/.exec(request.url());
      if (name) photos.push(name[0]);
    });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(engine);
    const photo = sample(page, "Turn it on").locator("img");
    await expect(photo).toHaveAttribute("src", /window-light/);
    await expect(photo).toBeVisible();
    expect(photos.filter((name) => name.endsWith("dark"))).toEqual([]);
    await page.locator("[data-docs-mode]").click();
    await expect(photo).toHaveAttribute("src", /window-dark/);
  },
);

test(
  "the sliders change the glass, its code, and what is copied",
  { tag: "@page" },
  async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(engine, { waitUntil: "networkidle" });
    const own = sample(page, "Make your own");
    await own.getByRole("slider", { name: "Blur" }).fill("9");
    await expect(own.locator("output").nth(4)).toHaveText("9px");
    await expect(own.locator("[data-tuned]")).toHaveCSS("--ab-optics-blur", "9px");
    await expect(own.locator("pre")).toContainText("--ab-optics-blur: 9px;");
    await own.getByRole("button", { name: "Copy the code" }).click();
    await expect(own.locator("[data-docs-copy]")).toHaveAttribute("data-copied", "");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("--ab-optics-blur: 9px;");
    expect(copied).toContain("--ab-optics-ior: 1.45;");
  },
);

test(
  "the engine draws the samples, over a photo and over moving water",
  { tag: "@page" },
  async ({ page }) => {
    await page.goto(`${engine}?renderer=software`, { waitUntil: "networkidle" });
    await expect(drawn(page, "Turn it on")).toHaveCount(1);
    await sample(page, "Over something that moves").scrollIntoViewIfNeeded();
    await expect(drawn(page, "Over something that moves")).toHaveCount(1);
  },
);

test(
  "the bar closes into a drop, and its buttons can't be reached meanwhile",
  { tag: "@page" },
  async ({ page }) => {
    await page.goto(engine, { waitUntil: "networkidle" });
    const grow = sample(page, "Grow from a drop");
    await grow.getByRole("button", { name: "Close" }).click();
    await expect(grow.locator(".toolbar button[inert]")).toHaveCount(4);
    await grow.getByRole("button", { name: "Open" }).click();
    await expect(grow.locator(".toolbar button[inert]")).toHaveCount(0);
  },
);
