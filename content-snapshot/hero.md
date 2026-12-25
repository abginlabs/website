---
id: "hero"
route: "/docs/components/hero/"
title: "Hero"
description: "Use a hero for the big opening section of a page: a title that says what this is, a line or two about it, the one or two buttons that matter most, and a picture."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 57
sourcePath: "docs/components/hero.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "hero"
optional: true
---
# Hero

Use a hero for the big opening section of a page: a title that says what this is, a line or two about it, the one or
two buttons that matter most, and a picture.

**Any screen.** The text and the picture sit side by side when there is room and one above the other on a phone, with
no breakpoint to set.

```html
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-content">
    <h1 class="hero-title" id="hero-title">Notes your whole team can actually find.</h1>
    <p class="hero-lead">Meeting notes, plans and decisions in one calm place.</p>
    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="/start">Start free</a>
      <a class="btn btn-lg" href="#how">See how it works</a>
    </div>
  </div>
  <img class="hero-media" src="app.png" alt="The notes app with four shared notes" width="640" height="480" />
</section>
```

[Try it in the playground](../../examples/documentation/playground.html?component=hero), with every size and option,
and its code for HTML, React, and Vue.

The [landing starter](../../examples/documentation/landing.html#hero) opens with a hero: its promise on one side and a
picture of the app, made of a card, on the other.

## Classes

Element: a `<section>` or a `<header>` that holds a heading. JavaScript: none.

| Class | Meaning |
|---|---|
| `hero` | Base class. The text and the picture side by side, wrapping to one above the other when there isn't room |
| `hero-content` | A part: the column of text and buttons |
| `hero-title` | A part: the big title, usually the page's `<h1>` |
| `hero-lead` | A part: the line or two under the title, in a softer color and a comfortable width |
| `hero-actions` | A part: the row of buttons. It wraps on small screens |
| `hero-media` | A part: the picture. An `<img>`, `<picture>`, `<video>`, or `<svg>`, or any element such as a card |
| `hero-center` | Everything on one centered column, with the picture under the text |
| `hero-cover` | The picture fills the section and the text sits on it, with a shade behind the words |
| `hero-xs`, `hero-sm`, `hero-md`, `hero-lg`, `hero-xl` | The size of the title and the room above and below; `md` is the default |

## Three kinds of hero

- **Side by side**, `hero`: a product page or an app's home. The text comes first in the markup, so it is on the
  start side and above the picture on a phone. Anything can be the picture: a screenshot, a short video, or a card that
  shows the app.
- **Centered**, `hero hero-center`: a short promise with no picture, or a wide screenshot under the text.
- **Cover**, `hero hero-cover`: a photo that sets the mood, such as a place to stay. The text sits at the bottom, on a
  shade that darkens toward it. Add `hero-center` to put the text in the middle instead.

## How it moves

| Moment | What you see |
|---|---|
| The page opens | Nothing moves. The hero is the first thing people see, so it is there at once |
| You scroll past a cover | The picture moves a little slower than the text, as if it were further away. Not with reduced motion |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-hero-title-size` | `clamp(2.25rem, 1.75rem + 2.5vi, 3.75rem)` | The size of the title. It grows with the width of the screen |
| `--ab-hero-title-tracking` | `-0.025em` | The space between the letters of the title. Big text looks better a little tighter |
| `--ab-hero-lead-size` | `--ab-text-lg` | The size of the lead |
| `--ab-hero-measure` | `34rem` | The widest the lead gets, so its lines stay easy to read |
| `--ab-hero-padding` | `--ab-gap-page` (64px) | The room above the hero. The room below is a quarter more, and in a cover the same |
| `--ab-hero-gap` | `--ab-gap-section` (32px) | The space between the text and the picture |
| `--ab-hero-content-gap` | `--ab-gap-group` (16px) | The space between the title and the lead. The buttons stand twice as far below them |
| `--ab-hero-content-basis` | `24rem` | How wide the text wants to be. With the picture's width, it decides when they wrap |
| `--ab-hero-media-basis` | `20rem` | How wide the picture wants to be |
| `--ab-hero-center-measure` | `46rem` | The widest the text gets in a centered hero |
| `--ab-hero-radius` | `--ab-radius-container` | The corners of the picture, and of a cover |
| `--ab-hero-cover-height` | `min(80dvb, 42rem)` | The least height of a cover |
| `--ab-hero-cover-padding` | `--ab-space` × 6 | The room at the sides of a cover |
| `--ab-hero-cover-ink` | near white | The color of the text on a cover |
| `--ab-hero-scrim` | a black gradient, darkest at the bottom | The shade between a cover's picture and its text |
| `--ab-hero-drift` | `18%` | How far a cover's picture lags behind as you scroll past |

A cover that runs from edge to edge of the screen:

```css
.trip-hero {
  --ab-hero-radius: 0;
  --ab-hero-cover-height: 100dvb;
}
```

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-hero-media-depth` | Unset | The media: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Keep one main button, `btn-primary`, and at most one quiet one beside it. | Fill the hero with four buttons of the same weight. |
| Give the picture a real `alt` that says what it shows, or `alt=""` if it is only decoration. | Put words that matter inside the picture, where screen readers and translation can't reach them. |
| Pick a cover photo with a quiet area where the text goes. | Lay text over a busy photo and hope the shade is enough. |

## Accessibility

- Name the section by its title: `aria-labelledby` on the hero, pointing at the `hero-title`. Use the page's only `<h1>`
  for the title when the hero opens the page.
- The text comes before the picture in the markup, so screen readers and the Tab key reach the title and buttons first.
- A cover's text is near white on a shade that is darkest behind it. The shade is made for most photos, but a very
  bright one can still need a darker `--ab-hero-scrim`. Check the contrast with your own picture.
- In Windows high contrast, a cover lays a plain backdrop of the system's colors under the text.

## Direction

Right to left, the text is on the right and the picture on the left, and the buttons run from the right. Nothing else
changes.

## Standard and glass

A hero looks the same in both appearances. It draws nothing of its own; the buttons in it take the glass look.

## Disabled

A hero has no disabled look. It only lays out what is inside it, and each button keeps its own disabled look.

## Unsupported

Colors, variants, and shapes. The hero takes the page's colors, and the buttons and badges in it keep their own.

## Limits

- The text and the picture wrap as a whole, from side by side to one above the other. To change where that happens,
  change `--ab-hero-content-basis` and `--ab-hero-media-basis`.
- The picture of a cover moves as you scroll only in browsers with scroll-driven animations (Chrome, Edge, and Safari
  26). Elsewhere it stays still.
- A video in a cover plays only if you give it `autoplay muted loop playsinline`. Give people a way to pause it.
