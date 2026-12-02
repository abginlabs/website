import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const framework = JSON.parse(
  readFileSync(new URL("../../framework.lock.json", import.meta.url), "utf8"),
) as { documentationSourceObjects: Record<string, unknown> };
const live = Object.hasOwn(
  framework.documentationSourceObjects,
  "examples/documentation/examples.json",
);

test("the Button guide preserves its Website example and only renders pinned canonical examples", async ({
  page,
}) => {
  await page.goto("/docs/components/button/?appearance=standard");
  await expect(page.getByRole("heading", { name: "Try Button" })).toBeVisible();
  const section = page.locator("#example-reading-button");
  if (!live) {
    await expect(section).toHaveCount(0);
    return;
  }
  await section.scrollIntoViewIfNeeded();
  await expect(
    section.frameLocator("iframe[data-canonical-preview]").locator("[data-example-focus=button]"),
  ).toBeVisible();
  await expect(section.getByRole("tab", { name: "Preview" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test.describe("canonical examples with an active documentation pin", () => {
  test.skip(
    !live,
    "This checkout has the earlier documentation pin without the example inventory.",
  );

  test("compact previews fit the complete specimen on mobile and retain native fragment links", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    const cases = [
      { guide: "alert", document: "feedback", neighbor: "#progress" },
      { guide: "badge", document: "reading", neighbor: "#accordion" },
      { guide: "button", document: "reading", neighbor: "#release-card-title" },
      { guide: "divider", document: "reading", neighbor: "#release-card" },
      { guide: "kbd", document: "code", neighbor: "#code" },
      { guide: "link", document: "reading", neighbor: "#release-card" },
    ];
    for (const { guide, document, neighbor } of cases) {
      await page.goto(`/docs/components/${guide}/?appearance=standard`);
      const example = page.locator(`#example-${document}-${guide}`);
      const iframe = example.locator("iframe[data-canonical-preview]");
      await iframe.scrollIntoViewIfNeeded();
      const frame = iframe.contentFrame();
      await expect(frame.locator("html")).toHaveAttribute("data-example-compact", "");
      const specimen = frame.locator(`[data-example-focus=${guide}]`);
      await expect(specimen).toBeInViewport({ ratio: 0.95 });
      await expect(frame.locator(neighbor)).toBeHidden();
      await expect(example.getByRole("link", { name: "Open full example" })).toHaveAttribute(
        "href",
        `/examples/${document}.html#${guide}`,
      );
    }

    const linkPreview = page.locator("#example-reading-link iframe[data-canonical-preview]");
    const frame = linkPreview.contentFrame();
    await frame.getByRole("link", { name: "release summary", exact: true }).press("Enter");
    await expect(frame.locator("#release-card:target")).toBeInViewport();
    await expect(page).toHaveURL(/\/docs\/components\/link\//);
  });

  test("chooses a source file by keyboard, copies its exact text, and keeps denied feedback accessible", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text: string) => {
            const readback = document.documentElement;
            if (readback.dataset["rejectClipboard"]) throw new Error("Clipboard denied");
            readback.dataset["lastCopy"] = text;
          },
        },
      });
    });
    await page.goto("/docs/components/table/?appearance=standard");
    const example = page.locator("#example-data-entry-table");
    const preview = example.getByRole("tab", { name: "Preview" });
    await preview.press("ArrowRight");
    const html = example.getByRole("tab", { name: "data-entry.html" });
    await expect(html).toBeFocused();
    await expect(html).toHaveAttribute("aria-selected", "true");
    const file = example.getByRole("tab", { name: "src/catalog/data-entry.ts" });
    await file.click();
    const panel = example.getByRole("tabpanel");
    const copy = panel.getByRole("button", { name: "Copy code from src/catalog/data-entry.ts" });
    await copy.press("Enter");
    const expected = readFileSync(
      new URL("../../content-snapshot/examples/src/catalog/data-entry.ts", import.meta.url),
      "utf8",
    );
    expect(await page.locator("html").getAttribute("data-last-copy")).toBe(expected);
    await expect(panel.getByRole("status")).toHaveText("Copied.");
    await page.evaluate(() => {
      document.documentElement.dataset["rejectClipboard"] = "true";
    });
    await copy.press("Enter");
    await expect(copy).toBeFocused();
    await expect(panel.getByRole("status")).toContainText("Couldn't copy.");
  });

  test("form validation and selection work inside the focused frame without navigating the article", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 840 });
    await page.goto("/docs/components/field/?appearance=standard");
    const example = page.locator("#example-data-entry-field");
    await example.scrollIntoViewIfNeeded();
    const frame = example.frameLocator("iframe[data-canonical-preview]");
    await expect(frame.locator("[data-example-focus=field]")).toBeVisible();
    const input = frame.getByRole("textbox", { name: "Work email" });
    await input.fill("invalid");
    await frame.getByRole("button", { name: "Request review" }).click();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(/sample address.*complete email/);
    await input.fill("lee@example.com");
    await expect(input).not.toHaveAttribute("aria-invalid", "true");
    await frame.getByRole("button", { name: "Request review" }).click();
    await expect(frame.locator("#form-status")).toContainText("recorded");
    const row = frame.getByRole("row").filter({ hasText: "Release summary" });
    await row.getByRole("checkbox").press("Space");
    await expect(row).toHaveAttribute("aria-selected", "true");
    await expect(page).toHaveURL(/\/docs\/components\/field\//);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test("native pagination navigates within its preview and follows the parent appearance", async ({
    page,
  }) => {
    await page.goto("/docs/components/pagination/?appearance=standard");
    const example = page.locator("#example-navigation-pagination");
    await example.scrollIntoViewIfNeeded();
    const frame = example.frameLocator("iframe[data-canonical-preview]");
    await expect(frame.locator("html")).toHaveAttribute("data-appearance", "standard");
    await frame.getByRole("link", { name: "Next", exact: true }).click();
    await expect(frame.getByRole("link", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(frame.locator("html")).toHaveAttribute("data-appearance", "standard");
    await expect(page).toHaveURL(/\/docs\/components\/pagination\//);
  });
});
