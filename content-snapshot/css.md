---
id: "css"
route: "/docs/styling/css/"
title: "Stylesheets and tokens"
description: "Design tokens, themes, base styles, component CSS in the Standard style, and build-time manifests. The styles apply without JavaScript in static HTML and server-rendered templates."
kind: "guide"
category: "Styling and customization"
order: 8
sourcePath: "packages/css/README.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
---
# @abgin/css

Design tokens, themes, base styles, component CSS in the Standard style, and build-time manifests. The styles apply
without JavaScript in static HTML and server-rendered templates.

See the [component reference](../../docs/components/README.md) for bundled and selectable components.

## Entry points

| Import | Contents |
|---|---|
| `@abgin/css` (`standard.css`) | Tokens, themes, base, 31 required components, and utilities |
| `@abgin/css/layers.css` | The cascade-layer order statement only |
| `@abgin/css/tokens.css` | System tokens, light and dark themes, direction and motion tokens |
| `@abgin/css/themes/light.css`, `themes/dark.css` | One built-in theme each |
| `@abgin/css/themes/<name>.css`, `@abgin/css/themes.json` | One [ready-made theme](../../docs/THEMES.md#ready-made-themes), light and dark: `clay`, `jelly`, `skeuo`; and the list of them |
| `@abgin/css/base.css` | Reset, typography defaults, focus indicator |
| `@abgin/css/prose.css` | Optional [scoped article typography](../../docs/PROSE.md) |
| `@abgin/css/type.css` | Optional [text classes](../../docs/TYPE.md) for the named text styles |
| `@abgin/css/background.css` | Optional [decorative scene backgrounds](../../docs/BACKGROUND.md) |
| `@abgin/css/utilities.css` | `visually-hidden`, `skip-link`, `mirror-rtl`, `responsive` (also part of `standard.css`) |
| `@abgin/css/components/<name>.css` | One component, including opt-in `code.css` and `kbd.css` |
| `@abgin/css/select`, `@abgin/css/classes.json` | Build-time component selection and its class manifest |
| `@abgin/css/theme` | [Makes a light and dark theme](../../docs/THEMES.md) from a few choices and checks its contrast |
| `@abgin/css/surfaces.json` | Surface manifest (component selectors and their surface roles) |
| `@abgin/css/components.json` | Component registry: classes, modifier families, elements, roles, files |
| `@abgin/css/tokens.json` | Resolved token values and legibility floors per theme |

Every stylesheet declares the same cascade order
(`abgin.reset, abgin.tokens, abgin.base, abgin.components, abgin.design, abgin.utilities`).
Unlayered application CSS takes precedence over Abgin's layered rules.

For a bundled application, import the stylesheet in the application entry point.

```js
import "@abgin/css/standard.css";
```

With a static page, serve the built styles from the [standalone distribution](../abgin/README.md).

```html
<button type="button" class="btn btn-primary">Save changes</button>
<button type="button" class="btn btn-soft btn-error btn-sm">Delete</button>
```

## Only what an application uses

Import by component (`tokens.css`, `base.css`, `components/<name>.css`, and for Glass `@abgin/styles/glass/base.css` and
`@abgin/styles/glass/<name>.css`), or let a build script find the components:

```js
import manifest from "@abgin/css/classes.json" with { type: "json" };
import { checkMarkup, importCss, selectCss } from "@abgin/css/select";

const selection = selectCss({ manifest, sources: [{ name: "page.blade.php", text }], include: ["card"] });
importCss(selection); // @import "@abgin/css/tokens.css"; ...
checkMarkup({ manifest, css, markup: [{ name: "/", text: html }] }); // classes a rendered page uses and `css` lacks
```

Any text works (HTML, Blade, Livewire, Django, JavaScript, TypeScript, JSX, TSX, Vue). A component is selected as a whole,
so its modifiers may be assembled at runtime (`btn-${color}`); whole names that are not in the scanned files (a database, a
CMS) must be named in `include`. `selection.unknown` lists tokens that look like a class and are none. `checkMarkup()` on
rendered pages is the check that nothing is missing. Contract and limits:
[BUILD_AND_DISTRIBUTION.md](../../docs/spec/BUILD_AND_DISTRIBUTION.md#42-without-tailwind-standalone-css).

Either `code-inline` or `code-block` selects Code. The default bundles omit Code, Kbd, Prose, and Background.
Import Prose and Background explicitly even when a build script selects component styles.

## Themes, appearance, and direction

- `data-theme="light" | "dark" | "auto"` on any element; `auto` follows `prefers-color-scheme` at any depth.
- With `@abgin/styles/glass.css` loaded, `data-style="glass"` switches a subtree to the CSS Glass material
  with a backdrop filter and translucent fill. The built-in themes calculate the fill's legibility floor
  against black and white backdrops. `data-style="standard"` restores Standard at any depth. Controls inside
  a glass bar share its backdrop.
- Reduced transparency, increased contrast, and forced colors replace glass with opaque material.
- `data-material="regular" | "clear" | "frosted"`, or any custom name defined in application CSS, selects a material
  preset at any depth; the standard appearance ignores it. `clear` applies a dimming layer
  (`brightness(1 - dim)` in the filter). Material tokens (`--ab-material-opacity`, `-blur`, `-saturation`,
  `-brightness`, `-dim`, `-edge-strength`, and the optical tokens) can also be set on a subtree or on the component
  itself. Surfaces redeclare the derived fill and filter (D-75).
- The button supports `btn-pill`, `btn-square`, and `btn-circle`. In the glass appearance,
  `data-glass-shape` (`auto`, `rect`, `capsule`, `circle`, `squircle`), `--ab-glass-radius`, and
  `--ab-glass-corner-smoothing` change the glass shape of the surfaces inside (inert in standard); the squircle uses
  `corner-shape` where supported. Geometry tokens of groups and morphs are registered but ignored by the CSS material.
- `data-glass-motion` presets and the registered `--ab-motion-*` tokens configure the glass engine's
  springs; the CSS material ignores them and keeps its own press response. Rules keyed to `data-abgin-motion` (set by the
  engine on surfaces it drives) turn the CSS press transform off there and set `touch-action` for draggable surfaces.
- The legibility floors and `--ab-material-min-contrast` are raise-only: the derived floors are also written as
  private copies, and every fill uses the higher value, so no preset or override can lower them.
- Glass CSS also registers the optical tokens (`--ab-optics-*`, generated from the `optics` group of
  `tokens/material.tokens.json`) and each glass button's design fill without the legibility floor
  (`--ab-private-glass-fill`). Only the GPU tiers of `@abgin/glass` read them; the `lite` tier ignores them (D-74).
- Layout uses logical properties only; `--ab-direction-sign` is `1` in LTR and `-1` in RTL for inline motion and glyphs. It
  follows `dir` by attribute and inheritance even when build tools lower `:dir()` to language selectors.
- Accessibility styles include a two-tone keyboard focus indicator, a ring for `aria-pressed`, and disabled states
  in forced colors. Interactive component styles target 24 px or 44 px with a coarse pointer. Reduced-motion
  styles avoid movement. Wrap a long label or a label with inline markup in a single element, for example
  `<button class="btn"><span>...</span></button>`. See the
  [accessibility guide](../../docs/spec/ACCESSIBILITY.md) for application checks.

## Customization

```css
/* A subtree or one component: */
.checkout { --ab-color-primary: oklch(55% 0.16 145); }
.btn.square { --ab-btn-radius: 0; }

```

For a theme of your own, use `@abgin/css/theme`, or the theme builder that runs it. It starts from the built-in
themes, works out what your colors need (their text colors, a dark version, the glass legibility floors, and the
share of the text color in colored text), and checks the contrast as the build checks the built-in themes:

```js
import { createTheme, themeCss } from "@abgin/css/theme";
import tokens from "@abgin/css/tokens.json" with { type: "json" };

const css = themeCss(createTheme({ primary: "oklch(62% 0.21 255)", grays: "warm" }, tokens));
```

Load the CSS after the Abgin stylesheets. A color token you set by hand keeps the floors of the color it replaces, so
check its contrast yourself. See [Make your own theme](../../docs/THEMES.md).

## Token workflow

Source tokens are DTCG 2025.10 JSON files in `tokens/` (`reference`, `system`, `material`, and `themes/*`: the
built-in `light` and `dark`, and one file for each light or dark half of a [ready-made theme](../../docs/THEMES.md#ready-made-themes)). The
build (`node scripts/build.ts`, run by `pnpm run build`) resolves aliases, validates types, checks that every
color is in the sRGB gamut and every content color reaches 4.5:1, computes the legibility floors, generates
`dist/`, and lowers the CSS with Lightning CSS for the support targets (`baseline widely available with
downstream`). A failed check fails the build. Edit the JSON sources, never `dist/`.

Class prefixing (`.btn` to `.ab-btn`, `data-theme` to `data-ab-theme`) is a build-time transform
(`scripts/prefix.ts`). For Tailwind builds, set the [plugin's `prefix` option](../tailwind/README.md#options).
