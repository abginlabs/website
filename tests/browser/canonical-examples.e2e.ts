import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const framework = JSON.parse(
  readFileSync(new URL("../../framework.lock.json", import.meta.url), "utf8"),
) as { documentationSourceObjects: Record<string, unknown> };
const live = Object.hasOwn(
  framework.documentationSourceObjects,
  "examples/documentation/examples.json",
);

test.describe("canonical examples with an active documentation pin", () => {
  test.skip(
    !live,
    "This checkout has the earlier documentation pin without the example inventory.",
  );

  test("compact previews fit the complete specimen on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    const cases = [{ guide: "alert", document: "feedback", neighbor: "#progress" }];
    for (const { guide, document, neighbor } of cases) {
      await page.goto(`/docs/components/${guide}/`);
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
  });

  test("native pagination navigates within its preview and follows the parent appearance", async ({
    page,
  }) => {
    await page.goto("/docs/components/pagination/");
    const example = page.locator("#example-navigation-pagination");
    await example.scrollIntoViewIfNeeded();
    const frame = example.frameLocator("iframe[data-canonical-preview]");
    await expect(frame.locator("html")).toHaveAttribute("data-style", "standard");
    await frame.getByRole("link", { name: "Next", exact: true }).click();
    await expect(frame.getByRole("link", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(frame.locator("html")).toHaveAttribute("data-style", "standard");
    await expect(page).toHaveURL(/\/docs\/components\/pagination\//);
  });
});
