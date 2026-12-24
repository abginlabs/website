---
id: "styles"
route: "/docs/styling/styles/"
title: "Styles"
description: "Use Neumorphism, Clay, Jelly and Skeuo, with their colors, motion and fonts."
kind: "guide"
category: "Styling and customization"
order: 3
sourcePath: "docs/STYLES.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
---
# Styles

A style is a whole new look for the components: not only new surfaces, as a [pack](PACKS.md) gives, but buttons,
switches, sliders and cards drawn in a new way. `@abgin/styles` has four:

| Style | What it looks like |
|---|---|
| Neumorphism (`neumorphism`) | Soft plastic: things rise out of the page and press into it, lit from one side |
| Clay (`clay`) | Puffy modelling clay: thick rounded pieces floating over a calm pale page, in cheerful colors |
| Jelly (`jelly`) | Jelly sweets: deep, wet, see-through pieces that squash when pressed and wobble back. It also has an opaque mode |
| Skeuo (`skeuo`) | Studio hardware: keys that travel and click, knobs, faders in grooves, LEDs and dark glass screens |

Your markup stays the same. A style is one more value of `data-style`, for the whole page or for one part of it.

## Use a style

The quickest way is a new app that opens in the style: `npm create @abgin@latest my-app -- --style clay`
([@abgin/create](../packages/create/README.md)). In an app you have, install the package next to `@abgin/css`:

```sh
npm install @abgin/styles
```

Load the style after Abgin's CSS, then set the attribute:

```css
@import "@abgin/css/standard.css";
@import "@abgin/styles/clay.css";
```

```html
<html data-style="clay">
```

`@abgin/styles/clay.css` is the whole style. If your build picks components, use the pieces instead:
`@abgin/styles/clay/base.css` and one file for each component, such as `@abgin/styles/clay/button.css`.
`@abgin/styles/styles.json` lists them, in the same format as a pack's manifest, so `selectCss` can pick them for you:

```js
import { readFileSync, writeFileSync } from "node:fs";
import { selectCss, importCss } from "@abgin/css/select";

const styles = JSON.parse(readFileSync("node_modules/@abgin/styles/dist/styles.json", "utf8"));
const selection = selectCss({ manifest, sources, designs: styles.designs, languages: ["clay"] });
writeFileSync("abgin-selected.css", importCss(selection));
```

`selectCss` adds the styles your pages set. A style set from a value it can't read (`data-style="{{ $style }}"`, a
setting people pick) is left out unless you name it in `languages`; `selection.unread` lists those places, so your
build can stop or warn until they are named.

You can load several styles at once. Each one only touches its own `data-style` region.

### One style for the whole app

An app that never switches can bake its style in with `fixed`. The style then sits on the page in place of Standard,
so the page needs no `data-style`, and its files are smaller: about a tenth for the whole style and a fifth for its base,
because no rule has to stay out of a region of another style. In exchange, a region of another style inside the page
doesn't work. Glass has no fixed build.

```js
const selection = selectCss({ manifest, sources, designs: styles.designs, fixed: "clay" });
```

The files are in `@abgin/styles/<style>/fixed/`, and `styles.json` lists them under `fixed`.

## Your colors in a style

Neumorphism takes the colors of your theme, and works out its light and shadow from the page color.

Clay, Jelly and Skeuo have colors of their own, for the page, the text and each role, chosen so that letters read on
their material. Your theme's colors don't reach into them, so put a brand color in on purpose, after the style's file:

```css
@layer abgin.design {
  [data-style="clay"],
  [data-style="clay"] [data-theme] {
    --ab-color-primary: light-dark(oklch(48% 0.16 40), oklch(77% 0.13 45));
    --ab-color-primary-content: light-dark(oklch(100% 0 0), oklch(20% 0.05 40));
  }
}
```

`-content` is the color of the letters on it; keep the two at 4.5:1. Jelly uses one deep color for light and dark, with white
letters, so give it one value without `light-dark()`. `npm create @abgin@latest my-app -- --style clay --color "oklch(55% 0.17 38)"`
writes these lines for you, from
one color. It makes the color a little deeper where white letters need it, as the style's own colors are.

## The engine

The styles share one small optional script, the engine. It adds the motion CSS can't do alone, as each style asks in
its CSS: in Clay and Jelly a toggle's knob that stretches as you drag it and a badge that bounces or jiggles when its
count changes, and in Jelly a piece that wobbles after a quick tap. In every style it can move the light. The CSS
works without it.

```js
import { start } from "@abgin/styles/engine";

const engine = start(document.documentElement);
```

One start serves every style on the page, and every region of one. Reduced motion stops all of it, and nothing runs
while nothing moves.

### A moving light

The light of the page comes from the top left and stays there. It can follow the mouse, or the tilt of a phone, when you
ask for it:

```js
const engine = start(document.documentElement, { follow: "pointer" });
```

`engine.light.follow("none")` keeps it still again and `follow("pointer")` moves it, for a switch people can turn on and
off. `engine.light.stop()` stops it for good.

It is off because it is heavy. Every shadow and shine on the page is drawn from the angle of the light, so each new
angle makes the browser work out the style of the whole page again. A page with a few hundred elements doesn't notice
and the light glides. On a page with thousands the light takes one step, when the mouse has come to rest, and even that
step can hold the page up for a quarter of a second. Use it on a small page, such as a landing page or a sign-in screen.

## The font

Clay and Jelly use Nunito, a rounded typeface, when you load it:

```css
@import "@abgin/styles/fonts/nunito.css";
```

Without it they use the system's rounded font. The font file is served from your app, never from another site, and
is fetched only when a page shows text in it. It has Latin letters only: Arabic and Persian fall back to the system's
font. Nunito is under the SIL Open Font License 1.1 (`fonts/OFL.txt` in the package).

## Jelly's two modes

Jelly is see-through by default: the page shows through, blurred and tinted. Its opaque mode is solid gummy color.
Jelly turns opaque the same way Glass turns solid:

```html
<section data-style="jelly" data-transparency="reduced">…</section>
```

It is also opaque when the person has asked their system for less transparency. A page can make Jelly opaque, but
never clearer than the person asked for.

## With Tailwind

The Tailwind plugin takes a style by name, the way it takes Glass:

```css
@import "tailwindcss";
@plugin "@abgin/tailwind" {
  languages: clay; /* or several: glass, clay, jelly */
}
```

The plugin carries the styles' CSS: install `@abgin/styles` as well only for an engine. It writes the style's
rules for the components your sources use, in the same layers as the components, so the style draws over them and
your Tailwind utilities still win. What it writes draws the same as `@abgin/css` with the style's file: the browser
tests compare every computed property of every component, in development and production builds.

## With a class prefix

The styles take the class prefix like the rest of Abgin. With the Tailwind plugin's `prefix: "ab-"`, the style's rules
are written for `.ab-btn` and `data-ab-style="clay"`. Without Tailwind, the prefix transform of `@abgin/css`
(BUILD_AND_DISTRIBUTION.md section 5) works on a style's files as it does on Abgin's own. The engine reads the prefix
from the CSS (`--ab-prefix`), as the behaviors do, so they need no option.

## What every style keeps

Like a pack, a style keeps the markup, keyboard behavior, focus rings and what screen readers hear. Each style is tested in Chrome, Edge, Firefox and WebKit for:

- text that stays readable (4.5:1) on every surface, in light and dark, whatever shows through;
- solid surfaces when people ask for less transparency, and no backdrop in forced colors;
- a focus ring you can see on a text field and a button;
- rules that stay inside the style's own region and in Abgin's design layer, so your own CSS always wins;
- a size limit of about 17 KB compressed for the whole style;
- a Standard region inside it that looks and moves as it does on its own: the style's rules stop at its edge, and its
  colors go back to your theme's, and its motion and typeface to Standard's. The same goes for Glass, or another style, inside it.

## What you can count on

These names are settled. If one has to change, the changelog says so and says what to write in its place:

- the names of the styles, as `data-style` values;
- the files: `@abgin/styles/<style>.css`, `@abgin/styles/<style>/base.css`, one file for each component, the font, and
  the format of `styles.json`;
- the engine, `@abgin/styles/engine`: `start()` and what it gives back.

The look itself may still get better in small ways, such as a shadow or the depth of a color. The tokens a style uses
inside (`--cl-`, `--jl-`, `--nm-` and `--sk-`) are its own business: read or set the `--ab-` tokens instead.

## What a style can't do yet

- A Standard region inside a style keeps a theme of your own when `@abgin/css/theme` or the theme builder made it.
  Under a theme written by hand it takes the colors of the built-in themes, unless it names your theme too
  (`data-theme="brand"`).
- Nesting works two levels deep in every browser: a style, a region of another style (Standard too) inside it, and
  the first style again inside that. A fourth region inside all of those may still pick up a style around it. Going
  deeper would take an `@scope` copy of every style, 13 to 17% larger
  ([the Look Contract](LOOK_CONTRACT.md#5-switching-styles)).
