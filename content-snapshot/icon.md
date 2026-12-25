---
id: "icon"
route: "/docs/components/icon/"
title: "Icon"
description: "Icons label actions and make a list easy to scan. Abgin does not ship its own icons: you bring the set you like, and the icon class makes every icon fit. It sizes the icon to the text next to it, colors it with the text, and lines it up with the baseline, so a Hugeicons glyph, a Font Awesome symbol, or an SVG from your designer all look at home in a button, a menu, or a sidebar."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 59
sourcePath: "docs/components/icon.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "icon"
optional: true
---
# Icon

Icons label actions and make a list easy to scan. Abgin does not ship its own icons: you bring the set you like, and
the `icon` class makes every icon fit. It sizes the icon to the text next to it, colors it with the text, and lines it
up with the baseline, so a Hugeicons glyph, a Font Awesome symbol, or an SVG from your designer all look at home in a
button, a menu, or a sidebar.

**Any screen.**

Import `@abgin/css/components/icon.css` or `abgin/components/icon.css` alongside the tokens and base stylesheet.

```html
<button type="button" class="btn btn-primary">
  <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
  </svg>
  New project
</button>
```

[Try it in the playground](../../examples/documentation/playground.html?component=icon), with every color, size, and
look, and its code for HTML, React, and Vue.

Any SVG works this way. You can also use an icon font: load the font's stylesheet and add `icon` next to the font's
own classes on its `<i>` element, for example beside Font Awesome's `fa-solid fa-house`.

## Use the icons from your set

Copying SVG by hand gets old quickly. `@abgin/icons` takes the icon data that a package publishes and writes the
markup for you, with the right class and accessibility attributes. It runs at build time or on the server, so no icon
code reaches the browser, and it has no dependencies of its own.

```js
import { createIconSet, hugeicons } from "@abgin/icons";
import * as icons from "@hugeicons/core-free-icons";

export const icon = createIconSet({ icons, ...hugeicons });

icon.render("home-01");
icon.render("search-01", { label: "Search", size: "lg", strokeWidth: 2 });
```

Each call returns an `<svg class="icon" …>` string that you can put in a template. If a name does not exist, the call
throws, so a typo fails your build instead of leaving an empty space on the page.

These sets work out of the box. Pass the preset to `createIconSet` and use the names from the set's own website:

| Icon set | Package | Preset | Name you pass |
|---|---|---|---|
| Hugeicons | `@hugeicons/core-free-icons` or a Pro package | `hugeicons` | `home-01` or `Home01Icon` |
| Font Awesome | `@fortawesome/free-solid-svg-icons` and the other SVG packages | `fontAwesome` | `house` or `faHouse` |
| Lucide | `lucide` | `lucide` | `house` or `House` |
| Your own SVG files | none | none | the key you register |

For another package, write a small preset: `svg` holds the attributes every `<svg>` in the set needs, and `names`
turns a name you write into the name the package exports. You can use two sets on the same page, for example
Hugeicons for the interface and your own set for product logos.

On a page without a build step, `defineIconElement(set)` from `@abgin/icons/element` defines an
`<ab-icon name="home-01">` element that renders in the browser.

Icon data is turned into markup as it is. Register icons from your dependencies and your own files, never from text
that people type into your app.

## Size and color

An icon is 1.25 times the size of the text around it, which balances it with a label. To change one icon, add a size
class: `icon-xs`, `icon-sm`, `icon-md`, `icon-lg`, or `icon-xl` (0.875, 1, 1.25, 1.5, and 2 times the text).

An icon takes the color of its text, so it follows hover, disabled, and selected states for free. For a status, add a
semantic color such as `icon-success` or `icon-error`, and keep a word next to it that says the same.

To change every icon in an area, set a token instead of adding classes:

```css
.sidebar {
  --ab-icon-size: 1.375em;
}
```

| Token | Default | What it changes |
|---|---|---|
| `--ab-icon-size` | `1.25em` | Size, relative to the text |
| `--ab-icon-color` | `currentcolor` | Color |
| `--ab-icon-align` | `-0.25em` | Vertical position next to text |
| `--ab-icon-src` | none | The image drawn by `icon-mask` |

Outline sets that draw with `stroke="currentColor"` keep their own paint. An SVG without a `fill` attribute is filled
with the text color, which is what Font Awesome expects.

## Draw an image file in the text color

An `<img>` keeps the colors of its file. When you have icons as separate SVG files and want them to follow the text
color like the others, use `icon-mask` and point `--ab-icon-src` at the file:

```html
<span class="icon icon-mask icon-success" style="--ab-icon-src: url(/icons/check.svg)" aria-hidden="true"></span>
```

## Show activity

`icon-spin` turns an icon, for a refresh or sync that is in progress. It keeps turning when people ask for reduced
motion, because it tells them that something is still happening.

## Classes

| Class | Use |
|---|---|
| `icon` | Sizes, colors, and aligns an icon with its text. |
| `icon-xs`, `icon-sm`, `icon-md`, `icon-lg`, `icon-xl` | Size relative to the text. `md` is the default. |
| `icon-primary`, `icon-secondary`, `icon-accent`, `icon-neutral`, `icon-info`, `icon-success`, `icon-warning`, `icon-error` | Semantic color. |
| `icon-mask` | Draws the image in `--ab-icon-src` in the text color. |
| `icon-flip` | Mirrors the icon in right-to-left pages. |
| `icon-spin` | Turns the icon to show activity. |

## How it moves

| Moment | What you see |
|---|---|
| `icon-spin` | The icon turns steadily, one turn every 800 ms (`--ab-duration-loop`) |
| Everything else | An icon is still |

A spinning icon keeps turning with reduced motion, because it reports that something is busy.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-icon-filter`, `--ab-icon-stroke-cap`, `--ab-icon-stroke-join`, `--ab-icon-stroke-width` | Unset | The icon: its filter, line ends, line joins and line width |

## Do and don't

| Do | Don't |
|---|---|
| Put a word next to an icon, unless the icon is clear on its own, like search or close. | Leave people to guess what an icon-only button does. |
| Give an icon-only button an `aria-label`. | Give a decorative icon a label. Hide it with `aria-hidden="true"`. |
| Use one icon set across the product. | Mix outline and filled icons in one bar. |

## Accessibility

- Most icons sit next to a label that already says what they mean. Hide them from screen readers with
  `aria-hidden="true"`. `@abgin/icons` does this by default.
- When an icon is the only content of a button, give the button a name with `aria-label`, such as "Search".
- When an icon carries meaning on its own, pass a `label` to `render`. The icon gets `role="img"` and that label.
- Never rely on an icon's color alone. In forced colors mode, icons use the system text color.

## Direction

Most pictures, such as a clock, a check mark, or a logo, look the same in every language, so icons do not mirror by
default. Add `icon-flip` to arrows, chevrons, and other icons that point in the reading direction, and they turn
around in right-to-left pages.

## Standard and glass

Icons have no material of their own. On a glass bar or menu they take the bar's text color, which adapts to whatever
is behind the glass, so they stay legible in both appearances and in light and dark themes.
