---
id: "text"
route: "/docs/styling/text/"
title: "Text classes"
description: "Give titles, body text and footnotes the same look on every screen."
kind: "guide"
category: "Styling and customization"
order: 6
sourcePath: "docs/TYPE.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
---
# Text classes

`@abgin/css/type.css` gives the eleven [named text styles](spec/DESIGN_TOKENS.md#text-styles) a class each, so a
title, a headline, or a footnote looks the same on every screen. Like [Prose](PROSE.md), it is an explicit import:

```js
import "@abgin/css/standard.css";
import "@abgin/css/type.css";
```

With the standalone package, import `@abgin/abgin/type.css` or load `css/type.css` from the copied distribution. With
Tailwind, the [plugin](../packages/tailwind/README.md) adds a class only when your sources use it.

See them all in each style on the playground's typography page (`apps/playground/typography.html`).

## The classes

| Class | Text style | Size |
|---|---|---|
| `type-large-title` | Large title | 2.125 rem (34 px) |
| `type-title-1` | Title 1 | 1.75 rem (28 px) |
| `type-title-2` | Title 2 | 1.375 rem (22 px) |
| `type-title-3` | Title 3 | 1.25 rem (20 px) |
| `type-headline` | Headline | 1.0625 rem (17 px) |
| `type-body` | Body | 1.0625 rem (17 px) |
| `type-callout` | Callout | 1 rem (16 px) |
| `type-subheadline` | Subheadline | 0.9375 rem (15 px) |
| `type-footnote` | Footnote | 0.8125 rem (13 px) |
| `type-caption-1` | Caption 1 | 0.75 rem (12 px) |
| `type-caption-2` | Caption 2 | 0.6875 rem (11 px), the smallest text Abgin draws |

Each class takes the four tokens of its style, `--ab-type-<style>-size`, `-leading`, `-weight`, and `-tracking`, so
changing a token changes the class. Sizes are in `rem` and grow with the reader's text size. Give a piece of text one of
them: two on one element don't add up, and with Tailwind which one wins is not fixed. Three more:

- `type-lead`: the opening paragraph of an article, a step larger than the body with more room between its lines.
- `type-muted`: quieter words, in the muted ink. Put it beside any of the others: `class="type-footnote type-muted"`.
- `type-label`: a small semibold label over a group or a value.

```html
<header>
  <h1 class="type-large-title">Trips</h1>
  <p class="type-subheadline type-muted">Three coming up this spring</p>
</header>
<p class="type-label">Next</p>
<h2 class="type-title-3">Lakeside cabin</h2>
<p class="type-footnote type-muted">Fri, May 8 to Sun, May 10</p>
```

Titles, from Large title to Headline, take the theme's title font, then its text font, then the style's own title
font. Running text takes the font of the page. A title is balanced over its lines, and running text avoids a lone word
on its last line.

## Headings, when you ask for them

Abgin leaves `h1` to `h6` as the browser draws them. Put `type-headings` on an article, a section, or a page, and the
headings in it take the text styles:

| Heading | Text style |
|---|---|
| `h1` | Title 1 |
| `h2` | Title 2 |
| `h3` | Title 3 |
| `h4` | Headline |
| `h5` | Subheadline, semibold |
| `h6` | Footnote, semibold |

A heading sits closer to what it opens than to what came before it: `--ab-gap-section` above an `h2` or `h3`,
`--ab-gap-group` above the smaller ones, and `--ab-gap-related` below each. It goes with `prose` on the same element, in
either order and with the stylesheets in either order: the text classes are in the utilities layer, which comes after
Prose's.

```html
<article class="prose prose-reading type-headings">
  <h1>The night ferry across the gulf</h1>
  <p class="type-lead">At ten each evening a white ferry leaves the harbor.</p>
  <h2>Before you board</h2>
  <p>Tickets go on sale a month ahead, and the cabins go first.</p>
</article>
```

## In each style

Each style sets the type that suits its material, as described in
[the type of each style](spec/DESIGN_TOKENS.md#the-type-of-each-style): Clay's extra-bold titles in Nunito, Skeuo's
serif titles and small-capital labels, and so on. The classes follow it with nothing more to do. A theme's own font
still wins over a style's.

The titles inside components follow it too, with no class: the title of a dialog, a sheet, a card, an empty state, a
hero or an app bar, the month of a calendar, and the headings of groups.

## Other languages

Letter spacing pulls apart the joined letters of Arabic script, so text in Arabic, Persian, Urdu, Pashto, Sindhi,
Uyghur, Central Kurdish, and Kashmiri has none, whatever the style. Set `lang` on the page or the element. Skeuo's
small-capital labels follow the language of the text, so a Turkish `i` becomes a dotted capital where the browser
supports it.
