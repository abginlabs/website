import { expect, test } from "@playwright/test";

test(
  "the glass is tested on this device, one kind after the other",
  { tag: "@page" },
  async ({ page }) => {
    await page.goto("/docs/benchmarks/?renderer=software", { waitUntil: "networkidle" });
    const row = (name: string) =>
      page
        .locator("[data-test] .docs-bars > div")
        .filter({ has: page.getByText(name, { exact: true }) })
        .locator(".docs-bar-value");
    await expect(row("Lite")).toHaveText("–");
    await page.getByRole("button", { name: "Test this device" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Testing" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Test again" })).toBeEnabled({ timeout: 25_000 });
    await expect(row("Lite")).toHaveText(/^\d+ frames a second$/);
    // A machine without any way to draw the bent glass says so.
    for (const name of ["Balanced", "Ultra"])
      await expect(row(name)).toHaveText(/^\d+ frames a second$|^Not on this device$/);
    // The still photo is back.
    await expect(page.locator("docs-stage[data-photo] img.docs-photo")).toBeVisible();
  },
);

test(
  "a style of one's own shows on the page about it, whatever style is chosen",
  { tag: "@page" },
  async ({ page }) => {
    await page.goto("/docs/styling/write-a-style/");
    const card = page.locator('docs-stage [data-style="comic"]');
    const shadow = () => card.evaluate((element) => getComputedStyle(element).boxShadow);
    expect(await shadow()).toContain("6px 6px 0px 0px");
    await page.evaluate(() => window.abginDocs.choose({ style: "clay" }));
    await expect(page.locator("docs-stage").last()).toHaveAttribute("data-style", "clay");
    expect(await shadow()).toContain("6px 6px 0px 0px");
  },
);

test(
  "assistants get the documentation as plain text",
  { tag: "@page" },
  async ({ page, request }) => {
    await page.goto("/docs/use-with-ai/");
    for (const name of ["Open llms-full.txt", "Open llms.txt"]) {
      const href = await page.getByRole("link", { name }).getAttribute("href");
      const answer = await request.get(href ?? "");
      expect(answer.ok()).toBe(true);
      expect(await answer.text()).toContain("# Abgin");
    }
  },
);
