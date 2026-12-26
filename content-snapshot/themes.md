---
id: "themes"
route: "/docs/styling/themes/"
title: "Themes"
description: "Make your own theme from a name and one color, or start from a ready-made one."
kind: "guide"
category: "Styling and customization"
order: 4
sourcePath: "docs/THEMES.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
---
# Make your own theme

A theme is one small JSON file. Give it a name and one color, and Abgin works out the rest so that every text reads.

```json
{
  "$schema": "./node_modules/@abgin/css/dist/theme.schema.json",
  "name": "ocean",
  "light": { "primary": "oklch(62% 0.21 255)" }
}
```

Turn it into CSS, load that after the Abgin stylesheets, and set the name where it should show:

```sh
npx -p @abgin/create abgin-theme ocean.theme.json -o ocean.css
```

```html
<link rel="stylesheet" href="./abgin/css/abgin.css" />
<link rel="stylesheet" href="./ocean.css" />
<html data-theme="ocean">
```

The same file works in all six styles: Standard, Glass, Neumorphism, Clay, Jelly, and Skeuo. You don't need a script
or any other setting.

A fuller file sets more colors and the dials every style follows:

```json
{
  "$schema": "./node_modules/@abgin/css/dist/theme.schema.json",
  "name": "ocean",
  "label": "Ocean",
  "light": {
    "base-100": "oklch(98.6% 0.007 248)",
    "primary": "oklch(62% 0.21 255)",
    "secondary": "oklch(56% 0.2 278)",
    "accent": "oklch(70% 0.11 213)"
  },
  "dark": { "base-100": "oklch(20% 0.03 252)" },
  "radius": { "control": "0.75rem", "box": "1.25rem" },
  "border": { "width": "1px" },
  "depth": 1.2,
  "font": { "title": "serif" },
  "styles": { "clay": { "radius": { "box": "1.5rem" } } }
}
```

Your editor checks the file as you type when it names the schema (`$schema`). The schema ships as
`@abgin/css/theme.schema.json`.

### Simple and Advanced

The theme builder in the playground gives a theme file two ways, and both make the same theme, word for word in CSS:

- **Simple** holds only what you changed. A setting that is the default isn't written, and a theme you started from a
  ready-made one names it in `extends`, with only what you changed. The colors you didn't set stay worked out.
- **Advanced** holds every option, ready to edit: every dial, and every color of each mode with its text color and its
  ink, as Abgin works them out. Where a style keeps its own font or line, it says `"style"`. Its colors count as set.

Open either one in the builder again and you get the theme back.

## Four ways to turn it on

| Where | How |
|---|---|
| A command | `npx -p @abgin/create abgin-theme ocean.theme.json -o ocean.css`. `--check` only checks the file |
| A build script | `buildTheme("ocean.theme.json")` from `@abgin/create/theme` returns the CSS |
| Tailwind | `@import "./ocean.css";` after `@plugin "@abgin/tailwind";`, the CSS the command made |
| A browser | `applyTheme(file, tokens)` from `@abgin/css/theme-file` puts it on the page |

The command and the build call come with `@abgin/create`, the one Abgin package that runs in Node; `@abgin/css` and
`@abgin/tailwind` read no files, so they work in a browser too.

```js
// A build script
import { buildTheme } from "@abgin/create/theme";
import { writeFileSync } from "node:fs";
writeFileSync("ocean.css", buildTheme("ocean.theme.json"));
```

```js
// A browser, for a theme people pick or make on the page
import { applyTheme } from "@abgin/css/theme-file";
import tokens from "@abgin/css/tokens.json" with { type: "json" };
applyTheme(await (await fetch("/ocean.theme.json")).json(), tokens);
document.documentElement.dataset.theme = "ocean";
```

In the browser, a theme that `extends` a ready-made one needs it: pass it as `{ themes: { zarin } }`, from
`@abgin/css/themes/zarin.theme.json`.

In Tailwind with a class prefix, or to build from the JSON without the command, give the plugin the theme file in a
plugin file of your own:

```js
// abgin.js, next to your CSS
import abgin from "@abgin/tailwind";
import ocean from "./ocean.theme.json" with { type: "json" };
export default abgin({ themeFile: ocean });
```

```css
@plugin "./abgin.js";
```

The plugin takes any of its other options there too, such as `themes: "zarin"` or `prefix: "ab-"`, and a list of theme
files; it puts the prefix in the theme's attributes too.

A wrong file says what is wrong, where, and what is allowed, and changes nothing:

```text
ocean.theme.json has 2 problems:
- light.primary: "blu" is not a color: write it as oklch(), such as "oklch(62% 0.19 255)", as hex, such as "#3b82f6", or as rgb(), such as "rgb(59 130 246)"
- depth: 5 is out of range: a number from 0 to 2, from flat to deep
```

Making the CSS in your build means it follows any change to the built-in themes when you update Abgin.

## Light, dark, or both

A theme has three names:

| `data-theme` | Shows |
|---|---|
| `ocean` | Light or dark, as the device asks, as `auto` does |
| `ocean-light` | Always light |
| `ocean-dark` | Always dark |

The light and dark switch (`@abgin/ui/theme-switch`) and the look switcher keep the theme. Pressing the sun sets
`ocean-light`, so the page stays light on a device set to dark.

- **`scheme`** sets what the bare name shows: `auto` (the default with both modes), `light`, or `dark`.
- **One mode only.** Set the other mode to `false`, as in `"dark": false`. All three names then show the one mode,
  only its CSS is written, and the light and dark switch hides itself while the theme is on.
- **A mode you leave out is worked out from the other.** Give only `light`, and the dark mode takes the same colors,
  lifted for a dark page.
- **`"default": true`** makes the theme the page's theme without any `data-theme`, in place of the built-in light
  and dark. `light`, `dark`, and `auto` then show its modes.

## What a theme file holds

Only `name` is needed, and then `extends`, `light.primary`, or `dark.primary`. Anything you leave out keeps the built-in
value or is worked out from what you give.

| Key | Value | What it is |
|---|---|---|
| `name` | `a`–`z`, `0`–`9`, `-` | What `data-theme` says. `light`, `dark`, `auto`, and names that end in `-light` or `-dark` are taken |
| `label` | text | The name people see. Optional |
| `extends` | a ready-made theme, such as `"zarin"` | Start from it; the file changes only what it gives |
| `scheme` | `auto`, `light`, `dark` | What the bare name shows |
| `default` | `true`, `false` | The page's theme in place of the built-in ones |
| `light`, `dark` | colors, or `false` | The colors of each mode, or `false` for a theme without that mode |
| `version` | `1` | The version of the format. Optional |
| `native` | text | The name in its own language and script, such as `صدف`. Optional |
| `description` | text | What the theme is, in a sentence, for a page that lists themes. Optional |

### Colors

A color can be written three ways: `oklch()`, such as `oklch(62% 0.19 255 / 0.5)`; hex with 3, 4, 6 or 8 digits, such as
`#3b82f6`; or `rgb()` and `rgba()`, with commas or spaces, such as `rgb(59 130 246)`. Abgin works in `oklch()` whichever
you give, so a brand color can go in as your brand guide writes it.

The CSS comes out in `oklch()`, unless you ask for another form: `--format hex` or `--format rgb` on the command, or
`format: "hex"` for `themeFileCss`. Hex and `rgb()` show only the colors of an ordinary screen (sRGB): a color past them
keeps its lightness and hue and loses a little of its strength, and the command says which. Values the browser works out
from other colors, such as `color-mix()`, stay as they are. In code, `writeThemeFile` gives the CSS with those notes,
and `themeFileIn` gives the theme file itself in a form.

```sh
npx -p @abgin/create abgin-theme ocean.theme.json --format hex -o ocean.css
```

Each mode can hold any of these:

| Colors | What they are |
|---|---|
| `base-100`, `base-200`, `base-300` | The page, a region set back from it, and the deepest region, such as a field's well |
| `base-content` | Text on the page |
| `primary`, `secondary`, `accent`, `neutral` | The colors of buttons, links, chosen things, and plain bars |
| `info`, `success`, `warning`, `error` | The colors of messages |
| `<color>-content` | Text and icons on that color, such as `primary-content` |
| `muted`, `border`, `border-strong`, `scrim` | Quiet text, the line around a group, the edge of a control, the dim layer behind a dialog. On Glass, `muted` and `border-strong` come from the text color instead, so they stay readable over a picture |
| `separator`, `connector` | Optional: the line between things of a group, and the line that joins steps. A color, another color of the theme with how much of it shows, such as `"primary 13%"`, or `"style"`, the style's own, as when it is left out |
| `ink` | Optional: how much of the text color each color takes when it is text on the page, from 0 to 1, such as `{ "primary": 0.35 }` |

`base-200` and `base-300` come from `base-100`, text colors come from their color, and the grays take the hue of your
page.

### Dials

The dials are the same for both modes, and every style follows them. Each style keeps its own character: it scales
corners by its own roundness and keeps a floor of its own.

| Key | Value | Built in | What it changes |
|---|---|---|---|
| `radius.small` | `0` to `1rem` | `0.25rem` | Badges, checkboxes, keys |
| `radius.control` | `0` to `2rem` | `0.5rem` | Buttons and fields |
| `radius.box` | `0` to `3rem` | `1rem` | Cards, dialogs, menus. The padding grows with it, up to corners of 40px ([why](spec/DESIGN_TOKENS.md#room-at-the-corners)) |
| `size.small` | `0.2rem` to `0.35rem` | `0.25rem` | The unit of checkboxes, radios, toggles, and dots |
| `size.control` | `0.2rem` to `0.35rem` | `0.25rem` | The unit of buttons and fields. A regular button is 10 units tall |
| `size.space` | `0.2rem` to `0.35rem` | `0.25rem` | The unit of the space between things |
| `border.width` | `1px` to `4px` | `1px` | Lines around fields and groups |
| `border.strong` | `1px` to `6px` | `2px` | Strong lines |
| `depth` | `0` to `2` | `1` | How strong shadows are: `0` flat, `2` deep |
| `noise` | `0` to `1` | `0` | A fine grain over the whole page: its background, cards, and buttons. With a grain, the colors aim higher by what it takes from small text (up to 7%), so text still reads at 4.5:1 |
| `font.text`, `font.title`, `font.code` | `system`, `rounded`, `serif`, `mono`, `style`, or a font list | `style`: the style's own | The fonts of text and of what is typed in a field, of titles and headings, and of code and keys |
| `motion.speed` | `0.8` to `2` | `1` | How fast things move. Reduced motion still turns motion off |
| `glass.opacity` | `0.2` to `0.95` | `0.55` | How much of the glass is opaque |
| `glass.blur` | `0px` to `40px` | `12px` | How much the page behind the glass is blurred |
| `glass.saturation` | `1` to `2.5` | `1.8` | How much the colors behind the glass are lifted |
| `field` | `box`, `filled`, `outline`, `underline`, `ghost`, `solo`, `solo-filled`, `solo-inverted` | `box` | The look of every form field in the theme, as the [field looks](components/field.md#looks) give it, in each style's own material |

The field look needs no class and no script: the theme's CSS gives every field in it the look. A look set on a field, a
fieldset, or a form is closer, and wins.

Lengths take `rem`, `px`, or `0`. The floors keep each style itself: Clay and Jelly never go fully square, and
Neumorphism and Clay never go fully flat. How finely Glass is drawn is not part of a theme: the page sets it with
`data-quality`.

### One style differently

`styles` holds what one style wears in place of the theme's own values: `standard`, `glass`, `neumorphism`, `clay`,
`jelly`, or `skeuo`, each with `light`, `dark`, and any of the dials.

```json
"styles": {
  "clay": { "light": { "primary": "oklch(57% 0.18 291)" }, "radius": { "box": "1.5rem" } },
  "glass": { "glass": { "blur": "20px" }, "field": "underline" }
}
```

## What it does with your colors

- **In light, your color stays as you picked it**, as long as its text can be read on it. White text needs a color
  dark enough; a light color such as yellow gets dark text instead, as on an iPhone. If neither reads at 4.5:1, the
  color gets just a little deeper.
- **In dark, a dark color gets lighter**, so it stands out on the dark page. Navy becomes a soft blue; colors that are
  already light stay as they are.
- **The focus ring takes the hue of your primary** and keeps 9:1 against its halo, so it shows next to any color.
- **Colored text, such as links, mixes in some of the text color** where it needs to, so it reads on every background
  and on glass. The more your color needs, the more it gets; on a white page, a yellow link turns olive.
- **Glass gets its own floors.** The fill behind labels on glass is as opaque as your colors need, in every material,
  `vivid` included.
- **Light and shade.** The styles light colored pieces a little at the top. On a color close to 4.5:1 that light would
  make the words harder to read, so a theme writes how much of it each color still reads with
  (`--ab-private-shading-<color>`), and every style lights the piece only that much.

Only the colors you set are moved; the ones you leave out stay exactly as the built-in themes have them.

## Ready-made themes

`@abgin/css` comes with 19 ready-made themes, each a theme file you can read, use, or start from:
`@abgin/css/themes/<name>.theme.json`, built as `@abgin/css/themes/<name>.css`.

Most themes have a Persian name of their own, apart from the styles. The built-in light and dark are Abgineh (آبگینه).
`sadaf` (صدف, mother-of-pearl), `nilufar` (نیلوفر, the water lily), and `simin` (سیمین, silvery) are the colors Clay,
Jelly, and Skeuo are made in. Ten come from palettes of six colors each: `zomorrod` (زمرد, emerald), `golnar` (گلنار,
pomegranate blossom), `caspian` (خزر, the Caspian Sea), `lajevard` (لاجورد, lapis), `zarin` (زرین, golden), `golab` (گلاب,
rosewater), `sabzeh` (سبزه, the new green of Nowruz), `firuzeh` (فیروزه, turquoise), `banafsheh` (بنفشه, violet), and
`kavir` (کویر, the desert). Six more cover common needs: `mahtab` (مهتاب, moonlight), near pure white with a soft
aqua; `abnus` (آبنوس, ebony), black, white, and warm gray; `zaferan` (زعفران, saffron); `pesteh` (پسته, pistachio);
`arghavan` (ارغوان, the Judas tree blossom), a vivid magenta pink; and `yalda` (یلدا, the longest night), indigo,
pomegranate, and candle gold.

Load one after Abgin, and set its name:

```css
@import "@abgin/css/themes/sadaf.css";
```

```html
<section data-theme="sadaf">…</section>
<section data-theme="sadaf-dark">…</section>
```

Or start your own from one: `{ "name": "my-sadaf", "extends": "sadaf", "radius": { "box": "1.5rem" } }`.

`@abgin/css/themes.json` lists them, with their labels and files. `selectCss` adds the ones your pages set; a theme
set from a value it can't read, such as `data-theme="{{ $theme }}"` or a setting people pick, goes in its `themes`
option (`selection.unread` lists those places). A style made in one of them wears it by itself where its theme is a
built-in one, so a Clay region needs no theme file to look like Clay. Each style's own theme reads with every other
style too: the style tests check the text of each pair, on every surface and small colored piece, in light and dark.

A ready-made theme keeps each color exactly as it is written while the words on it read at 4.5:1 on the plain color,
as a screen shows it. A color that doesn't reach that moves away from its words by the least that does. Caspian's and
Zarin's light primaries move a little this way; Zomorrod, Golnar, Golab, Sabzeh, Firuzeh, and Kavir keep the very
colors of their palettes.

### Add one

Add `packages/css/themes/<name>.theme.json`, with a `label` and both modes, and build. The build turns it into
`themes/<name>.css` and a line of `themes.json`; the gallery's Colors dial and the contrast tests of every style find it
there by themselves. A theme a style is made in puts that style's own colors under `styles.<style>`; the file's own
colors are what every other style wears (Sadaf, Nilufar, and Simin do this).

## The theme maker in JavaScript

`@abgin/css/theme` makes a theme from a few choices in code, without a file:

```js
import { createTheme, themeCss } from "@abgin/css/theme";
import tokens from "@abgin/css/tokens.json" with { type: "json" };

const theme = createTheme({ primary: "oklch(62% 0.21 255)", grays: "warm", roundness: 1.5 }, tokens);
if (theme.problems.length) throw new Error(theme.problems.join("\n"));
const css = themeCss(theme, { name: "ocean" });
```

| Choice | Values | What it changes |
|---|---|---|
| `primary` | a color | Buttons, links, selection, and the focus ring |
| `secondary`, `accent` | a color | The `secondary` and `accent` colors of every component |
| `grays` | `cool` (built-in), `neutral`, `warm`, `brand` | The tint of the page, the grays, the borders, and the shadows |
| `roundness` | `0` to `2`, built-in `1` | Every corner |
| `density` | `compact`, `regular`, `roomy` | The height and padding of controls, and the spacing unit |
| `glass` | `clear`, `regular`, `frosted` | How see-through the Glass material is |
| `motion` | `relaxed`, `regular`, `quick` | How fast things move |

Without a name the CSS takes the place of the built-in themes; with one it has the three names a theme file has.
`theme.problems` lists anything that fails, and `theme.hints` anything that passes but may not look as you meant. The
[theme builder](../apps/playground/theme.html) in the playground makes a theme file the same way, and shows it live.

## A few rules

- **Load the theme last**, after every Abgin stylesheet, the glass ones and `glass/vivid.css` included. It writes into
  the same `abgin.tokens` layer, and the later rule wins.
- **Change colors through the theme, not by hand.** A color token set in your own CSS keeps the floors and text shares
  worked out for the built-in color, and those can be wrong for yours. Setting `--ab-color-primary` on one part of a
  page is fine for a quick test, but make a theme for anything people will see.
- **Reduced motion and reduced transparency still win.** The speed only applies where people allow motion, and the
  glass dials only where the browser can blur.
