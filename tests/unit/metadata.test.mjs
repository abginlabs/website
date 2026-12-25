import { expect, test, vi } from "vitest";
import registry from "../../content-snapshot/registry.json";
import {
  getApiReference,
  getComponentReference,
  readPublicSignature,
} from "../../scripts/reference-metadata.mjs";
import {
  validateGuideClasses,
  verifyReferenceMetadata,
} from "../../scripts/metadata-validation.mjs";

test("component details retain bundled status, behavior and real surface limitations", () => {
  expect(getComponentReference("code")).toMatchObject({
    bundled: false,
    classes: expect.arrayContaining(["code-block", "code-inline"]),
    stylesheets: {
      standard: "@abgin/css/components/code.css",
      styles: expect.arrayContaining([
        { label: "Clay", entryPoint: "@abgin/styles/clay/code.css" },
      ]),
    },
  });
  expect(getComponentReference("checkbox").surfaces).toContainEqual({
    selector: ".checkbox",
    role: "control",
    layer: false,
  });
  expect(getComponentReference("tabs")).toMatchObject({
    bundled: true,
    javascript: "required",
    behaviorModule: "@abgin/ui/tabs",
    surfaces: [
      { selector: ".tabs-list", role: "bar" },
      { selector: ".tabs-indicator", role: "control" },
    ],
  });
  expect(() => getComponentReference("clipboard")).toThrow("No packed Abgin component");
});

test("guides must cover the installed component inventory and its optional association", () => {
  const guide = registry.documents.find(({ id }) => id === "code");
  expect(guide).toMatchObject({ componentId: "code", optional: true });
  const missing = { ...registry, documents: registry.documents.filter(({ id }) => id !== "code") };
  expect(() => verifyReferenceMetadata(missing)).toThrow("cover each packed component once");
  const wrongTier = {
    ...registry,
    documents: registry.documents.map((entry) =>
      entry.id === "code" ? { ...entry, optional: false } : entry,
    ),
  };
  expect(() => verifyReferenceMetadata(wrongTier)).toThrow("optional status differs");
});

test("authored Classes tables catch unshipped and omitted classes without scanning code fences", () => {
  const markdown =
    '# Sample\n\n## Classes\n\n| Class | Meaning |\n|---|---|\n| `sample`, `sample-sm` | `aria-hidden` |\n\n## Preview\n\n```html\n<p class="not-shipped">Example</p>\n```\n';
  expect(validateGuideClasses(markdown, "sample", ["sample", "sample-sm"])).toEqual([
    "sample",
    "sample-sm",
  ]);
  expect(() => validateGuideClasses(markdown, "sample", ["sample"])).toThrow(
    "absent from the candidate",
  );
  // One too few is told, and the release still reaches the site.
  const told = vi.spyOn(console, "warn").mockImplementation(() => {});
  validateGuideClasses(markdown, "sample", ["sample", "sample-sm", "sample-xl"]);
  expect(told).toHaveBeenCalledWith(expect.stringContaining("omits shipped classes: sample-xl"));
  told.mockRestore();
});

test("API references use exact installed declarations and public events", () => {
  expect(getApiReference().events).toEqual(["abgin:select"]);
  expect(readPublicSignature("@abgin/core", "./config", "configure")).toEqual({
    symbol: "configure",
    entryPoint: "@abgin/core/config",
    declaration:
      "export declare function configure(options: ConfigureOptions, target?: ConfigureTarget): void;",
  });
  expect(() => readPublicSignature("@abgin/core", "./config", "useOpticalGlass")).toThrow(
    "The pinned API does not list",
  );
});
