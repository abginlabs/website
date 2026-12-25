---
id: "tailwind"
route: "/docs/integrations/tailwind/"
title: "Tailwind CSS"
description: "Use Abgin tokens, themes, and component classes in Tailwind CSS 4. Tailwind scans your sources for component classes, including variants such as md:btn-lg."
kind: "guide"
category: "Integrations"
order: 105
sourcePath: "packages/tailwind/README.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
---
# @abgin/tailwind

Use Abgin tokens, themes, and component classes in Tailwind CSS 4. Tailwind scans your sources for component
classes, including variants such as `md:btn-lg`.

Try it with the [packed Tailwind example](../../examples/README.md). The verified Vite setup uses Tailwind CSS
and `@tailwindcss/vite` 4.3.5. The `tailwindcss` peer range is `^4.3.5`.

```sh
npm install -D --save-exact tailwindcss@4.3.5 @tailwindcss/vite@4.3.5 @abgin/tailwind
```

Register `tailwindcss()` from `@tailwindcss/vite` in the Vite configuration. Add the plugin to your CSS entry point.

```css
@import "tailwindcss";
@plugin "@abgin/tailwind";
```

```html
<button class="btn btn-primary md:btn-lg px-8">Save</button>
<p class="text-base-content/70 bg-base-200">Abgin's colors are Tailwind colors.</p>
```

## What it adds

- **Base styles:** tokens, the light, dark, and `auto` themes, Abgin's reset and base styles, in Tailwind's `base` layer.
- **Colors:** every color token as a Tailwind color: `bg-primary`, `text-primary-content`, `border-border`, `bg-base-100/80`.
- **Components:** the rules of every class your sources use, with variants: `md:btn-lg`, `hover:btn-outline`, `dark:btn-accent`.
- Component rules use a nested layer inside Tailwind's `utilities` layer. Tailwind utilities can override them,
  as in `btn px-8`. Browser parity tests compare computed styles with `@abgin/css`.

## Options

Tailwind emits Code and Kbd styles when it finds their classes. Include `code` and `kbd` in the
`components` option if you restrict the catalog. Import [Prose](../../docs/PROSE.md) and
[Background](../../docs/BACKGROUND.md) separately.

```css
@plugin "@abgin/tailwind" {
  components: button, modal, tabs; /* default: all; what a component requires is added (toast adds button) */
  languages: glass;                /* design packs to add, by name: glass; default: none */
  themes: nilufar;                   /* ready-made themes of @abgin/css to add, by name; default: none */
  prefix: "ab-";                   /* .ab-btn and [data-ab-theme]; default: none */
}
```

`languages` also takes the styles of [`@abgin/styles`](../../docs/STYLES.md), which the plugin carries:
`clay`, `jelly`, `neumorphism` and `skeuo`, alone or with Glass (`languages: glass, clay;`). A style comes with its
rules for the components your sources use, and draws as `@abgin/css` does with the style's file.

The `prefix` option uses Abgin's class and configuration attribute names, for the styles too. CSS-only markup can combine it with
Tailwind's `@import "tailwindcss" prefix(tw);` and use candidates such as `tw:ab-btn` and `tw:ab-btn-primary`.
Use Abgin's prefix alone when using Abgin behaviors or the optical engine. They discover components by their
Abgin class names and use the same names when adding elements and presentation state.

## Compatibility policy

Pin the Tailwind compiler and its integration package to the same verified version and keep the lockfile. A peer
range match indicates install compatibility. The documented baseline also has coverage for selector registration,
cascade ordering, and the computed appearance of all components. Before a Tailwind update, run
`pnpm exec vitest run packages/tailwind/tests`, `pnpm run test:browser -- tailwind`, and the packed Vite/Tailwind
consumer against the proposed compiler and integration versions. Review any computed style changes before updating
the baseline. CI installs the workspace lockfile frozen and runs the unit and browser parity suites.

## Themes

`data-theme="light"`, `"dark"`, or `"auto"` (the system setting) on any element. A custom theme is a CSS block:

```css
[data-theme="brand"] {
  --ab-color-primary: oklch(55% 0.2 300);
  --ab-color-primary-content: oklch(100% 0 0);
}
```

Tailwind's `dark:` variant follows the system setting; to follow Abgin's attribute instead:

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

## Classes that are not in your sources

Tailwind cannot find a class that is only created at run time. Name it with Tailwind's `@source inline()`:

```css
/* The toaster of @abgin/ui creates its toasts and their buttons. */
@source inline("toast-region toast toast-success toast-error toast-body btn btn-ghost btn-square btn-sm");
/* Names assembled in code, such as `btn-${color}`. */
@source inline("btn-{primary,secondary,error}");
```

The mark of tabs (`.tabs-indicator`), which the tabs behavior creates, comes with `tabs` and needs no inclusion.

## Limits

- Tailwind's preflight styles the root element (its font family, for example), and takes precedence over Abgin's base styles there.
- With `languages: glass`, 12 rules the glass engine relies on are repeated for each glass component a page uses (about 1.8 KB
  minified and 70 B Brotli each).
- With a style, its rules that can meet a component's are repeated for each component the style restyles and a page uses,
  as Glass's are.
- The output nests component rules in cascade layers (up to 22 deep, 26 with Glass, 33 with every style); Tailwind's
  production build flattens and merges them.
