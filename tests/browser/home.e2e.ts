import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Every section, in the order of the page, by the name a screen reader gives it. */
const sections = [
  /^More than/,
  /^One page, 240 looks$/,
  /^The six styles$/,
  /^Twenty windows/,
  /^Drop in one color/,
  /^Six ways to turn off the light$/,
  /^Glass that/,
  /pieces that/,
  /^Carry only what you use$/,
  /^Two desktops/,
  /^Dress up for/,
  /^Made with Abgin$/,
  /^Pour it into any project$/,
  /^The quiet/,
  /^One line and you are in$/,
  /^Free to use/,
  /^What is abgineh/,
];

function watch(page: Page) {
  const problems: string[] = [];
  const outside: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
  });
  page.on("request", (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol.startsWith("http") && hostname !== "127.0.0.1") outside.push(request.url());
  });
  return { problems, outside };
}

/** Scrolls through the whole page, so every section wakes up. */
async function walk(page: Page) {
  for (const section of await page.locator("main > section, footer").all()) {
    await section.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(120);
  }
}

test("the home page shows every section, loads nothing from outside, and fits a phone", async ({
  page,
}) => {
  const seen = watch(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const shown = page.locator("main > section");
  await expect(shown).toHaveCount(sections.length);
  for (const [index, name] of sections.entries()) {
    await expect(shown.nth(index)).toHaveAccessibleName(name);
  }
  await walk(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await walk(page);
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over).toBe(0);
  expect(seen).toEqual({ problems: [], outside: [] });
});

test("the home page reads well with a screen reader", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await walk(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  await info.attach("home-accessibility", {
    body: JSON.stringify(violations, null, 2),
    contentType: "application/json",
  });
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
});

test("without WebGL the pictures stay still and every headline is readable", async ({ page }) => {
  const seen = watch(page);
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, ...args: unknown[]) {
        return args[0] === "webgl2" ? null : Reflect.apply(getContext, this, args);
      },
    });
  });
  await page.goto("/");
  const hall = page.locator("#top");
  await expect(hall).toHaveAttribute("data-still", "");
  // There is nothing to walk through, so the hall is one screen.
  expect((await hall.boundingBox())?.height).toBe(page.viewportSize()?.height);

  await page.locator("#glass").scrollIntoViewIfNeeded();
  const headline = page.getByRole("heading", { name: /^Glass that/ });
  await expect(headline).not.toHaveCSS("color", "rgba(0, 0, 0, 0)");
  await expect(page.getByRole("radio", { name: "Lite" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Ultra" })).toBeDisabled();
  expect(seen.problems).toEqual([]);
});

test("the keyboard types the way to install that you pick", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const install = page.locator("#install");
  await install.scrollIntoViewIfNeeded();
  await install.getByRole("radio", { name: "Tailwind" }).check({ force: true });
  await expect(install.locator("[data-command-text]")).toHaveText(/npm install @abgin\/tailwind/);
  await expect(install).toContainText("your Tailwind stylesheet");
});

test("one switch turns the whole wall, and a link explains what a style is", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const looks = page.locator("#why");
  const night = looks.locator("[data-wall] > [data-theme$='dark']");
  await expect(night).toHaveCount(0);
  const wall = looks.locator("[data-wall] > label");
  await wall.nth(30).click();
  await expect(night).toHaveCount(120);
  await wall.nth(30).click();
  await expect(night).toHaveCount(0);
  await looks.getByRole("link", { name: "What is a style?" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("One switch, made six times");
});

test("below the names of the themes, two buttons lead to their page and to the generator", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const window = page.locator("#themes");
  await expect(window.getByRole("link", { name: "Theme generator" })).toHaveAttribute(
    "href",
    "/themes/generator/",
  );
  await window.getByRole("link", { name: "Explore themes" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Twenty ways to be remembered");
});

test("the menu leads to the four main pages and to GitHub, on a phone too", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const bar = page.getByRole("banner");
  for (const [name, address] of [
    ["Docs", /^\/docs\//],
    ["Styles", "/styles/"],
    ["Themes", "/themes/"],
    ["Widgets", "/widgets/"],
    ["GitHub", /^https:\/\/github\.com\//],
  ] as const) {
    const link = bar.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("href", address);
    await expect(link).toBeInViewport({ ratio: 1 });
  }
  const last = await bar.getByRole("link", { name: "GitHub", exact: true }).boundingBox();
  expect(last!.x + last!.width).toBeLessThanOrEqual(360 - 12);
});

test("without a graphics card the page keeps its still pictures and answers at once", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#top")).toHaveAttribute("data-still", "");
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Docs", exact: true })
    .click({ timeout: 5000 });
  await expect(page).toHaveURL(/\/docs\//);
});

test("the pictures are drawn live where the browser can", async ({ page }) => {
  const seen = watch(page);
  await page.setViewportSize({ width: 480, height: 400 });
  await page.goto("/?renderer=software");
  await expect(page.locator("#top")).toHaveAttribute("data-live", "");
  expect(seen.problems).toEqual([]);
});

test("the dial gives its section a new theme and leaves the rest of the page alone", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.locator("#color");
  const dial = section.getByRole("slider", { name: /^Your color/ });
  const card = section.locator("figure");
  await dial.scrollIntoViewIfNeeded();
  await expect(section.locator(".knob")).toHaveAttribute("data-abgin-knob", /dial/);
  const wide = (await card.boundingBox())!.width;
  const sheets = () => page.locator("style, link[rel=stylesheet]").count();
  const before = await sheets();

  // The first color comes with the page; the last one is as far from it as the wheel goes.
  await expect(section).toHaveCSS("background-color", "oklch(0.975 0.014 28)");
  await dial.press("End");
  await expect(section).toHaveCSS("background-color", "oklch(0.975 0.014 0)");
  await expect(card).toContainText('"secondary": "oklch(74% 0.12 38)"');
  await dial.press("ArrowLeft");
  await expect(card).toContainText('"primary": "oklch(60% 0.17 359)"');

  expect(await sheets()).toBe(before);
  expect((await card.boundingBox())!.width).toBe(wide);
});
