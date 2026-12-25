---
id: "installation"
route: "/docs/installation/"
title: "Installation"
description: "Choose an Abgin package and set up styles, behaviors, themes, and Glass."
kind: "guide"
category: "Getting started"
order: 0
sourcePath: "docs/INSTALLATION.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
---
# Installing and using Abgin

Install the standalone distribution with `npm install @abgin/abgin` or
[choose individual packages](#choose-a-package) for a bundled application. To build the source for development,
follow the [repository setup](../README.md#setup).

## Start a new app

The fastest way to begin is a starter. Run this with Node.js 22.12 or later and npm:

```sh
npm create @abgin@latest my-app
cd my-app
npm install
npm run dev
```

The command asks which starter you want: a phone app (Fern), a dashboard, or a landing page. Then it asks for the look:
Standard, Glass, Neumorphism, Clay, Jelly, or Skeuo. Each app is a complete Vite project that works in light and dark, and
on a phone. Add `-- --color "oklch(62% 0.21 255)"` to start with
your own brand color. The [@abgin/create guide](../packages/create/README.md) lists every option and what each file
of a new app holds.

## Quick Start

To add Abgin to a page by hand instead, start here. This example installs the exact `@abgin/css` version pinned in its manifest from npm. It requires Node.js
24.15 or later and npm. Create a directory outside an Abgin checkout and save the complete
[package.json](../examples/documentation/quick-start/package.json),
[index.html](../examples/documentation/quick-start/index.html), and [style.css](../examples/documentation/quick-start/style.css)
there. The manifest also pins Vite for the local server and build.

Place the files in this arrangement.

```text
my-abgin-app/
  index.html
  package.json
  style.css
```

From `my-abgin-app`, run these commands.

```sh
npm install
npm run dev
```

Open `http://127.0.0.1:4314/`. Select **Open the draft** to navigate to the release notes on the same page.
The link uses `btn btn-primary`, `style.css` imports `@abgin/css/standard.css`, and the page sets
`data-style="standard"`. It also works with JavaScript disabled. Run `npm run build` to generate deployable
HTML and CSS in `dist/`. Keep the generated `package-lock.json` to repeat the install with `npm ci`.

For a first enhanced example, add [enhanced.html](../examples/documentation/quick-start/enhanced.html) and
[enhanced.js](../examples/documentation/quick-start/enhanced.js) beside `index.html`. Install `@abgin/ui` at
the same version as `@abgin/css` in `package.json`. For `0.5.1`, run the following from the same directory.

```sh
npm install --save-exact @abgin/ui@0.5.1
npm run dev
```

Open `http://127.0.0.1:4314/enhanced.html`. Tab to **Summary** and press Right Arrow to select **Details**.
The page mounts just the Tabs behavior. npm installs the Core dependency required by `@abgin/ui`. The minimal
build command builds `index.html`. Include `enhanced.html` as a Vite build input if you want to deploy the
enhanced page as well.

If the example looks unstyled, use the Vite server URL so it can resolve the package stylesheet.

## Choose a package

| You have | Install | Use |
|---|---|---|
| Nothing yet | Nothing: run `npm create @abgin@latest` | A new Vite app from a starter ([above](#start-a-new-app)) |
| A page without a build step (HTML, Blade, Django) | `@abgin/abgin` | `dist/css/standard.css`, and `dist/abgin.js` for behaviors |
| A bundler (Vite, webpack, Rollup) | `@abgin/css`, with `@abgin/ui` for behaviors | Bundled or selective CSS and behavior modules by name |
| Tailwind CSS 4 | `@abgin/tailwind` (and `@abgin/ui` for behaviors) | `@plugin "@abgin/tailwind";` |
| Glass beyond CSS | `@abgin/glass` | The loader, lazily (below) |
| Accessible SVG icons | `@abgin/icons` | [Icon rendering and set adapters](../packages/icons/README.md) |

The runtime modules use ESM and provide TypeScript declarations. Importing a runtime module in Node.js leaves the DOM
untouched. Initialize behaviors in the browser. Supported Node.js versions can also load the Tailwind plugin through `require()`.

## 1. CSS

### Public npm and CDN distribution

Install `@abgin/css` for a bundled application. Add `@abgin/ui` for behaviors. Install `@abgin/core` as a
direct dependency if your application imports its configuration or lifecycle functions. Use the same version
for all Abgin packages in your application.

```sh
npm install @abgin/css
```

```html
<!-- Without a build step: -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@abgin/abgin@0.5.1/dist/css/standard.css">
```

```js
import "@abgin/css/standard.css";
```

### Standalone for plain HTML

Install `@abgin/abgin` and copy its entire `node_modules/@abgin/abgin/dist/` directory to `abgin/` beside your
HTML. If you built from source, copy `packages/abgin/dist/`. Use `./abgin/css/standard.css` in a stylesheet link.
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

Add `@abgin/css/components/code.css`, `@abgin/css/components/kbd.css`, `@abgin/css/prose.css`, or
`@abgin/css/type.css` ([text classes](TYPE.md)) when you use
those styles. The matching standalone imports are `@abgin/abgin/components/code.css`, `@abgin/abgin/components/kbd.css`,
`@abgin/abgin/prose.css`, and `@abgin/abgin/type.css`. For copied files, load `css/components/code.css`,
`css/components/kbd.css`, `css/prose.css`, or `css/type.css` from the distribution. Code and Kbd are selectable
components. [Prose](PROSE.md) and the text classes are always explicit imports.

### Keep light-dark() in the build

Abgin's colors use `light-dark()`. Vite's default build target, and Lightning CSS with older browsers as its
targets, rewrite it into helper variables that are set only where the CSS they saw sets `color-scheme`. Modes that
`data-theme` sets in Abgin's stylesheets keep working. A theme put on the page while it runs (`applyTheme()`, the
theme builder) sets the helper variables itself. A `color-scheme` from an inline style or a script of your own does
not, and dark colors then come out light. Build for browsers that have `light-dark()`, as the starters do:

```js
// vite.config.js
import { defineConfig } from "vite";

export default defineConfig({
  build: { cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5", "ios17.5"] },
});
```

For [decorative scene backgrounds](BACKGROUND.md), add `@abgin/css/background.css` or `@abgin/abgin/background.css`.
With copied files, load `css/background.css` from the distribution. Background works without a script.

### Tailwind CSS 4

Install `@abgin/tailwind` alongside its `tailwindcss` peer. Use the plugin to supply Abgin styles on your Tailwind page.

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
- **Toasts:** `createToaster(scope)` from `@abgin/ui/toast`, or `await app.toaster()` with the `@abgin/abgin` module.
- **Clipboard:** Import `mountClipboard` from `@abgin/ui/clipboard` and mount it on your document or shadow root.
  See the [Clipboard usage](../packages/ui/README.md#clipboard) for secure-context requirements and lifecycle.

## 4. Theme, direction, design

Set theme, direction, and design independently on the root element or a subtree.

```html
<html data-theme="auto" dir="rtl" data-style="standard">
<section data-theme="dark">…</section>
```

Two dials work the same way. `data-shape` (`square`, `soft`, `regular`, `round`) makes every corner sharper or
rounder, and `data-density` (`compact`, `regular`, `roomy`) makes controls and gaps smaller or larger:

```html
<html data-style="glass" data-shape="round" data-density="compact">
```

Switch light and dark with `data-theme` (or `configure`, or the light and dark switch), not with an inline
`color-scheme`: Abgin's modes set more than the color scheme, and a build that lowers `light-dark()` only follows
the modes its stylesheets set ([above](#keep-light-dark-in-the-build)).

`configure({ theme, direction, style, shape, density })` from `@abgin/core/config` writes them. See
[Design languages](DESIGN_LANGUAGES.md) for what each language and dial does. `auto` follows the system color scheme.
Pass `{ root: preview }` as the second argument to configure one preview. Pass `null` for a dimension to remove its
local attribute and inherit from an ancestor. Use `resolve(preview)` from the same module to inspect the effective
configuration, including whether the user's preferences reduce motion or transparency.
To use your brand colors, make a theme with the [theme builder or `@abgin/css/theme`](THEMES.md): it works out the
text colors, the dark version, and the glass floors, and checks the contrast. Put `dir="auto"` or
`<bdi>` on user-provided mixed-direction text. See the [theme and direction contract](spec/DESIGN_TOKENS.md) and
[component configuration](spec/COMPONENT_STANDARD.md).

## 5. Glass

For Glass, keep the markup and add `data-style="glass"`. With the standalone bundle, use `abgin.css`, or load
`glass.css` after `standard.css`. From npm, Glass is a style of `@abgin/styles`: import `@abgin/styles/glass.css`
after `@abgin/css/standard.css`. With Tailwind, add `languages: glass` to the plugin's options. The other styles,
Neumorphism, Clay, Jelly and Skeuo, load the same way ([styles](STYLES.md)). CSS Glass works without JavaScript. To opt in to the GPU renderer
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
| Dark mode shows light colors, or Neumorphism glows, after a build | Build with a `cssTarget` that keeps `light-dark()` ([how](#keep-light-dark-in-the-build)), and switch modes with `data-theme`, not an inline `color-scheme`. |
| Dynamic classes are missing | Include complete component names in `selectCss`, or enumerate the Tailwind classes with `@source inline()`. |
| The browser cannot load a lazy module | Serve the copied standalone `dist/` directory with the `chunks/` directory beside `abgin.js` and a JavaScript MIME type. |

## Quick Start with the private candidate

The development candidate used private package archives. Select the development candidate in the
documentation version menu to see its original installation steps.
