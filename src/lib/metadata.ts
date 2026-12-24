import { getComponentReference, readThemeToken } from "../../scripts/reference-metadata.mjs";
import buttonMarkdown from "../../content-snapshot/button.md?raw";

export { getApiReference, getComponentReference } from "../../scripts/reference-metadata.mjs";

const button = getComponentReference("button");
const surface = button.surfaces.find(({ selector }) => selector === `.${button.baseClass}`);
if (!button.stylesheets.styles.length || !button.native || !surface) {
  throw new Error("The packed Button metadata is incomplete.");
}

export const buttonReference = {
  ...button,
  surfaceRole: surface.role,
  tokens: ["--ab-color-primary", "--ab-control-height-md", "--ab-radius-control"].map(
    readThemeToken,
  ),
};

const fence = /^```html\n([\s\S]*?)^```$/m.exec(buttonMarkdown)?.[1];
const snippet = fence && /^(<button type="button" class="([^"]+)">([^<]+)<\/button>)$/m.exec(fence);
const [, markup, className, text] = snippet || [];
if (
  !markup ||
  !className ||
  !text ||
  !className.split(" ").every((name) => button.classes.includes(name))
) {
  throw new Error("The pinned Button guide no longer contains a standalone Button example.");
}

export const buttonExample = { markup, className, text };
