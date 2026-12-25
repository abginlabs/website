import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const address = "/themes/generator/";

async function open(page: Page, query = "") {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(address + query);
  await expect(page.locator("#desk[data-ready]")).toBeVisible();
}
const view = (page: Page) => page.locator("#view");
const wheel = (page: Page, name: string) => page.getByRole("group", { name, exact: true });
const part = (page: Page, color: string, name: string) =>
  page.getByRole("spinbutton", { name: `${color} ${name}`, exact: true });
/** A color of the theme on the monitor. */
const color = (page: Page, key: string) =>
  view(page).evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(`--ab-color-${name}`).trim(),
    key,
  );
/** What the desk looks like, which no theme and no style may change. */
const desk = (page: Page) =>
  page.evaluate(() => {
    const read = (selector: string, properties: string[]) => {
      const style = getComputedStyle(document.querySelector(selector) as Element);
      return properties.map((property) => style.getPropertyValue(property));
    };
    return [
      document.documentElement.dataset["theme"],
      document.documentElement.dataset["style"],
      read("#desk", ["background-image", "color", "--ab-color-primary"]),
      read(".desk-top", ["background-image", "box-shadow", "font-family"]),
      read(".module-color .segmented-item:last-of-type", ["color", "font-size"]),
      read(".desk-out .btn-primary", ["background-image", "color", "border-radius", "font-family"]),
    ];
  });

test("a style and a theme change the monitor and never the desk", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await open(page);
  const before = await desk(page);
  const button = view(page).getByRole("button", { name: "Save" });
  const looks = new Set<string>();
  for (const style of ["Glass", "Neumorphism", "Clay", "Jelly", "Skeuo", "Standard"]) {
    await page.getByRole("group", { name: "Style of the preview" }).getByText(style).click();
    await expect(view(page)).toHaveAttribute("data-style", style.toLowerCase());
    expect(await desk(page)).toEqual(before);
    looks.add(
      await button.evaluate((element) => {
        const { backgroundImage, boxShadow, borderRadius } = getComputedStyle(element);
        return [backgroundImage, boxShadow, borderRadius].join();
      }),
    );
  }
  expect(looks.size).toBe(6);
  const main = await color(page, "primary");
  await page.locator(".rack-key", { hasText: "Firuzeh" }).click();
  await expect.poll(() => color(page, "primary")).not.toBe(main);
  await expect(page.locator("#theme-origin")).toHaveText("from Firuzeh");
  await page.getByRole("group", { name: "Preview in" }).getByTitle("Dark").click();
  await expect(view(page)).toHaveCSS("color-scheme", "dark");
  expect(await desk(page)).toEqual(before);
  expect(problems).toEqual([]);
});

test("a wheel changes hue and strength, its scale the lightness, and undo takes both back", async ({
  page,
}) => {
  await open(page);
  const first = await color(page, "primary");
  const disc = wheel(page, "Main").locator(".wheel-disc");
  const box = await disc.boundingBox();
  if (!box) throw new Error("The wheel is not on the page.");
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(middle.x + 5, middle.y);
  await page.mouse.down();
  // To the left is hue 180, and halfway out is half of the strength.
  await page.mouse.move(middle.x - box.width * 0.21, middle.y, { steps: 5 });
  await page.mouse.up();
  await expect(part(page, "Main", "hue")).toHaveValue("180");
  await expect(part(page, "Main", "strength")).toHaveValue(".130");
  await expect(part(page, "Main", "lightness")).toHaveValue("76");

  // The scale runs over the top from the lower left to the lower right: 0, 50 in the middle, 100.
  const dial = await wheel(page, "Main").locator(".wheel-dial").boundingBox();
  if (!dial) throw new Error("The wheel has no scale.");
  await page.mouse.click(dial.x + dial.width - 3, middle.y);
  await expect(part(page, "Main", "lightness")).toHaveValue("82");

  await page.keyboard.press("Control+z");
  await expect(part(page, "Main", "lightness")).toHaveValue("76");
  await page.keyboard.press("Control+z");
  await expect.poll(() => color(page, "primary")).toBe(first);
  await expect(page.getByRole("button", { name: "Undo" })).toBeDisabled();
  await page.keyboard.press("Control+Shift+z");
  await expect(part(page, "Main", "hue")).toHaveValue("180");
});

test("every color has a wheel, and the keyboard does what a pointer does", async ({ page }) => {
  await open(page);
  const names = new Set<string>();
  for (const bank of await page.locator('[name="bank"]').all()) {
    await bank.check({ force: true });
    for (const name of await page.locator(".wheel-name").allTextContents()) names.add(name);
  }
  expect(names.size).toBe(24);

  await page.locator('[name="bank"][value="status"]').check({ force: true });
  const hue = part(page, "Info", "hue");
  const before = Number(await hue.inputValue());
  await hue.press("ArrowUp");
  await hue.press("PageUp");
  await expect(hue).toHaveValue(String(before + 16));
  const auto = page.getByRole("button", { name: "Info: auto" });
  await expect(auto).toHaveAttribute("aria-pressed", "false");
  await auto.click();
  await expect(hue).toHaveValue(String(before));
  await expect(auto).toHaveAttribute("aria-pressed", "true");

  // A whole color can be pasted into any of the numbers, or into the card behind the name.
  await hue.fill("#8040ff");
  await hue.press("Enter");
  await expect(part(page, "Info", "hue")).toHaveValue("291");
  await page.getByRole("button", { name: "Warning", exact: true }).click();
  const card = page.locator("#color-card");
  await expect(card).toContainText("What needs care.");
  await card.getByLabel("Color").fill("rgb(0 128 128)");
  await card.getByLabel("Color").press("Enter");
  await expect(card.getByLabel("Color")).toHaveValue(/^oklch\(54\.\d+% 0\.09\d* 19\d/);
  // Black words can't be read on it, so the theme shows a lighter one, and says so.
  await expect(card.getByRole("status")).toContainText("Words on this color could not be read.");
  await card.getByRole("button", { name: "Use that one" }).click();
  await expect(card.getByLabel("Color")).toHaveValue(/^oklch\(60\.\d+% 0\.09\d* 19\d/);
  await expect(card.getByRole("status")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
});

test("a color changes in light and dark together, unless somebody doesn't want it", async ({
  page,
}) => {
  await open(page);
  const mode = (name: string) =>
    page.getByRole("group", { name: "Preview in" }).getByTitle(name).click();
  const hue = part(page, "Main", "hue");
  await hue.fill("210");
  await hue.press("Enter");
  await mode("Dark");
  await expect(hue).toHaveValue("210");
  await page.getByRole("button", { name: "Light + dark" }).click();
  await hue.fill("20");
  await hue.press("Enter");
  await mode("Light");
  await expect(hue).toHaveValue("210");
});

test("the knobs, the fine settings, the fields and the fonts reach the monitor", async ({
  page,
}) => {
  await open(page);
  const card = view(page).locator(".card").first();
  const corner = () => card.evaluate((element) => getComputedStyle(element).borderTopLeftRadius);
  const before = await corner();
  await page.getByRole("slider", { name: "Corners", exact: true }).press("Home");
  await expect.poll(corner).toBe("0px");
  expect(before).toBe("16px");
  const page_ = (name: string) =>
    page.getByRole("group", { name: "Settings of the shape" }).getByText(name).click();
  await page_("Fine");
  await page.getByRole("slider", { name: "Card corners" }).press("End");
  await expect.poll(corner).toBe("40px");
  await page_("Fields");
  await page.getByRole("radio", { name: "Underline" }).check({ force: true });
  await expect(view(page).getByLabel("Full name")).toHaveCSS("border-top-color", /[/,] 0\)$/);
  // The desk around the monitor is Skeuo. A field that is filled takes nothing from it.
  await page.locator('[name="field"][value="filled"]').check({ force: true });
  await expect(view(page).getByLabel("Full name")).toHaveCSS("background-color", /\/ 0\.07\)$/);
  await page_("Type");
  await page.getByLabel("Titles").selectOption("serif");
  await expect(view(page).getByRole("heading", { name: "Orders" })).toHaveCSS(
    "font-family",
    /ui-serif/,
  );
});

test("shuffle deals a new theme that reads, and leaves what is kept", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Keep main when you shuffle" }).click();
  await page.getByRole("button", { name: "Keep the shape when you shuffle" }).click();
  const main = await color(page, "primary");
  const ground = await color(page, "base-100");
  for (let turn = 0; turn < 4; turn++) {
    await page.keyboard.press("s");
    await expect(page.locator("#theme-origin")).toHaveText("from Shuffle");
    for (const mode of ["Dark", "Light"]) {
      await page.getByRole("group", { name: "Preview in" }).getByTitle(mode).click();
      await expect(page.locator("#reads-say")).toHaveText("All text reads");
    }
  }
  expect(await color(page, "primary")).toBe(main);
  expect(await color(page, "base-100")).not.toBe(ground);
  await expect(page.locator(".knob-value").first()).toHaveText("100%");
  await expect(page.getByLabel("Name of the theme")).not.toHaveValue("my-theme");
});

test("compare shows where the theme started, and picking finds the color of a piece", async ({
  page,
}) => {
  await open(page);
  const first = await color(page, "accent");
  const hue = part(page, "Accent", "hue");
  await hue.fill("300");
  await hue.press("Enter");
  const changed = await color(page, "accent");
  expect(changed).not.toBe(first);
  const compare = page.getByRole("button", { name: "Compare" });
  await compare.click();
  await expect(compare).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#monitor-note")).toHaveText("Where you started: Zaferan");
  expect(await color(page, "accent")).toBe(first);
  await compare.click();
  expect(await color(page, "accent")).toBe(changed);

  await page.getByRole("button", { name: "Pick a color in the preview" }).click();
  await view(page).getByText("Up 12%").click();
  await expect(part(page, "Success", "lightness")).toBeFocused();
  await page.getByRole("button", { name: "Info: auto" }).focus();
  await page.keyboard.press("f");
  await expect(page.locator(".desk-deck")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator(".desk-deck")).toBeVisible();
});

test("the theme can be named, copied, downloaded, and opened again", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  const name = page.getByLabel("Name of the theme");
  await name.fill("Ocean Blue");
  await name.press("Enter");
  await expect(name).toHaveValue("ocean-blue");
  const hue = part(page, "Main", "hue");
  await hue.fill("230");
  await hue.press("Enter");

  await page.getByRole("button", { name: "Get the theme" }).click();
  const dialog = page.getByRole("dialog", { name: "Get the theme" });
  await expect(dialog.getByLabel("Name people see")).toHaveValue("Ocean Blue");
  const code = dialog.locator("#theme-code");
  const press = (key: string) => dialog.getByText(key, { exact: true }).click();
  await expect(code).toContainText('[data-theme="ocean-blue"]');
  await dialog.getByRole("button", { name: "Copy" }).click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(await code.textContent());

  await press("Theme file");
  const file = JSON.parse((await code.textContent()) ?? "") as Record<string, unknown>;
  expect(file).toMatchObject({ name: "ocean-blue", label: "Ocean Blue", extends: "zaferan" });
  expect(Object.keys(file)).toEqual(["$schema", "name", "extends", "label", "light", "dark"]);
  await press("Hex");
  await expect(code).toContainText(/"primary": "#[0-9a-f]{6}"/);
  await press("Everything");
  await expect(code).toContainText('"border-strong"');
  await press("Only my changes");
  await press("OKLCH");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: "Download" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("ocean-blue.theme.json");
  const saved = await readFile(await download.path());
  await press("JavaScript");
  await expect(code).toContainText("applyTheme(");
  await dialog.getByRole("button", { name: "Close" }).click();

  const made = await color(page, "primary");
  await page.locator(".rack-key", { hasText: "Yalda" }).click();
  await expect.poll(() => color(page, "primary")).not.toBe(made);
  const field = page.locator("#theme-file");
  await field.setInputFiles({
    name: "ocean-blue.theme.json",
    mimeType: "application/json",
    buffer: saved,
  });
  await expect.poll(() => color(page, "primary")).toBe(made);
  await field.setInputFiles({
    name: "wrong.json",
    mimeType: "application/json",
    buffer: Buffer.from('{ "name": "x", "light": { "primary": "bluish" } }'),
  });
  await expect(page.locator("#monitor-note")).toContainText("wrong.json: light.primary");
  expect(await color(page, "primary")).toBe(made);
});

test("a theme is still there after a visit, and travels in its address", async ({
  page,
  browser,
}) => {
  await open(page);
  await page.keyboard.press("s");
  await page.getByRole("group", { name: "Style of the preview" }).getByText("Clay").click();
  await expect(view(page)).toHaveAttribute("data-style", "clay");
  const made = await color(page, "primary");
  await expect.poll(() => new URL(page.url()).searchParams.get("style")).toBe("clay");
  const shared = page.url();
  await page.goto(address);
  await expect(page.locator("#desk[data-ready]")).toBeVisible();
  expect(await color(page, "primary")).toBe(made);
  await expect(page.locator("#theme-origin")).toHaveText("from Shuffle");

  const other = await browser.newPage();
  await other.goto(shared);
  await expect(other.locator("#desk[data-ready]")).toBeVisible();
  expect(await color(other, "primary")).toBe(made);
  await expect(other.locator("#theme-origin")).toHaveText("from a link");
  await other.close();
});

for (const scheme of ["light", "dark"] as const)
  test(`the desk reads well with a screen reader in ${scheme}`, async ({ page }, info) => {
    await open(page);
    await page.emulateMedia({ colorScheme: scheme });
    const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
    const check = async (name: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
      await info.attach(name, { body: JSON.stringify(violations, null, 2) });
      return violations.map(({ id, nodes }) => [name, id, nodes.map(({ target }) => target)]);
    };
    const found = await check("desk");
    for (const name of ["fine", "fields", "type", "glass"]) {
      await page.locator(`[name="shape-page"][value="${name}"]`).check({ force: true });
      found.push(...(await check(name)));
    }
    await page.getByRole("button", { name: "Get the theme" }).click();
    found.push(...(await check("get")));
    expect(found).toEqual([]);
  });

test("a phone shows the monitor and one module at a time", async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 375, height: 667 });
  const tab = (name: string) => page.locator(".desk-tabs").getByText(name).click();
  for (const [name, module] of [
    ["Themes", ".desk-rack"],
    ["Shape", ".module-shape"],
    ["Contrast", ".module-reads"],
    ["Color", ".module-color"],
  ] as const) {
    await tab(name);
    await expect(page.locator(module)).toBeInViewport({ ratio: 1 });
    for (const other of [".desk-rack", ".module-shape", ".module-reads", ".module-color"])
      if (other !== module) await expect(page.locator(other)).toBeHidden();
  }
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Shuffle" }).click();
  await expect(page.getByRole("menuitem", { name: "Shuffle" })).toBeHidden();
  await expect(page.getByLabel("Name of the theme")).not.toHaveValue("my-theme");
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over).toBe(0);
});
