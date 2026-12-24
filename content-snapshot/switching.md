---
id: "switching"
route: "/docs/styling/switching/"
title: "Switch styles"
description: "Change the look of a page, or of one part of it, with one attribute."
kind: "guide"
category: "Styling and customization"
order: 2
sourcePath: "docs/DESIGN_LANGUAGES.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
---
# Design languages

One page, many looks. A design language decides what surfaces are made of: solid and plain in Standard, a material
that lets the page show through in Glass. Your markup stays the same. You switch the language with one attribute, and
you can switch it for the whole page or for one part of it.

```html
<html data-style="glass">
```

Abgin comes with two languages:

| Language | What it looks like | When to use it |
|---|---|---|
| Standard (`standard`, the default) | Solid surfaces, clear edges, nothing in the way | Anything. It is the smallest build and works everywhere |
| Glass (`glass`) | Bars and controls float on a material that blurs and bends what is behind them | Apps with pictures, maps, or video behind the controls, and phone-style apps |

To see both side by side, run `pnpm run showcase` in the repository. Every page there shows the same small app with
the same markup.

Four more looks come in a separate package: Neumorphism, Clay, Jelly and Skeuo. They redraw the
components, not only the surfaces, and switch the same way (`data-style="clay"`). See [Styles](STYLES.md).

## Switch the language

Set `data-style` on the root element, or call `configure()`:

```js
import { configure } from "@abgin/core/config";

configure({ style: "glass" });
```

A region can have its own language. A Standard settings panel inside a Glass app keeps solid surfaces, and a Glass
player inside a Standard page gets the material:

```html
<html data-style="standard">
  …
  <section class="player" data-style="glass">…</section>
</html>
```

This works two levels deep in every browser: a region of another language inside the page's, and the page's language
again inside that region. Deeper than that, a region may pick up a language around it
([why](LOOK_CONTRACT.md#5-switching-styles)).

Colors don't change with the language. They come from the theme (`data-theme`), so your brand colors, light and dark,
and contrast checks are the same in every language.

## Turn the dials

Two dials change the feel of a page without changing its language:

| Dial | Values | What it changes |
|---|---|---|
| `data-shape` | `square`, `soft`, `regular` (default), `round` | How round the corners of controls, cards, lists, and sheets are |
| `data-density` | `compact`, `regular` (default), `roomy` | How tall controls are, how much padding they have, and the gaps between things |

```html
<html data-style="glass" data-shape="round" data-density="compact">
  …
  <aside data-density="roomy">…</aside>
</html>
```

Like the language, each dial works on any element and everything inside it. Pills and circles keep their shape on
every setting, because a radio mark or a page dot means something by being round.

A language may come with its own starting point for the dials. What you set always wins. A theme from the
[theme builder](THEMES.md) can set them too (`roundness` and `density`).

## Load only what you use

Standard needs nothing extra. Every other language is one more stylesheet, plus small patches for the few components
that really look different in it.

- With the full stylesheets, `@abgin/css/standard.css` holds Standard, and `@abgin/styles/glass.css` adds Glass.
- With `@abgin/css/select`, give it the styles of `@abgin/styles`. It adds the ones your pages set
  (`data-style="glass"`); name the ones a page picks at run time in `languages`, or pass an empty list for Standard
  only. A style set from a value it can't read (`data-style="{{ $style }}"`, `configure({ style: choice })`) is left
  out unless you name it; `selection.unread` lists those places:

  ```js
  import { selectCss, importCss } from "@abgin/css/select";
  import styles from "@abgin/styles/styles.json" with { type: "json" };

  const selection = selectCss({ manifest, sources, designs: styles.designs, languages: ["glass"] });
  writeFileSync("abgin-selected.css", importCss(selection));
  ```

- With Tailwind, add `languages: glass` to the plugin's options.

A language from another package ships its own stylesheet. Load it after Abgin's. Then `data-style` takes its name.
Glass and the other styles of `@abgin/styles` work this way, and `selectCss` picks them through its `designs` option
([Styles](STYLES.md#use-a-style)).

Glass can also draw with the GPU where the device can afford it. That is its engine, a separate package you start
yourself; the CSS material works without it. See [Glass](INSTALLATION.md#5-glass).

## What every language keeps

Whatever the language, these stay the same, so you can switch without checking your app again:

- The markup and class names of every component.
- Colors, text sizes, and layout.
- Keyboard behavior, focus rings, and what screen readers hear.
- Reduced motion, reduced transparency, more contrast, and forced colors. A language that uses transparency gives
  solid surfaces when people ask for less of it.

## Make your own

A language is one stylesheet that fills in a short list of tokens. [Write a style](WRITING_A_STYLE.md) walks through
it.
