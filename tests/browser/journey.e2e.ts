// The rules of contracts/JOURNEY_CONTRACT.md that a test can see.
import { expect, test, type Page } from "@playwright/test";

const menu = [
  ["Docs", "/docs/"],
  ["Styles", "/styles/"],
  ["Themes", "/themes/"],
  ["Widgets", "/widgets/"],
];
/** One page of every kind, and the place in the menu that is marked on it. */
const pages = [
  ["/", undefined],
  ["/styles/", "Styles"],
  ["/themes/", "Themes"],
  ["/widgets/", "Widgets"],
  ["/docs/", "Docs"],
  ["/docs/installation/", "Docs"],
  ["/docs/components/", "Docs"],
  ["/docs/components/button/", "Docs"],
  ["/docs/styling/themes/", "Docs"],
  ["/changelog/", "Docs"],
] as const;

const links = (page: Page) =>
  page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link")
    .evaluateAll((all) =>
      all.map((link) => [
        link.textContent!.trim(),
        new URL((link as HTMLAnchorElement).href).pathname,
      ]),
    );

for (const [name, width, height] of [
  ["a computer", 1440, 900],
  ["a phone", 360, 740],
] as const) {
  test(`every page has the same menu and the search on ${name}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height });
    for (const [route, marked] of pages) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(await links(page), route).toEqual(menu);
      const main = page.getByRole("navigation", { name: "Main", exact: true });
      for (const link of await main.getByRole("link").all())
        await expect(link, route).toBeInViewport({ ratio: 1 });
      const current = main.locator("[aria-current]");
      if (marked) await expect(current, route).toHaveText(marked);
      else await expect(current, route).toHaveCount(0);
      await expect(page.locator("[data-search-trigger]"), route).toBeInViewport({ ratio: 1 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        route,
      ).toBeLessThanOrEqual(0);
    }
  });
}

test("the search opens from the home page with the keyboard and leads to a component", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-search-trigger]")).toBeVisible();
  await page.keyboard.press("Control+K");
  const field = page.getByRole("dialog").getByRole("searchbox");
  await expect(field).toBeFocused();
  await field.fill("button");
  await expect(page.getByRole("dialog").getByRole("link").first()).toContainText("Button");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/docs\/components\/button\/$/);
});

test("the home page starts on its first screen: to the installation, or with one line", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const [width, height] of [
    [1440, 900],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const first = page.getByRole("region", { name: /^More than/ });
    const line = first.getByRole("button", { name: /npm create @abgin@latest$/ });
    await expect(line).toBeInViewport({ ratio: 1 });
    await line.click();
    await expect(first.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "npm create @abgin@latest",
    );
    const start = first.getByRole("link", { name: "Get started" });
    await expect(start).toBeInViewport({ ratio: 1 });
    await start.click();
    await expect(page.getByRole("heading", { name: "Installation", level: 1 })).toBeVisible();
  }
});

test("every page ends with a next step", async ({ page }) => {
  test.setTimeout(60_000);
  for (const [route] of pages) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const onward = page.locator("[data-onward]");
    await expect(onward, route).toHaveCount(1);
    const ways = await onward.evaluate((end) =>
      [end, ...end.querySelectorAll("a")].flatMap((link) =>
        link instanceof HTMLAnchorElement ? [new URL(link.href).pathname] : [],
      ),
    );
    expect(ways.length, route).toBeGreaterThan(0);
    expect(ways, route).not.toContain(route);
  }
  // From the installation to the first component, and on from there.
  await page.goto("/docs/installation/");
  const end = page.getByRole("navigation", { name: "Where to next" });
  await end.getByRole("link", { name: "Button" }).click();
  await expect(page.getByRole("heading", { name: "Button", level: 1 })).toBeVisible();
  await expect(end.getByRole("link")).toHaveCount(3);
  await expect(end).toContainText("Next in Actions");
});

for (const [route, thing, reading] of [
  ["/themes/generator/", "theme", "Themes in the docs"],
  ["/widgets/generator/", "widget", "Number in the docs"],
] as const)
  test(`the ${thing} generator says where the code goes, and leads on`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    const parent = route.replace("generator/", "");
    await expect(page.locator(".desk-ways").getByRole("link")).toHaveText([
      "Home",
      /^(Themes|Widgets)$/,
      "Docs",
    ]);
    await expect(page.locator(`.desk-ways a[href="${parent}"]`)).toBeVisible();

    await page.getByRole("button", { name: `Get the ${thing}` }).click();
    const dialog = page.getByRole("dialog", { name: `Get the ${thing}` });
    const steps = dialog.getByRole("listitem");
    await expect(steps).toHaveCount(3);
    await expect(steps.first()).toContainText(
      thing === "theme" ? "Save it as my-theme.css" : "Paste it where the widget goes",
    );
    for (const kind of await dialog.locator('input[name="as"]:enabled').all()) {
      await kind.check({ force: true });
      await expect(steps).toHaveCount(3);
    }
    await dialog.getByRole("link", { name: reading }).click();
    await expect(page.locator("main h1")).toBeVisible();

    // On a phone the same ways wait under "More".
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(route);
    await page.getByRole("button", { name: "More" }).click();
    const more = page.getByRole("menu", { name: "More" });
    await expect(more.getByRole("menuitem", { name: "Docs" })).toBeVisible();
    await expect(more.getByRole("menuitem", { name: "Home" })).toHaveAttribute("href", "/");
    await more.locator(`a[href="${parent}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${parent}$`));
  });

test("the look somebody picks goes along to the docs", async ({ page }) => {
  const stage = page.locator("main docs-stage:not([data-as])").first();
  await page.goto("/styles/#clay");
  await page.locator("#clay").getByRole("link", { name: "See it in the docs: Clay" }).click();
  await expect(page).toHaveURL(/\/docs\/components\/$/);
  await expect(stage).toHaveAttribute("data-style", "clay");

  await page.goto("/themes/#caspian");
  await page.locator("#caspian").getByRole("link", { name: "See it in the docs: Caspian" }).click();
  await expect(stage).toHaveAttribute("data-theme", /^caspian/);
  await expect(stage).toHaveAttribute("data-style", "clay");
  // It stays on the next page, and after a visit.
  await page.goto("/docs/components/card/");
  await expect(stage).toHaveAttribute("data-theme", /^caspian/);
});

test("search finds styles, themes and generators too", async ({ page }) => {
  await page.goto("/docs/");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Search", exact: true });
  const input = dialog.getByRole("searchbox");
  const results = dialog.locator("[data-search-results] a");
  for (const [query, place] of [
    ["caspian", "/themes/#caspian"],
    ["glass style", "/styles/#glass"],
    ["theme generator", "/themes/generator/"],
    ["widget gen", "/widgets/generator/"],
  ] as const) {
    await input.fill(query);
    await expect(results.first(), query).toHaveAttribute("href", place);
  }
  // A component still comes first under its own name.
  await input.fill("button");
  await expect(results.first()).toHaveAttribute("href", /^\/docs\/components\/button\//);
});

test("nothing leads to a page that isn't ready", async ({ page, request }) => {
  const found = new Map<string, string>();
  for (const [route] of [...pages, ["/themes/generator/"], ["/widgets/generator/"]] as const) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const all = await page.locator("a[href]").evaluateAll((links) =>
      links
        .map((link) => new URL((link as HTMLAnchorElement).href))
        .filter(({ origin }) => origin === location.origin)
        .map(({ pathname }) => pathname),
    );
    for (const path of all) if (!found.has(path)) found.set(path, route);
  }
  const empty = await Promise.all(
    [...found].map(async ([path, from]) =>
      (await (await request.get(path)).text()).includes("Under construction")
        ? [`${from} leads to ${path}`]
        : [],
    ),
  );
  expect(empty.flat()).toEqual([]);
});

for (const path of ["/", "/styles/", "/themes/", "/widgets/"])
  test(`the bar of ${path} has its ground at once and comes back on the way up`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const bar = page.locator("[data-top]");
    const find = bar.getByRole("button", { name: "Search" });
    await expect(find).toBeVisible();
    await expect(bar).toHaveAttribute("data-returns");
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 240);
    await expect(find).toBeHidden();
    // Still on the first picture, where its words would run through the bar.
    await page.mouse.wheel(0, -120);
    await expect(find).toBeInViewport({ ratio: 1 });
    await expect(bar).toHaveAttribute("data-past");
    // The keyboard brings it back too.
    await page.mouse.wheel(0, 600);
    await expect(find).toBeHidden();
    await page.keyboard.press("Home");
    await expect(find).toBeInViewport({ ratio: 1 });
    await expect(bar).not.toHaveAttribute("data-past");
  });
