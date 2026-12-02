---
id: "installation"
route: "/docs/installation/"
title: "Installation"
description: "Choose an Abgin package and set up styles, behaviors, themes, and Glass."
kind: "guide"
category: "Getting started"
order: 0
sourcePath: "docs/INSTALLATION.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
---
# Installing and using Abgin

Abgin `0.1.0` is a private development candidate. Use the reviewed tarballs to try it in an application.
The public npm and CDN instructions below apply after publication. To build the source for development, follow
the [repository setup](../README.md#setup).

## Quick Start with the private candidate

This example uses Node.js 24.15 or later, npm, and Vite. Create a directory outside an Abgin checkout. Save the
complete [package.json](../examples/documentation/quick-start/package.json),
[index.html](../examples/documentation/quick-start/index.html), and [style.css](../examples/documentation/quick-start/style.css)
there. Obtain `abgin-css-0.1.0.tgz` from the reviewed candidate and compare its digest with the `package-hashes.json`
supplied with the [candidate handoff](website-handoff/package-candidates.md).

Place the files in this arrangement. npm resolves the `file:` dependency from `package.json`.

```text
my-abgin-app/
  index.html
  package.json
  style.css
  package-candidates/
    abgin-css-0.1.0.tgz
```

From `my-abgin-app`, run these commands.

```sh
npm install
npm run dev
```

Open `http://127.0.0.1:4314/`. Select **Open the draft** to navigate to the release notes on the same page.
The link uses `btn btn-primary`, `style.css` imports `@abgin/css/standard.css`, and the page sets
`data-appearance="standard"`. It also works with JavaScript disabled. Run `npm run build` to generate deployable
HTML and CSS in `dist/`. Keep `package-lock.json` and the relative tarball path together if you repeat the install
with `npm ci`.

For a first enhanced example, add [enhanced.html](../examples/documentation/quick-start/enhanced.html) and
[enhanced.js](../examples/documentation/quick-start/enhanced.js) beside `index.html`. Put the reviewed
`abgin-ui-0.1.0.tgz` and `abgin-core-0.1.0.tgz` in `package-candidates/`. Run the following from the same directory.

```sh
npm pkg set 'dependencies.@abgin/core=file:./package-candidates/abgin-core-0.1.0.tgz' 'dependencies.@abgin/ui=file:./package-candidates/abgin-ui-0.1.0.tgz' 'overrides.@abgin/core=$@abgin/core'
npm install
npm run dev
```

Open `http://127.0.0.1:4314/enhanced.html`. Tab to **Summary** and press Right Arrow to select **Details**.
The page mounts just the Tabs behavior. The override resolves the UI package's Core dependency to the same
local tarball. The minimal build command still builds `index.html`. Include `enhanced.html` as a Vite build input
if you want to deploy the enhanced page as well.

If npm reports a missing tarball, check the `package-candidates/` location and filename. If npm tries to fetch
an Abgin package from the registry, check the local dependencies and the Core override. If the example looks
unstyled, use the Vite server URL so it can resolve the package stylesheet.

## Choose a package

| You have | Install | Use |
|---|---|---|
| A page without a build step (HTML, Blade, Django) | `abgin` | `dist/css/standard.css`, and `dist/abgin.js` for behaviors |
| A bundler (Vite, webpack, Rollup) | `@abgin/css`, with `@abgin/ui` for behaviors | Bundled or selective CSS and behavior modules by name |
| Tailwind CSS 4 | `@abgin/tailwind` (and `@abgin/ui` for behaviors) | `@plugin "@abgin/tailwind";` |
| Glass beyond CSS | `@abgin/glass` | The loader, lazily (below) |

The runtime modules use ESM and provide TypeScript declarations. Importing a runtime module in Node.js leaves the DOM
untouched. Initialize behaviors in the browser. Supported Node.js versions can also load the Tailwind plugin through `require()`.

## 1. CSS

### Public npm and CDN distribution

After publication, install `@abgin/css@0.1.0` for a bundled application. Add `@abgin/ui@0.1.0` for behaviors.
Install `@abgin/core@0.1.0` as a direct dependency if your application imports its configuration or lifecycle functions.

```sh
npm install @abgin/css@0.1.0
```

```html
<!-- Without a build step: -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/abgin@0.1.0/dist/css/standard.css">
```

```js
import "@abgin/css/standard.css";
```

### Standalone for plain HTML

Extract the reviewed `abgin-0.1.0.tgz` and copy its entire `package/dist/` directory to `abgin/` beside your HTML.
If you built from source, copy `packages/abgin/dist/` instead. Use `./abgin/css/standard.css` in a stylesheet link.
Serve the page over HTTP to use `./abgin/abgin.js` and keep its `chunks/` directory beside the module.

### Selective CSS with a bundler

For a smaller import set, load the layer order, tokens, base, and the components you need.

```js
import "@abgin/css/layers.css";
import "@abgin/css/tokens.css";
import "@abgin/css/base.css";
import "@abgin/css/components/button.css";
import "@abgin/css/components/modal.css";
```

`@abgin/css/select` finds the components that templates use. See the [selective CSS guide](spec/BUILD_AND_DISTRIBUTION.md#42-without-tailwind-standalone-css)
and the [Tailwind setup and compatibility policy](../packages/tailwind/README.md).

Add `@abgin/css/components/code.css`, `@abgin/css/components/kbd.css`, or `@abgin/css/prose.css` when you use
those styles. The matching standalone imports are `abgin/components/code.css`, `abgin/components/kbd.css`, and
`abgin/prose.css`. For copied files, load `css/components/code.css`, `css/components/kbd.css`, or `css/prose.css`
from the distribution. Code and Kbd are selectable components. [Prose](PROSE.md) is always an explicit import.

For [decorative scene backgrounds](BACKGROUND.md), add `@abgin/css/background.css` or `abgin/background.css`.
With copied files, load `css/background.css` from the distribution. Background works without a script.

### Tailwind CSS 4

Install `@abgin/tailwind` alongside Tailwind CSS 4. For the private candidate, use `abgin-tailwind-0.1.0.tgz`
as a local dependency and install the public `tailwindcss` peer. Use the plugin instead of importing the standalone
Abgin CSS bundle on the same page.

```css
@import "tailwindcss";
@plugin "@abgin/tailwind";
```

See the [Tailwind example](../examples/tailwind/) and the [plugin guide](../packages/tailwind/README.md) for
build setup, source detection, and CSS Glass.

## 2. Components

```html
<button type="button" class="btn btn-primary btn-lg">Save changes</button>
<dialog class="modal" id="confirm" aria-labelledby="confirm-title">
  <form class="modal-box" method="dialog">
    <h2 id="confirm-title">Delete this item?</h2>
    <button type="submit" class="btn" autofocus>Cancel</button>
  </form>
</dialog>
<button type="button" class="btn" command="show-modal" commandfor="confirm">Delete</button>
```

Keep the same classes in Standard and Glass. The [component reference](components/README.md) documents the markup,
modifiers, keyboard behavior, and native fallbacks.

## 3. Behaviors

Most components work with CSS or native HTML. Mount the optional behaviors for command menus, tabs, enhanced
tooltips, and dialog focus return. With a copied distribution, serve the page over HTTP and import the module.

```js
import { start } from "./abgin/abgin.js";

const app = start();
await app.ready;
```

```js
// With a bundler: mount behaviors by name.
import { tabs } from "@abgin/ui/tabs";
import { modal } from "@abgin/ui/modal";

export function mountView(tabSet) {
  modal.mount(document);
  tabs.mount(tabSet);
  return () => {
    tabs.unmount(tabSet);
    modal.unmount(document);
  };
}
```

Call `mountView()` with the rendered Tabs root. This page owns the document-level Modal behavior, so its cleanup
can unmount both behaviors. In an application with multiple views, let the application shell own document-level behaviors.

For automatic mounting, keep the scope alive until the application tears down.

```js
import { createScope } from "@abgin/core/lifecycle";
import { autoInit } from "@abgin/ui/auto";

const scope = createScope();
const app = autoInit(scope);
await app.ready;
// Call scope.dispose() during application teardown.
```

- **Pages that change:** automatic mounting follows inserted and removed content and class changes, so Livewire morphs,
  `wire:navigate`, Turbo, htmx, and framework re-renders need no call. Call `refresh(node)` for a shadow root, or after replacing
  the inner parts of a mounted component.
- **React:** one effect at the root: create a scope, `autoInit(scope)`, dispose the scope in the cleanup (`examples/react`). Strict
  Mode runs it twice; components are mounted once. **Vue:** the same in `onMounted` and `onBeforeUnmount` (`examples/vue`).
- **Server rendering:** render the markup on the server; start behaviors in the browser after hydration.
- **Toasts:** `createToaster(scope)` from `@abgin/ui/toast`, or `await app.toaster()` with the `abgin` module.
- **Clipboard:** Import `mountClipboard` from `@abgin/ui/clipboard` and mount it on your document or shadow root.
  See the [Clipboard usage](../packages/ui/README.md#clipboard) for secure-context requirements and lifecycle.

## 4. Theme, direction, appearance

Set theme, direction, and appearance independently on the root element or a subtree.

```html
<html data-theme="auto" dir="rtl" data-appearance="standard">
<section data-theme="dark">…</section>
```

`configure({ theme, direction, appearance })` from `@abgin/core/config` writes them. `auto` follows the system color scheme.
Pass `{ root: preview }` as the second argument to configure one preview. Pass `null` for a dimension to remove its
local attribute and inherit from an ancestor. Use `resolve(preview)` from the same module to inspect the effective
configuration, including whether the user's preferences reduce motion or transparency.
Define custom theme tokens under `[data-theme="<name>"]` and set `color-scheme` for native controls. Put `dir="auto"` or
`<bdi>` on user-provided mixed-direction text. See the [theme and direction contract](spec/DESIGN_TOKENS.md) and
[component configuration](spec/COMPONENT_STANDARD.md).

## 5. Glass

For Glass, keep the markup and add `data-appearance="glass"`. Use `abgin.css`, load `glass.css` after `standard.css`,
or enable the Tailwind plugin's `glass: true` option. CSS Glass works without JavaScript. To opt in to the GPU renderer
with the standalone bundle, call `start()` with the Glass option.

```js
start({ glass: true }); // the abgin module
```

```js
// In a bundled application with @abgin/glass installed, load the renderer on demand.
const [{ createGlassLoader }, { createWebGLDescriptor }, surfaces] = await Promise.all([
  import("@abgin/glass/loader"),
  import("@abgin/glass/webgl"),
  import("@abgin/css/surfaces.json", { with: { type: "json" } }),
]);
const loader = createGlassLoader({ surfaces: surfaces.default.surfaces, backends: [createWebGLDescriptor()] });
// Call loader.close() during application teardown.
```

Loading CSS Glass alone adds no renderer. The loader starts the engine when eligible sources and surfaces are present and
browser features and accessibility preferences permit it. Reduced transparency, increased contrast, and forced colors turn it off.
Use the [Background guide](BACKGROUND.md#using-the-image-with-optical-glass) and
[rendering strategy](spec/RENDERING_STRATEGY.md) to check why a surface falls back to CSS.

## 6. Prefix

With another library's classes on the page, a prefix isolates Abgin's: `.ab-btn`, `[data-ab-theme]`. It is a build-time option
(the plugin's `prefix: "ab-"`, or the prefix transform of `@abgin/css`, BUILD_AND_DISTRIBUTION.md section 5); behaviors read it
from the CSS. Ordinary words are class names (`table`, `link`, `join`, `select`); Tailwind's `table` utility sets `display: table`,
which a `<table>` has anyway.

## Browser support and accessibility

- The target follows the [browser support policy](spec/RENDERING_STRATEGY.md#12-browser-support-policy). See the
  [release-readiness summary](RELEASE_READINESS.md) for desktop automation results and the outstanding real-device checks.
- Use native labels, headings, links, buttons, and dialogs. Keep visible focus, describe validation errors, and check custom
  colors and glass backdrops for contrast. The [accessibility guide](spec/ACCESSIBILITY.md) documents the framework's behavior
  and the checks an application needs for its own content. WCAG 2.2 AA is the audit target.

## Performance

Approximate Brotli sizes for the pinned production builds. Use `pnpm run size` to check the exact values and budgets.

| What | Brotli |
|---|---:|
| `abgin.js` (behaviors and glass load later, each as needed) | 2.8 KB |
| `standard.css`, 31 required components | 14 KB |
| One component's CSS (increment) | 0.2 to 1.1 KB |
| Tailwind output for `btn btn-primary` (increment) | 0.9 KB |
| Glass engine with WebGL 2 and motion, only where used | 46 KB |

Use Standard CSS for pages that require no glass. For a small page, import the base, tokens, and only the component files
the page needs. Load behaviors or the optional renderer when requested. Use CSS Glass for arbitrary HTML or scrolling
surfaces and bound the number and size of declared image, video, and canvas sources. Verify engine performance on the
devices the application supports.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Components look unstyled | Load the complete CSS or include layers, tokens, and base with selected component CSS. Match the class and attribute prefix to the build. |
| A menu opens but arrow keys do nothing | Mount the dropdown behavior and use the command-menu markup in the component reference. Wait for `ready` when using automatic mounting. |
| A replaced component loses its keyboard behavior | Call `refresh(node)` when replacing the internal parts of a mounted component. Pass the shadow root explicitly when the component is inside one. |
| Glass is opaque or flat | Check the appearance, stylesheet, backdrop support and accessibility preferences. Inspect the quality and declared source eligibility before expecting optical rendering. |
| Dynamic classes are missing | Include complete component names in `selectCss`, or enumerate the Tailwind classes with `@source inline()`. |
| The browser cannot load a lazy module | Serve the copied standalone `dist/` directory with the `chunks/` directory beside `abgin.js` and a JavaScript MIME type. |
