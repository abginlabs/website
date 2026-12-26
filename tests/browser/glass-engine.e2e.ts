import { expect, test, type Locator, type Page } from "@playwright/test";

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
    await page.emulateMedia({ reducedMotion: "reduce" });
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
    const water = page.locator("docs-stage", { has: page.locator('[data-demo="rain"]') });
    await water.scrollIntoViewIfNeeded();
    await expect(water.locator("canvas[data-abgin-layer]")).toHaveCount(1);
  },
);

test(
  "the bar closes into a drop, and its buttons can't be reached meanwhile",
  { tag: "@page" },
  async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(engine, { waitUntil: "networkidle" });
    const grow = sample(page, "Grow from a drop");
    await grow.getByRole("button", { name: "Close" }).click();
    await expect(grow.locator(".toolbar button[inert]")).toHaveCount(4);
    await grow.getByRole("button", { name: "Open" }).click();
    await expect(grow.locator(".toolbar button[inert]")).toHaveCount(0);
  },
);

const placeOf = (pieces: Locator) => pieces.evaluate((element) => element.style.translate);
/** Waits a little and tells whether the pieces went on. */
const moves = async (pieces: Locator) => {
  const before = await placeOf(pieces);
  await pieces.page().waitForTimeout(250);
  return (await placeOf(pieces)) !== before;
};

test(
  "the glass drifts over its picture, rests under the pointer, and stops with the button",
  { tag: "@page" },
  async ({ page }) => {
    await page.goto(engine, { waitUntil: "networkidle" });
    const stage = page.locator("docs-stage[data-photo]").first();
    const pieces = stage.locator(".docs-pieces");
    await expect.poll(() => moves(pieces)).toBe(true);
    await pieces.locator(".card").hover({ force: true });
    await expect.poll(() => moves(pieces)).toBe(false);
    await page.mouse.move(0, 0);
    await expect.poll(() => moves(pieces)).toBe(true);
    await stage.getByRole("button", { name: "Stop the motion" }).click();
    await expect.poll(() => moves(pieces)).toBe(false);
    await expect(page.getByRole("button", { name: "Stop the motion" })).toHaveCount(0);
    await stage.getByRole("button", { name: "Start the motion" }).click();
    await page.mouse.move(0, 0);
    await expect.poll(() => moves(pieces)).toBe(true);
  },
);

test(
  "with reduced motion everything waits for the button, a film too",
  { tag: "@page" },
  async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(engine, { waitUntil: "networkidle" });
    const pieces = page.locator("docs-stage[data-photo] .docs-pieces").first();
    expect(await moves(pieces)).toBe(false);
    const film = page.locator("docs-stage video");
    // The page of the versions before 0.5.2 has none.
    if (!(await film.count())) return;
    await film.scrollIntoViewIfNeeded();
    await expect(film).toHaveJSProperty("paused", true);
    await expect(film).toHaveJSProperty("muted", true);
    await page.getByRole("button", { name: "Start the motion" }).nth(1).click();
    await expect(film).toHaveJSProperty("paused", false);
  },
);
