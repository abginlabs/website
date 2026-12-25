import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const address = "/widgets/generator/";

async function open(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(address);
  await expect(page.locator("#desk[data-ready]")).toBeVisible();
}
const widget = (page: Page) => page.locator("#stage > .widget");
const scene = (page: Page) => page.locator("#scene");
const key = (page: Page, group: string, name: string) =>
  page.getByRole("group", { name: group, exact: true }).getByText(name, { exact: true });
const take = (page: Page, name: string) =>
  page.locator("#shelf").getByRole("button", { name, exact: true }).click();
const code = (page: Page) => page.locator("#code").textContent();
/** What the bench looks like, which no widget, style or theme may change. */
const bench = (page: Page) =>
  page.evaluate(() => {
    const read = (selector: string, properties: string[]) => {
      const style = getComputedStyle(document.querySelector(selector) as Element);
      return properties.map((property) => style.getPropertyValue(property));
    };
    return [
      document.documentElement.dataset["theme"],
      document.documentElement.dataset["style"],
      read("#desk", ["background-image", "color", "--ab-color-primary", "--ab-color-muted"]),
      read(".desk-top", ["background-image", "box-shadow", "font-family", "block-size"]),
      read(".bench-deck", ["background-image", "box-shadow", "block-size"]),
      read(".module-paint .segmented-item:last-of-type", ["color", "font-size"]),
      read(".desk-out .btn-primary", ["background-image", "color", "border-radius", "font-family"]),
    ];
  });

test("every widget comes to the screen, and nothing on the bench changes", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await open(page);
  const before = await bench(page);
  const names = await page.locator("#shelf .shelf-place:visible > button").allTextContents();
  expect(names.length).toBeGreaterThanOrEqual(33);
  for (const name of names) {
    await take(page, name);
    await expect(page.locator("#name")).toHaveText(name);
    await expect(widget(page)).toBeVisible();
    await expect(page.locator("#panel h2, #panel h3").first()).toHaveText(name);
  }
  expect(await bench(page)).toEqual(before);
  expect(problems).toEqual([]);
});

test("a style and a theme change the widget and never the bench", async ({ page }) => {
  await open(page);
  const before = await bench(page);
  const looks = new Set<string>();
  for (const style of ["Glass", "Neumorphism", "Clay", "Jelly", "Skeuo", "Standard"]) {
    await page.locator(".pad", { hasText: style }).click();
    await expect(scene(page)).toHaveAttribute("data-style", style.toLowerCase());
    await page.waitForLoadState("networkidle");
    expect(await bench(page)).toEqual(before);
    looks.add(
      await widget(page).evaluate((element) => {
        const { backgroundImage, boxShadow, borderRadius, backdropFilter } =
          getComputedStyle(element);
        return [backgroundImage, boxShadow, borderRadius, backdropFilter].join();
      }),
    );
  }
  expect(looks.size).toBe(6);
  await key(page, "What the widget stands on", "Page").click();
  const own = () => widget(page).evaluate((element) => getComputedStyle(element).backgroundColor);
  const light = await own();
  await page.getByLabel("Theme of your page").selectOption("yalda");
  await page.getByRole("group", { name: "Your page is" }).getByTitle("Dark").click();
  await expect(scene(page)).toHaveAttribute("data-theme", "yalda-dark");
  await expect.poll(own).not.toBe(light);
  expect(await bench(page)).toEqual(before);
});

test("words, sizes and colors go into the code, and undo takes them back", async ({ page }) => {
  await open(page);
  const first = await code(page);
  await page.getByRole("textbox", { name: "Title", exact: true }).fill("Tickets sold");
  await expect(widget(page).locator(".widget-title")).toHaveText("Tickets sold");
  await key(page, "Size of the widget", "Large").click();
  await key(page, "What the widget stands on", "Color").click();
  await page.locator(".inks [data-ink]").first().click();
  const made = (await code(page)) ?? "";
  expect(made).toContain("Tickets sold");
  expect(made).toContain("widget-l");
  expect(made).toContain("--ab-widget-color: oklch(");
  expect(made).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  const undo = page.getByRole("button", { name: "Undo" });
  while (await undo.isEnabled()) await undo.click();
  expect(await code(page)).toBe(first);
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(widget(page).locator(".widget-title")).toHaveText("Tickets sold");
});

test("a press on a piece of the widget opens its field", async ({ page }) => {
  await open(page);
  await widget(page).locator(".widget-value").click();
  await expect(page.getByRole("textbox", { name: "Value", exact: true })).toBeFocused();
  await key(page, "Content or code", "Code").click();
  await expect(page.locator("#live-code")).toContainText("widget-number");
  await widget(page).locator(".widget-title").click();
  await expect(page.getByRole("textbox", { name: "Title", exact: true })).toBeFocused();
});

test("the wheel paints it, a knob shapes it, and Auto gives the shape back", async ({ page }) => {
  await open(page);
  await key(page, "What the widget stands on", "Color").click();
  const disc = page.locator("#paint-wheel");
  const box = await disc.boundingBox();
  if (!box) throw new Error("The wheel is not on the page.");
  const before = await code(page);
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height / 2);
  await expect.poll(() => code(page)).not.toBe(before);
  const round = () => widget(page).evaluate((element) => getComputedStyle(element).borderRadius);
  const usual = await round();
  const corners = page.getByRole("slider", { name: /^Corners/ });
  await corners.focus();
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowDown");
  await expect.poll(round).not.toBe(usual);
  await page.locator('[data-auto="corners"]').click();
  await expect.poll(round).toBe(usual);
});

test("a free widget is pulled at its corner", async ({ page }) => {
  await open(page);
  await key(page, "Size of the widget", "Free").click();
  const grip = page.locator("#grip");
  await expect(grip).toBeVisible();
  const wide = () => widget(page).evaluate((element) => (element as HTMLElement).offsetWidth);
  const before = await wide();
  const box = await grip.boundingBox();
  if (!box) throw new Error("There is no corner to pull.");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 60, box.y - 20, { steps: 5 });
  await page.mouse.up();
  await expect.poll(wide).toBeLessThan(before - 40);
  await grip.focus();
  const after = await wide();
  await page.keyboard.press("ArrowRight");
  await expect.poll(wide).toBe(after + 8);
});

test("among others the widget has neighbors, and they fit on the screen", async ({ page }) => {
  await open(page);
  await page.getByRole("group", { name: "Show it" }).getByTitle("Among other widgets").click();
  for (const [size, count] of [
    ["Small", 5],
    ["Medium", 4],
    ["Large", 2],
  ] as const) {
    await key(page, "Size of the widget", size).click();
    await expect(page.locator(".scene-neighbor")).toHaveCount(count);
    const inside = () =>
      page.evaluate(() => {
        const room = document.querySelector("#scene")?.getBoundingClientRect();
        const set = document.querySelector("#set")?.getBoundingClientRect();
        return room && set && set.width <= room.width && set.height <= room.height;
      });
    await expect.poll(inside).toBe(true);
  }
});

test("a widget has more designs, and its words go along", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await open(page);
  const designs = page.getByRole("list", { name: "Designs of this widget" });
  await page.getByRole("textbox", { name: "Title", exact: true }).fill("Tickets sold");
  await designs.getByRole("button", { name: "Big" }).click();
  await expect(widget(page)).toHaveClass(/widget-number-big/);
  await expect(widget(page).locator(".widget-title")).toHaveText("Tickets sold");
  await expect(designs.getByRole("button", { name: "Big" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  // The shelf keeps one of each kind.
  await expect(
    page.locator("#shelf").getByRole("button", { name: "Number", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  for (const kind of [
    "Gauge",
    "Goal",
    "Levels",
    "Rings",
    "Trend",
    "Bars",
    "Breakdown",
    "Ranking",
  ]) {
    await take(page, kind);
    const count = await designs.getByRole("button").count();
    expect(count).toBeGreaterThan(1);
    for (let i = 0; i < count; i++) {
      await designs.getByRole("button").nth(i).click();
      await expect(designs.getByRole("button").nth(i)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#panel .g-field").first()).toBeVisible();
    }
  }
  await take(page, "Player");
  await expect(designs).toBeHidden();
  expect(problems).toEqual([]);
});

test("a widget goes out as HTML and comes back in", async ({ page }) => {
  await open(page);
  await take(page, "Weather");
  await page.getByRole("textbox", { name: "Title", exact: true }).fill("Shiraz");
  const made = (await code(page)) ?? "";
  await take(page, "Goal");
  await page.getByRole("button", { name: "Paste a widget" }).click();
  const box = page.getByRole("dialog", { name: "Go on with a widget you have" });
  await box.getByRole("textbox").fill("<p>Hello</p>");
  await box.getByRole("button", { name: "Use it" }).click();
  await expect(box.getByRole("alert")).toContainText("no Abgin widget");
  await box.getByRole("textbox").fill(made);
  await box.getByRole("button", { name: "Use it" }).click();
  await expect(box).toBeHidden();
  await expect(page.locator("#name")).toHaveText("Weather");
  await expect(widget(page).locator(".widget-title")).toHaveText("Shiraz");
  expect(await code(page)).toBe(made);
});

test("the shelf finds a widget by another word for it", async ({ page }) => {
  await open(page);
  const find = page.getByRole("searchbox");
  await find.fill("battery");
  const found = page.locator("#shelf .shelf-place:visible > button");
  await expect(found.filter({ hasText: "Levels" })).toBeVisible();
  // The other designs of a widget are found too.
  await expect(found.filter({ hasText: "Batteries" })).toBeVisible();
  await find.fill("nothing like this");
  await expect(found).toHaveCount(0);
  await expect(page.locator("#shelf-none")).toBeVisible();
});

test("everything has a name and enough contrast, and a phone shows one part at a time", async ({
  page,
}) => {
  await open(page);
  const check = () =>
    new AxeBuilder({ page }).exclude("#stage").exclude("#shelf .shelf-small").analyze();
  expect((await check()).violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, part] of [
    ["Widgets", ".shelf"],
    ["Color", ".module-paint"],
    ["Style", ".module-material"],
    ["Shape", ".module-shape"],
    ["Content", ".bench-panel"],
  ] as const) {
    await key(page, "Show", name).click();
    await expect(page.locator(part)).toBeInViewport();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  }
});

test("nothing overlaps or leaves the window between a phone and a wide desk", async ({ page }) => {
  await open(page);
  for (const width of [768, 959, 1024, 1151, 1152, 1279, 1280]) {
    await page.setViewportSize({ width, height: 768 });
    const wrong = await page.evaluate(() => {
      const boxes = [
        ...document.querySelectorAll(
          ".desk-top :is(.btn, .bench-name), .monitor-bar :is(.segmented-item, .btn), .desk-tabs .segmented-item, .module-head :is(.segmented-item, .desk-lock, .desk-lamp)",
        ),
      ]
        .filter((part) => part.checkVisibility())
        .map((part) => ({ part, box: part.getBoundingClientRect() }));
      const name = (part: Element) => part.getAttribute("aria-label") ?? part.textContent?.trim();
      const out = boxes.filter(({ box }) => box.left < 0 || box.right > innerWidth);
      const over = boxes.flatMap(({ part, box }, index) =>
        boxes
          .slice(index + 1)
          .filter(
            ({ box: other }) =>
              Math.min(box.right, other.right) - Math.max(box.left, other.left) > 3 &&
              Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 3,
          )
          .map((other) => `${name(part)} over ${name(other.part)}`),
      );
      return [...out.map(({ part }) => `${name(part)} is outside`), ...over];
    });
    expect(wrong, `${width} px`).toEqual([]);
  }
  await page.setViewportSize({ width: 1024, height: 768 });
  await key(page, "Show", "Shape").click();
  await expect(page.locator(".module-shape")).toBeInViewport();
  await expect(page.locator(".shelf")).toBeHidden();
});
