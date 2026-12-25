import { expect, test, type Page } from "@playwright/test";

const button = "/docs/components/button/";
const stage = (page: Page) => page.locator("docs-stage.docs-stage");
const sample = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

async function choose(page: Page, menu: "styles" | "themes", name: string) {
  await page.locator(`[popovertarget="docs-${menu}"]`).click();
  await page.locator(`#docs-${menu}`).getByRole("radio", { name, exact: true }).check();
  await page.keyboard.press("Escape");
  await expect(page.locator(`#docs-${menu}`)).toBeHidden();
}

/** How the page itself looks: its colors and letters, away from the components. */
const pageLook = (page: Page) =>
  page.evaluate(() =>
    ["body", "h1", "h2", ".docs-bar", ".docs-code", ".docs-side a"].map((name) => {
      const { color, backgroundColor, fontFamily, borderRadius } = getComputedStyle(
        document.querySelector(name) as Element,
      );
      return [name, color, backgroundColor, fontFamily, borderRadius];
    }),
  );

test("a style and a theme change the components, never the page, and stay on the next one", async ({
  page,
}) => {
  await page.goto(button);
  const first = sample(page, "Basic").getByRole("button", { name: "Send invoice" });
  const before = await pageLook(page);
  const color = () => first.evaluate((element) => getComputedStyle(element).backgroundColor);
  const standard = await color();

  await choose(page, "themes", "Golab");
  await expect.poll(color).not.toBe(standard);
  await choose(page, "styles", "Clay");
  await expect(stage(page).first()).toHaveAttribute("data-style", "clay");
  await expect(stage(page).first()).toHaveAttribute("data-theme", "golab");
  await expect(page.locator('[popovertarget="docs-styles"]')).toContainText("Clay");
  expect(await pageLook(page)).toEqual(before);

  await page.goto("/docs/");
  await expect(stage(page).first()).toHaveAttribute("data-style", "clay");
  await expect(stage(page).first()).toHaveAttribute("data-theme", "golab");
});

test("only HTML can be chosen as the language of the code", async ({ page }) => {
  await page.goto(button);
  await page.locator('[popovertarget="docs-code"]').click();
  const menu = page.locator("#docs-code");
  await expect(menu.getByRole("radio", { name: "HTML" })).toBeChecked();
  for (const name of ["React", "Vue", "Livewire"])
    await expect(menu.getByRole("radio", { name: `${name} coming soon` })).toBeDisabled();
});

test("the samples of Button work", { tag: "@page" }, async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => undefined);
  await page.goto(button, { waitUntil: "networkidle" });

  const save = page.locator('[data-demo="save"]');
  await save.click();
  await expect(save).toHaveAttribute("data-feedback", "busy");
  await expect(save).toHaveAttribute("data-feedback", "done");

  const split = sample(page, "Split button");
  await split.getByRole("button", { name: "More ways to save" }).click();
  await expect(split.getByRole("menuitem", { name: "Save as draft" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(split.getByRole("menu")).toBeHidden();

  const hold = page.locator("[data-hold]");
  await hold.scrollIntoViewIfNeeded();
  await hold.hover();
  await page.mouse.down();
  await expect(hold).toContainText("Keep holding…");
  await expect(hold.locator('[data-say="done"]')).toHaveCSS("visibility", "visible");
  await page.mouse.up();
});

test("the copy button gives the whole code, also the drawing of an icon", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(button);
  const icons = sample(page, "Icons");
  await expect(icons.locator("pre")).toContainText("<svg>…</svg>");
  await icons.getByRole("button", { name: "Copy the code" }).click();
  await expect(icons.locator("[data-docs-copy]")).toHaveAttribute("data-copied", "");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('<button class="btn"><svg');
  expect(copied).toContain("<path ");
  expect(copied).not.toContain("[[");
});

test("a link into a closed row opens it", async ({ page }) => {
  await page.goto(button + "#customize");
  await expect(page.locator("details#customize")).toHaveAttribute("open", "");
});

test("Glass stands on a photo and bends it, and the other styles load neither", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "The picture is drawn by software only in Chromium.");
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  const heavy = () => asked.filter((path) => /\.jpg$|\/(engine|webgl-backend)\./.test(path));
  await page.goto(button + "?renderer=software", { waitUntil: "networkidle" });
  expect(heavy()).toEqual([]);

  await choose(page, "styles", "Glass");
  const photo = stage(page).first().locator("[data-stage-photo]");
  await expect(photo).toBeVisible();
  await expect(stage(page).locator("canvas").first()).toBeAttached({ timeout: 15_000 });

  await choose(page, "styles", "Standard");
  await expect(photo).toBeHidden();
  await expect(stage(page).locator("canvas")).toHaveCount(0);
});

test("without a graphics card Glass stays, drawn by the browser", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("abgin.docs.look", JSON.stringify({ style: "glass", theme: "abgineh" }));
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(button, { waitUntil: "networkidle" });
  const secondary = sample(page, "Icons").getByRole("button", { name: "New file" });
  await expect(secondary).toHaveCSS("backdrop-filter", /blur\(/);
  await expect(stage(page).locator("canvas")).toHaveCount(0);
});
