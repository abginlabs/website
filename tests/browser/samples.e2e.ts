import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readdirSync } from "node:fs";
import registry from "../../content-snapshot/registry.json" with { type: "json" };

const written = new Set(
  readdirSync("src/samples")
    .filter((name) => name.endsWith(".ts") && !name.endsWith(".demo.ts"))
    .map((name) => name.slice(0, -".ts".length)),
);
const pages = registry.documents.filter(({ id }) => written.has(id));
const sample = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const screen = (page: Page, name: string) => sample(page, name).frameLocator("iframe");
const open = (page: Page, id: string) =>
  page.goto(`/docs/components/${id}/`, { waitUntil: "networkidle" });

for (const { id, route } of pages) {
  test(`the page of ${id} fits a phone, has no errors, and everybody can use it`, async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400 && !response.url().endsWith("/favicon.ico"))
        problems.push(response.url());
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route, { waitUntil: "networkidle" });
    expect(
      await page.locator("html").evaluate((root) => root.scrollWidth - root.clientWidth),
    ).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page } as never)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    // The combobox sets this value itself, on purpose: only a word they don't know keeps browsers from adding a list.
    const own = (rule: string, html: string) =>
      rule === "autocomplete-valid" && html.includes('autocomplete="abgin-off"');
    expect(
      violations.flatMap(({ id, nodes }) =>
        nodes.filter(({ html }) => !own(id, html)).map(({ html }) => [id, html.slice(0, 160)]),
      ),
    ).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("links and forms of a sample stay on the page", async ({ page }) => {
  await open(page, "link");
  const address = page.url();
  await sample(page, "Basic").getByRole("link").click();
  expect(page.url()).toBe(address);
  await open(page, "join");
  await sample(page, "Search field with a button").getByRole("searchbox").fill("Shiraz");
  await page.keyboard.press("Enter");
  expect(page.url()).toContain("/docs/components/join/");
  expect(page.url()).not.toContain("?");
});

test("a sample can have a screen of its own, which wears the same style and theme", async ({
  page,
}) => {
  await open(page, "fab");
  const actions = sample(page, "Several actions");
  await actions.locator("iframe").scrollIntoViewIfNeeded();
  const small = screen(page, "Several actions");
  // It opens once by itself, so people see what it is about.
  await expect(small.getByRole("button", { name: "Photo" })).toBeVisible();
  await small.getByRole("button", { name: "Photo" }).click();
  await expect(small.getByRole("button", { name: "Photo" })).toBeHidden();

  await expect(small.locator("docs-stage")).toHaveAttribute("data-style", "standard");
  await page.evaluate(() => window.abginDocs.choose({ style: "clay", theme: "golab" }));
  await expect(small.locator("docs-stage")).toHaveAttribute("data-style", "clay");
  await expect(small.locator("docs-stage")).toHaveAttribute("data-theme", "golab");
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(small.locator("docs-stage")).toHaveAttribute("data-theme", "golab-dark");
});

test("Glass puts a photo only behind what is made of glass", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("abgin.docs.look", JSON.stringify({ style: "glass", theme: "abgineh" })),
  );
  await open(page, "segmented");
  await expect(page.locator(".docs-stage [data-stage-photo]").first()).toBeVisible();
  await open(page, "chip");
  await expect(page.locator(".docs-stage [data-stage-photo]")).toHaveCount(0);
});

test("the samples of the actions work", async ({ page }) => {
  await open(page, "join");
  const view = sample(page, "Choose one");
  await view.getByRole("button", { name: "Week" }).click();
  await expect(view.getByRole("button", { name: "Week" })).toHaveAttribute("aria-pressed", "true");
  await expect(view.getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "false");

  await open(page, "chip");
  const guests = sample(page, "Remove a value");
  await guests.getByRole("button", { name: "Remove Navid" }).click();
  await expect(guests.getByRole("button")).toHaveCount(3);
  await expect(guests.getByRole("button", { name: "Remove Leila" })).toBeFocused();

  await open(page, "swap");
  const root = page.locator("html");
  await sample(page, "Light and dark").getByRole("checkbox").check();
  await expect(root).toHaveAttribute("data-theme", "dark");
  const three = sample(page, "Light, dark or the device’s own").getByRole("button").first();
  await expect(three).toHaveAccessibleName("Theme: Dark");
  await three.click();
  await expect(three).toHaveAccessibleName("Theme: System");
  await expect(root).toHaveAttribute("data-theme", "auto");
});

test("the samples of the text fields work", async ({ page }) => {
  await open(page, "code-entry");
  const code = sample(page, "Wrong code");
  await expect(code.getByRole("status")).toBeVisible();
  await code.getByRole("textbox").fill("4829");
  await expect(code.getByRole("status")).toBeHidden();
  await code.getByRole("textbox").fill("482914");
  await expect(code.getByRole("status")).toBeVisible();

  await open(page, "date-field");
  const from = page.locator("#due");
  await page.getByRole("button", { name: "Choose a date, Due date" }).click();
  await page.getByRole("gridcell", { name: /18/ }).first().click();
  await expect(from).toHaveValue("03/18/2027");
  await expect(page.locator("#safar")).toHaveValue("۱۴۰۶/۰۱/۰۱");

  await open(page, "field");
  const mail = sample(page, "An error that shows by itself");
  await mail.getByRole("textbox").fill("leila");
  await mail.getByRole("textbox").blur();
  await expect(mail.getByText("That isn't an email address yet.").first()).toBeVisible();

  await open(page, "file-input");
  const photos = sample(page, "Pictures with a preview");
  await photos.scrollIntoViewIfNeeded();
  await photos.getByRole("button", { name: "Remove lupines.jpg" }).click();
  await expect(photos.getByRole("listitem")).toHaveCount(2);
  const sending = sample(page, "Upload progress");
  await expect(sending.getByRole("progressbar").first()).toBeVisible();
  await expect(sending.getByRole("progressbar")).toHaveCount(0, { timeout: 15_000 });

  await open(page, "search");
  const cities = sample(page, "Search as you type");
  await cities.getByRole("searchbox").fill("shi");
  await expect(cities.getByRole("listitem")).toHaveText(["Shiraz"]);
  await cities.getByRole("button", { name: "Clear search" }).click();
  await expect(cities.getByRole("listitem")).toHaveCount(5);
});

test("the samples of the choices work", async ({ page }) => {
  await open(page, "checkbox");
  const extras = sample(page, "A list with one for all");
  const everything = extras.getByRole("checkbox", { name: "Everything" });
  await expect(everything).toBeChecked({ indeterminate: true });
  await extras.getByRole("checkbox", { name: "Tea" }).check();
  await expect(everything).toBeChecked();
  await everything.uncheck();
  await expect(extras.getByRole("checkbox", { name: "Honey" })).not.toBeChecked();

  await open(page, "color-field");
  await expect(page.locator("#wrong")).toHaveValue("light blue");
  await expect(page.locator("#wrong")).toHaveAttribute("aria-invalid", "true");
  await sample(page, "With ready colors").getByRole("radio", { name: "Rose" }).check();
  await expect(page.locator("#tag")).toHaveValue(/^oklch\(65% 0\.2\d* \d/);

  await open(page, "combobox");
  const server = sample(page, "From a server");
  await server.getByRole("combobox").click();
  await page.keyboard.type("mina");
  await page.getByRole("option", { name: "Mina Rahimi" }).click();
  await expect(page.locator("#person")).toHaveValue("Mina Rahimi");

  await open(page, "range");
  await page.locator("#light").fill("35");
  await expect(page.locator("#shown")).toHaveText("35");
});

test("the samples of the layout work", async ({ page }) => {
  await open(page, "accordion");
  const questions = sample(page, "Only one open at a time").locator("docs-stage");
  await questions.getByText("Can I send it back?").click();
  await expect(questions.getByText("Yes, for thirty days.")).toBeVisible();
  await expect(questions.getByText("Two days after you order.")).toBeHidden();

  await open(page, "carousel");
  const photos = sample(page, "Basic").getByRole("region", { name: "Photos" });
  await photos.getByRole("list").focus();
  await page.keyboard.press("ArrowRight");
  await expect(photos.getByRole("img", { name: "A green wave" })).toBeInViewport({ ratio: 0.9 });
  const dots = sample(page, "With dots");
  await dots.getByRole("link", { name: "Photo 3 of 4" }).click();
  await expect(dots.getByRole("link", { name: "Photo 3 of 4" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  expect(page.url()).not.toContain("#");

  await open(page, "shell");
  const rail = screen(page, "Sidebar as a small rail");
  await sample(page, "Sidebar as a small rail").locator("iframe").scrollIntoViewIfNeeded();
  await rail.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect(rail.getByText("Calendar")).toBeVisible();
  await expect(
    screen(page, "With a header").getByRole("button", { name: "Menu", includeHidden: true }),
  ).toBeHidden();
  await sample(page, "On a phone").locator("iframe").scrollIntoViewIfNeeded();
  const phone = screen(page, "On a phone");
  await expect(phone.getByRole("navigation", { name: "Main" })).toBeVisible();
  await page.keyboard.press("Escape");

  await open(page, "screen");
  const mail = screen(page, "Basic");
  await mail.getByRole("link", { name: "Lunch on Friday" }).click();
  await expect(mail.getByText("Are we still on for noon?")).toBeVisible();
  await mail.getByRole("link", { name: "Inbox" }).click();
  await expect(mail.getByRole("heading", { name: "Inbox" })).toBeVisible();
});
