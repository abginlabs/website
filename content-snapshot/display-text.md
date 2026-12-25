---
id: "display-text"
route: "/docs/components/display-text/"
title: "Display text"
description: "Display text is large text, like the clock on a phone's lock screen. In the glass appearance its letters turn into glass: the wallpaper or the page behind shows through them, softly blurred and a little brighter, with a rim of light along their edges. Use it for one big thing on a screen: a clock, a number on a dashboard, or a hero heading over a picture."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 54
sourcePath: "docs/components/display-text.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "display-text"
optional: true
---
# Display text

Display text is large text, like the clock on a phone's lock screen. In the glass appearance its letters turn into
glass: the wallpaper or the page behind shows through them, softly blurred and a little brighter, with a rim of light
along their edges. Use it for one big thing on a screen: a clock, a number on a dashboard, or a hero heading over a
picture.

**Any screen.**

Import `@abgin/css/components/display-text.css` or `abgin/components/display-text.css` alongside the tokens and base
stylesheet. For the glass letters, also import `@abgin/styles/glass/display-text.css`.

```html
<div data-style="glass" style="background: url(wallpaper.jpg) center / cover">
  <p>Thursday 3 December</p>
  <time class="display-text display-text-xl" datetime="09:41">9:41</time>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=display-text), with every color, size,
and look, and its code for HTML, React, and Vue.

It needs no JavaScript. The letters stay real text, so screen readers read them, and people can select and copy them.
To keep a clock current, change the text as you would anywhere else; the glass follows the new digits.

## When to use it

- Only for large text. The smallest size is a large title, because glass letters at body size are hard to read.
- Over a picture or a colorful background. Over a plain white page the letters have little to show and look faint.
- Once or twice per screen. It is a highlight, not a style for headings in general.

## Color

Without a color class the glass is clear, with a white light from above. Add a semantic color, such as
`display-text-primary`, to tint the glass with it. In Standard the same class gives solid text in that color.

## Classes

| Class | Use |
|---|---|
| `display-text` | Large text that turns into glass in the glass appearance. Use it on any text element, such as `<time>`, `<p>`, or a heading. |
| `display-text-primary`, `display-text-secondary`, `display-text-accent`, `display-text-neutral`, `display-text-info`, `display-text-success`, `display-text-warning`, `display-text-error` | The tint of the glass, and the color of the text in Standard. |
| `display-text-xs`, `display-text-sm`, `display-text-md`, `display-text-lg`, `display-text-xl` | 34, 48, 72, 104, and 152 px. `md` is the default, and `xl` is the size of a lock screen clock on a phone. |

## How it moves

| Moment | What you see |
|---|---|
| The text changes | The new letters are glass at once. Nothing slides or fades, so a ticking clock stays calm |
| The page scrolls under it | The letters keep showing what is behind them, as real glass would |
| A font finishes loading | With the Optical engine, the glass takes the new letter shapes at once |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-display-text-size` | `72px` | The text size. The size classes set it. |
| `--ab-display-text-weight` | bold | The weight. Heavy weights give the glass more room to show. |
| `--ab-display-text-tracking` | -0.03em | Space between letters. |
| `--ab-display-text-color` | text color | The tint in Glass and the text color in Standard. The color classes set it. |
| `--ab-display-text-blur` | 0.05em | How much the page behind the letters is blurred. `0` makes them clear. |
| `--ab-display-text-rim`, `--ab-display-text-rim-width` | white at 60%, 0.016em | The rim of light along the edges. |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-display-text-ink`, `--ab-display-text-ink-shadow` | Unset | The display text: its letter color and letter shadow |

## Do and don't

| Do | Don't |
|---|---|
| Use it for one big thing on a screen: a time, a price, a score. | Set paragraphs or headings people read in it. |
| Keep it to a few characters. | Put glass letters over a busy, low-contrast picture where they get hard to read. |

## Accessibility

- It is ordinary text, so headings, `<time>`, and labels work as usual, and nothing extra is announced.
- Glass letters are less legible than solid ones. Keep the same information readable elsewhere when it matters, as a
  phone shows the date next to the clock.
- With reduced transparency, a request for more contrast, or forced colors, it turns into solid text.

## Direction

The text follows the reading direction like any other text. The light always comes from above.

## Standard and glass

In Standard it is solid text in its color. With `data-style="glass"`, the letters are cut out of the page behind
them, blurred, brightened, and tinted, with a rim of light. This works in Chrome, Edge, and Safari over anything behind
the text. Firefox cannot cut a backdrop to the shape of letters yet, so there the letters brighten what is behind them
instead, without the blur.

Like every glass backdrop, the letters see the page only up to the nearest ancestor with a filter, opacity, a mask, or
glass of its own. Put display text straight on a picture or a background, not inside a glass panel.

Display text is an inline block, so it is as wide as its letters, even on a heading. If you change that, make it a block,
never plain inline text: Safari would spread the glass over the whole box of the text, not only the letters.

### Letters that bend the picture (Optical)

With the Optical glass engine running and a picture marked `data-backdrop-source` behind the text, the letters become
thick, clear glass. Each stroke is a rounded piece of glass: its edges bend the picture inward, its middle shows it as
it is, and a highlight catches the top edges. This glass is clearer than the CSS glass, so the bending shows. The engine
paints this inside the text, behind the letters, so they stay real text. Nothing changes in your markup. Put the text in
a [background scene](../BACKGROUND.md) whose picture has `data-backdrop-source`:

```html
<time class="display-text display-text-xl" datetime="09:41">9:41</time>
```

The engine reads where the browser put each letter, draws the same letters again, and measures how far every pixel is
from the nearest edge. That is done again only when the text, its font, or its size changes, so a ticking clock costs one
small redraw a second. The glass is as thick as the letters are large, and a thin stroke bends the picture less than a
thick one, so the effect is strongest on large, bold letters. To change it, set `--ab-optics-bevel` and
`--ab-optics-thickness` on the display text (they default to `0.1em` and `0.15em`).

This needs WebGL 2 and a browser that cuts a backdrop to letters (Chrome, Edge, Safari). Everywhere else, over a picture
that isn't marked, and with vertical writing, the letters keep the CSS glass above.

The engine draws the letters with a canvas, which can't use every font feature. Where a font draws a letter differently
for a feature the canvas lacks, such as the `1` of some fonts with the equal-width figures display text uses, the edge
that doesn't match shows the CSS glass instead of the bent picture.
