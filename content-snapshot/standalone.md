---
id: "standalone"
route: "/docs/integrations/standalone/"
title: "Standalone distribution"
description: "Use abgin to add styles and optional JavaScript behaviors to pages without a bundler. The distribution includes minified stylesheets, a browser-ready ES module, and the chunks it loads on demand."
kind: "guide"
category: "Integrations"
order: 39
sourcePath: "packages/abgin/README.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
---
# abgin

Use `abgin` to add styles and optional JavaScript behaviors to pages without a bundler. The distribution includes
minified stylesheets, a browser-ready ES module, and the chunks it loads on demand.

To use the `0.1.0` release candidate, build the workspace with `pnpm run build` and copy
`packages/abgin/dist/` to an `abgin/` directory beside your page. Serve both over HTTP.
Public npm and CDN distribution require [release approval](../../docs/RELEASE_READINESS.md).

## Stylesheets

The copied `css/` directory contains the minified stylesheets from `@abgin/css`.

| File | Contents | Brotli |
|---|---|---:|
| `css/standard.css` | Tokens, themes, base, 31 required components, utilities | about 14 KB |
| `css/abgin.css` | The same with the glass appearance (CSS only) | about 17 KB |
| `css/components/<name>.css`, `css/glass/<name>.css` | One component; `tokens.css` and `base.css` first | |
| `css/prose.css` | Optional scoped article typography | |
| `css/background.css` | Optional decorative scene backgrounds | |

```html
<link rel="stylesheet" href="./abgin/css/standard.css" />
```

The CSS styles native elements such as popovers and dialogs. Use the
[component examples](../../docs/components/README.md) for the markup and add the module for keyboard
behaviors, compatibility helpers, and toasts.

Add `css/components/code.css`, `css/components/kbd.css`, `css/prose.css`, or `css/background.css` to opt in to
those styles. The package exports the same files as `abgin/components/code.css`, `abgin/components/kbd.css`,
`abgin/prose.css`, and `abgin/background.css`.

## The module

`abgin.js` (about 7.5 KB minified and 2.8 KB Brotli) mounts behaviors for the components it finds. It loads
the code for each behavior from the neighboring `chunks/` directory when the page first needs it.

```html
<script type="module">
  import { start } from "./abgin/abgin.js";

  const app = start();
  const toaster = await app.toaster();
  toaster.show({ message: "Saved.", color: "success" });
</script>
```

- The module mounts behaviors on `start()`. Repeated calls for the same document reuse the active instance.
- Automatic mounting follows insertions, removals, and class changes, including those made by Livewire, htmx, and
  Turbo. Call `app.refresh(node)` for a shadow root or after replacing the internal parts of a mounted component.
- **`app.stop()`** releases every behavior, observer, toaster, and the glass engine.
- For CSS Glass, load `css/abgin.css` and set `data-appearance="glass"`. To opt in to optical rendering, use
  `start({ glass: true })`. The engine starts when a visible surface and the device meet its loading conditions.
  Tests can opt in to software rendering with `start({ glass: { allowSoftware: true } })`.
- A local [Background scene](../../docs/BACKGROUND.md#using-the-image-with-optical-glass) can use its visible image
  or picture as a backdrop source. Load `abgin/background.css` explicitly and put `data-backdrop-source` on the
  media. Unsupported compositions use CSS Glass.
- Keep `chunks/` beside `abgin.js` when copying or serving the distribution.

`manifest.json` records file sizes (minified, gzip, Brotli) and SHA-256 digests and lists the modules in each
chunk. The public entry point exposes `start`, `version`, and their types. The short bindings used by the chunks
are internal. `THIRD-PARTY-NOTICES.txt` covers the bundled Rolldown runtime helpers.
