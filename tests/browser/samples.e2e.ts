import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readDocumentationVersions } from "../../scripts/documentation-versions.mjs";
import { openDocuments } from "../../scripts/documents.mjs";

const { default: newest } = readDocumentationVersions();
const { ids = [] } = openDocuments("documents", newest?.lock.frameworkVersion) ?? {};
const pages = [...(newest?.documents ?? []), ...(newest?.pages ?? [])].filter(({ id }) =>
  ids.includes(id),
);
const sample = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const screen = (page: Page, name: string) => sample(page, name).frameLocator("iframe");
const open = (page: Page, id: string) =>
  page.goto(pages.find((one) => one.id === id)?.route ?? "", { waitUntil: "networkidle" });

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
    // The page of the big letters says that two of the colors are too pale for a light page. A phone shows no
    // titles of columns, where the row they stand in keeps its role. And the dots under a carousel are narrow on
    // purpose, because people swipe the pages themselves. The words under a skeleton are never seen: they only say how
    // long its bar is.
    const known: [rule: string, part: string][] = [
      ["autocomplete-valid", 'autocomplete="abgin-off"'],
      ["color-contrast", "display-text-neutral"],
      ["color-contrast", "display-text-warning"],
      ["aria-required-children", '<tr role="row">'],
      ["target-size", "page-control-dot"],
      ["color-contrast", 'class="skeleton"'],
    ];
    const own = (rule: string, html: string) =>
      known.some(([name, part]) => rule === name && html.includes(part));
    expect(
      violations.flatMap(({ id, nodes }) =>
        nodes.filter(({ html }) => !own(id, html)).map(({ html }) => [id, html.slice(0, 160)]),
      ),
    ).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("links and forms of a sample stay on the page", { tag: "@page" }, async ({ page }) => {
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

test(
  "a sample can have a screen of its own, which wears the same style and theme",
  { tag: "@page" },
  async ({ page }) => {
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
  },
);

test("Glass puts a photo only behind what is made of glass", { tag: "@page" }, async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("abgin.docs.look", JSON.stringify({ style: "glass", theme: "abgineh" })),
  );
  await open(page, "segmented");
  await expect(page.locator(".docs-stage [data-stage-photo]").first()).toBeVisible();
  await open(page, "chip");
  await expect(page.locator(".docs-stage [data-stage-photo]")).toHaveCount(0);
});

test(
  "a component with files of its own gets them all, and its page names them",
  { tag: "@page" },
  async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem("abgin.docs.look", JSON.stringify({ style: "glass", theme: "abgineh" })),
    );
    await open(page, "tabbar");
    const seeThrough = (bar: Locator) =>
      bar.evaluate((element) => getComputedStyle(element).backdropFilter);
    expect(await seeThrough(sample(page, "Basic").locator(".tabbar"))).toContain("blur");
    await sample(page, "At the bottom of the screen").locator("iframe").scrollIntoViewIfNeeded();
    const small = screen(page, "At the bottom of the screen").locator(".tabbar");
    await expect(small).toBeVisible();
    expect(await seeThrough(small)).toContain("blur");

    await page.getByRole("link", { name: "Files to load" }).click();
    await expect(page.getByRole("region", { name: "Stylesheets to load" })).toContainText(
      '@import "@abgin/styles/glass/tabbar.css";',
    );
    await expect(page.getByRole("region", { name: "Script to load" })).toBeVisible();
  },
);

test(
  "a kind of input holds on every page of a text field, and stands in the code",
  { tag: "@page" },
  async ({ page }) => {
    await open(page, "input");
    const code = page.getByRole("region", { name: "Code of Basic" });
    await expect(code).not.toContainText("field-");
    await page.getByRole("button", { name: "Kind of input: Box" }).click();
    await page.getByRole("radio", { name: "Underline" }).check({ force: true });
    await expect(code).toContainText('class="input field-underline"');
    await expect(sample(page, "Basic").locator("[data-docs-copy]")).toHaveAttribute(
      "data-docs-copy",
      /class="input field-underline"/,
    );
    const edge = (field: Locator) =>
      field.evaluate((element) => getComputedStyle(element).getPropertyValue("--ab-field-line"));
    expect(await edge(sample(page, "Basic").getByRole("textbox"))).toBe("1");

    await open(page, "textarea");
    await expect(page.getByRole("button", { name: "Kind of input: Underline" })).toBeVisible();
    expect(await edge(sample(page, "Basic").getByRole("textbox"))).toBe("1");
    await page.getByRole("button", { name: "Kind of input: Underline" }).click();
    await page.getByRole("link", { name: "See all kinds" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kinds of input");
    expect(await edge(sample(page, "Box").getByLabel("Name"))).toBe("0");
  },
);

test("the samples of the actions work", { tag: "@page" }, async ({ page }) => {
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

test("the samples of the text fields work", { tag: "@page" }, async ({ page }) => {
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

test("the samples of the choices work", { tag: "@page" }, async ({ page }) => {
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

test("the samples of the layout work", { tag: "@page" }, async ({ page }) => {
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

test("the samples of the data display work", { tag: "@page" }, async ({ page }) => {
  await open(page, "data-table");
  const sort = sample(page, "Sort");
  const first = sort.locator("tbody th").first();
  await sort.getByRole("button", { name: "Total" }).click();
  await expect(first).toHaveText("1044");
  await sort.getByRole("button", { name: "Total" }).click();
  await expect(first).toHaveText("1043");

  const choose = sample(page, "Choose rows");
  await choose.getByRole("checkbox", { name: "Invoice 1042" }).check();
  await expect(choose.locator(".data-table-count")).toHaveText("1 chosen");
  await expect(choose.getByRole("button", { name: "Mark paid" })).toBeVisible();

  const search = sample(page, "Search and filters");
  await search.getByRole("searchbox").fill("nobody");
  await expect(search.getByRole("heading", { name: "No orders found" })).toBeVisible();
  await search.getByRole("button", { name: "Show all orders" }).click();
  await search.getByLabel("Status").selectOption("Late");
  await expect(search.locator("tbody tr:visible")).toHaveCount(1);

  const pages = sample(page, "Pages");
  await expect(pages.locator(".data-table-range")).toHaveText("1–3 of 7");
  await pages.getByRole("button", { name: "Next page" }).click();
  await expect(pages.locator(".data-table-range")).toHaveText("4–6 of 7");

  const opens = sample(page, "Rows that open");
  await opens.getByRole("button", { name: "What is in order 1042" }).click();
  await expect(opens.locator("#order-1042")).toBeVisible();

  const columns = sample(page, "Show and hide columns");
  await expect(columns.getByRole("columnheader", { name: "Since" })).toBeHidden();
  await columns.getByRole("button", { name: "Columns" }).click();
  await columns.getByRole("menuitemcheckbox", { name: "Since" }).click();
  await expect(columns.getByRole("columnheader", { name: "Since" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    sample(page, "Loading and empty").getByRole("heading", { name: "No orders yet" }),
  ).toBeVisible();

  await open(page, "countdown");
  const seconds = sample(page, "Basic").locator('[data-unit="seconds"] .countdown-text');
  const before = await seconds.textContent();
  await expect(seconds).not.toHaveText(before ?? "");

  await open(page, "list");
  await sample(page, "Pick one").getByRole("radio", { name: "Light" }).check();
  await sample(page, "With switches").getByText("Airplane mode").first().click();
  await expect(page.getByRole("switch", { name: "Airplane mode" })).toBeChecked();

  await open(page, "swipe");
  await sample(page, "Basic").getByRole("link", { name: "Lunch on Friday" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Flag" })).toBeInViewport({ ratio: 0.9 });

  await open(page, "tree");
  await sample(page, "Basic").getByText("tests", { exact: true }).first().click();
  await expect(sample(page, "Basic").getByText("smoke.ts").first()).toBeVisible();
});

test("the samples of the navigation work", { tag: "@page" }, async ({ page }) => {
  await open(page, "look-switch");
  const stage = (name: string) => sample(page, name).locator("docs-stage");
  await sample(page, "Style and theme").getByText("Clay", { exact: true }).first().click();
  await sample(page, "Style and theme").getByText("Golab", { exact: true }).first().click();
  await expect(stage("Style and theme")).toHaveAttribute("data-style", "clay");
  await expect(stage("Style and theme")).toHaveAttribute("data-theme", /golab/);
  await expect(stage("Basic")).toHaveAttribute("data-style", "standard");
  await sample(page, "Light and dark").getByRole("switch").uncheck();
  await sample(page, "Light and dark").getByRole("button", { name: "Dark" }).click();
  await expect(stage("Light and dark")).toHaveAttribute("data-theme", /dark/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "auto");

  await open(page, "navbar-mega");
  const mega = sample(page, "Basic");
  await mega.getByRole("button", { name: "Products" }).click();
  await expect(mega.getByRole("link", { name: "Templates" })).toBeVisible();

  await open(page, "menu");
  const commands = sample(page, "Commands of an app");
  await commands.getByRole("menuitem", { name: "Zoom in" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(commands.getByRole("menuitem", { name: "Zoom out" })).toBeFocused();
  const grid = commands.getByRole("menuitemcheckbox", { name: "Grid" });
  await grid.click();
  await expect(grid).toHaveAttribute("aria-checked", "false");

  await open(page, "page-control");
  const photos = sample(page, "Basic");
  await photos.getByRole("link", { name: "Photo 2 of 3" }).click({ force: true });
  await expect(photos.getByRole("link", { name: "Photo 2 of 3" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  await open(page, "sidebar");
  await sample(page, "Basic").getByRole("link", { name: "Calendar" }).click();
  await expect(sample(page, "Basic").getByRole("link", { name: "Calendar" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(sample(page, "Basic").locator("docs-stage [aria-current]")).toHaveCount(1);
  const rail = sample(page, "As a small rail").getByRole("navigation");
  const narrow = (await rail.boundingBox())?.width ?? 0;
  await rail.getByRole("button").click();
  await expect.poll(async () => (await rail.boundingBox())?.width).toBeGreaterThan(narrow * 2);

  await open(page, "tabs");
  await sample(page, "Basic").getByRole("tab", { name: "Billing" }).click();
  await expect(sample(page, "Basic").getByRole("tabpanel")).toHaveText(
    "Your cards and your invoices.",
  );

  await open(page, "toolbar");
  const bold = sample(page, "Basic").getByRole("button", { name: "Bold" });
  await bold.click();
  await expect(bold).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("ArrowRight");
  await expect(sample(page, "Basic").getByRole("button", { name: "Italic" })).toBeFocused();
  await sample(page, "With a menu").getByRole("button", { name: "More" }).click();
  await expect(sample(page, "With a menu").getByRole("menuitem", { name: "Delete" })).toBeVisible();

  await open(page, "tabbar");
  await sample(page, "Basic").getByRole("link", { name: "Library" }).click();
  await expect(sample(page, "Basic").getByRole("link", { name: "Library" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

/** The screen of a sample, once people see it and what it shows has opened by itself. */
async function seen(page: Page, name: string) {
  await sample(page, name).locator("iframe").scrollIntoViewIfNeeded();
  return screen(page, name);
}

test("the samples of the feedback work", { tag: "@page" }, async ({ page }) => {
  await open(page, "toast");
  const deleted = await seen(page, "With an undo button");
  await expect(deleted.getByText("Message deleted")).toBeVisible();
  await deleted.getByRole("button", { name: "Undo" }).click();
  await expect(deleted.getByText("Message deleted")).toBeHidden();
  await deleted.getByRole("button", { name: "Delete the message" }).click();
  await expect(deleted.getByText("Message deleted")).toBeVisible();

  const both = await seen(page, "Success and error");
  await expect(both.locator(".toast-success")).toBeVisible();
  await expect(both.locator(".toast-error")).toContainText("The photo is too big");

  const corner = await seen(page, "In another corner");
  await expect(corner.locator(".toast")).toBeInViewport({ ratio: 0.9 });
  await expect(corner.locator(".toast-region")).toHaveAttribute(
    "data-placement",
    "block-start end",
  );

  await open(page, "refresh");
  const mails = await seen(page, "With a refresh button");
  await mails.getByRole("button", { name: "Check for mail" }).click();
  await expect(mails.locator(".refresh")).toHaveAttribute("aria-busy", "true");
  await expect(mails.getByText("Tara Jalali")).toBeVisible();
  await expect(mails.locator(".refresh")).toHaveAttribute("aria-busy", "false");
});

test("the samples of the overlays work", { tag: "@page" }, async ({ page }) => {
  await open(page, "modal");
  const rules = await seen(page, "Basic");
  await expect(rules.getByRole("dialog", { name: "House rules" })).toBeVisible();
  // It opened by itself, so the keyboard is still where it was.
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");
  await rules.getByRole("button", { name: "Got it" }).click();
  await expect(rules.getByRole("dialog")).toBeHidden();
  await rules.getByRole("button", { name: "House rules" }).click();
  await expect(rules.getByRole("button", { name: "Got it" })).toBeFocused();
  await sample(page, "Sizes").getByRole("button", { name: "Small", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Small" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  await open(page, "drawer");
  const filters = await seen(page, "With filters");
  await filters.getByRole("checkbox", { name: "With a balcony" }).check();
  await filters.getByRole("button", { name: "Done" }).click();
  await expect(filters.getByRole("group", { name: "Filters" })).toBeHidden();

  await open(page, "dropdown");
  const share = await seen(page, "A menu in a menu");
  await share.getByRole("menuitem", { name: "Mina" }).click();
  await expect(share.getByRole("menu")).toHaveCount(0);
  await sample(page, "From each side").getByRole("button", { name: "After" }).click();
  await expect(page.getByRole("menu", { name: "After" })).toBeVisible();

  await open(page, "popover");
  const rename = await seen(page, "With a form");
  await expect(rename.getByRole("dialog", { name: "Rename" })).toBeVisible();

  await open(page, "sheet");
  const places = await seen(page, "Half and full height");
  await places.getByRole("button", { name: "Full height" }).click();
  await expect(places.locator(".sheet")).toHaveClass(/sheet-expanded/);

  await open(page, "command");
  const pages = await seen(page, "Basic");
  await pages.getByRole("combobox").fill("inv");
  await expect(pages.getByRole("option")).toHaveCount(1);
  await expect((await seen(page, "Nothing found")).getByText("Try the name")).toBeVisible();

  await open(page, "context-menu");
  await sample(page, "Right-click a file").getByText("Hotel").first().click({ button: "right" });
  await page.getByRole("menuitem", { name: "Share" }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect((await seen(page, "Basic")).getByRole("menuitem", { name: "Copy" })).toBeVisible();

  await open(page, "tooltip");
  await sample(page, "Basic").getByRole("button", { name: "Save" }).focus();
  await expect(page.getByRole("tooltip", { name: "Saves the document" })).toBeVisible();
  await expect((await seen(page, "Colors")).getByRole("tooltip")).toHaveCount(8);
});

test("the samples of the foundations work", { tag: "@page" }, async ({ page }) => {
  await open(page, "motion");
  const ball = sample(page, "Basic").locator(".docs-track i").first();
  const start = (await ball.boundingBox())?.x ?? 0;
  await sample(page, "Basic").getByRole("button", { name: "Move" }).click();
  await expect.poll(async () => (await ball.boundingBox())?.x).toBeGreaterThan(start + 100);

  const guests = sample(page, "Come and go together").getByRole("listitem");
  await expect(guests).toHaveCount(3);
  await page.getByRole("button", { name: "Add three" }).click();
  await expect(guests).toHaveCount(6);
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(guests).toHaveCount(0);

  const letters = sample(page, "Change places").locator("#letters");
  await expect(letters).toHaveText("ABGIN");
  await page.getByRole("button", { name: "Mix" }).click();
  await expect(letters).toHaveText("BINGA");
});

test("a countdown never counts to a day that has passed", async ({ page }) => {
  await page.clock.install({ time: new Date("2029-05-01T12:00:00Z") });
  await open(page, "countdown");
  await expect(sample(page, "Basic").locator('[data-unit="days"] .countdown-text')).toHaveText(
    /^32[34]/,
  );
});
