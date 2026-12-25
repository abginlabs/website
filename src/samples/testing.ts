import type { ComponentGuide } from "../lib/docs/sample";

export const guide: ComponentGuide = {
  lead: "How to test a page that uses Abgin, and how Abgin tests itself.",
  settingsTitle: "What Abgin checks",
  samples: [
    {
      title: "Find things by what they are",
      note: "Every component has the role and the name that people hear. Tests can use them, and stay right when a class changes.",
      codeOnly: true,
      code: `import { expect, test } from "@playwright/test";

test("the order is saved", async ({ page }) => {
  await page.goto("/order");
  await page.[[getByRole("tab", { name: "Address" })]].click();
  await page.[[getByLabel("City")]].fill("Shiraz");
  await page.[[getByRole("button", { name: "Save" })]].click();
  await expect(page.[[getByRole("status")]]).toHaveText("Saved");
});`,
    },
    {
      title: "Hold still for a picture",
      note: "With less motion, everything is in its place at once.",
      codeOnly: true,
      code: `await page.emulateMedia({ [[reducedMotion: "reduce"]] });
await expect(page).toHaveScreenshot();`,
    },
    {
      title: "Glass without a graphics card",
      note: "Test machines often have none, and then the glass stays plain CSS. This lets the processor draw it.",
      codeOnly: true,
      code: `import { [[createWebGLDescriptor]] } from "@abgin/glass/webgl";

const backends = [createWebGLDescriptor({ [[allowSoftware: true]] })];`,
    },
    {
      title: "Check a whole page for everybody",
      codeOnly: true,
      code: `import AxeBuilder from "@axe-core/playwright";

const { violations } = await new [[AxeBuilder]]({ page }).analyze();
expect(violations).toEqual([]);`,
    },
  ],
  settings: [
    ["Browsers", "Chrome, Edge and Firefox for everything, WebKit for the parts where it differs."],
    ["Pictures", "How every component looks, light and dark, in both directions."],
    ["Keyboard", "Every key a component listens to, and where the focus goes."],
    ["Words", "Whether they can be read, on every surface, with every theme."],
    ["States", "On, chosen, wrong and busy show in at least two ways."],
    ["Fingers", "Whether there is room to press."],
    ["Cleaning up", "Whether anything stays behind after a thousand starts and ends."],
    ["Size", "Whether a file grew over its limit."],
  ],
  rows: [
    {
      title: "Not checked yet",
      points: [
        "Screen readers, by a person who uses one.",
        "Safari on a real iPhone and Mac. WebKit is close, but not the same.",
        "Slow phones, for the speed of the glass.",
      ],
    },
    {
      title: "Run them yourself",
      code: `git clone https://github.com/abginlabs/abgin.git
cd abgin
pnpm install --frozen-lockfile
pnpm run [[verify]]        # everything but the browsers
pnpm run [[test:browser]]  # the browsers, which takes a while`,
    },
  ],
};
