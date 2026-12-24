---
id: "rating"
route: "/docs/components/rating/"
title: "Rating"
description: "Use a rating to ask how many stars something deserves, or to show the score it already has, like the stars under an app in the App Store. Picking is a row of radio buttons; showing is a <meter>."
kind: "component"
category: "Components"
group: "Form controls"
order: 37
sourcePath: "docs/components/rating.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "rating"
optional: true
---
# Rating

Use a rating to ask how many stars something deserves, or to show the score it already has, like the stars under an
app in the App Store. Picking is a row of radio buttons; showing is a `<meter>`.

**Any screen.** The stars are as wide as a finger needs on a phone, and light up under the pointer on a computer.

```html
<fieldset class="rating">
  <legend>How was your stay?</legend>
  <input type="radio" name="stay" value="1" aria-label="1 star" />
  <input type="radio" name="stay" value="2" aria-label="2 stars" />
  <input type="radio" name="stay" value="3" aria-label="3 stars" />
  <input type="radio" name="stay" value="4" aria-label="4 stars" />
  <input type="radio" name="stay" value="5" aria-label="5 stars" />
</fieldset>

<meter class="rating" value="4.5" max="5" aria-label="Average rating">4.5 out of 5</meter> 4.5 · 1,204 reviews
```

[Try it in the playground](../../examples/documentation/playground.html?component=rating), with every color and size,
and its code for HTML, React, and Vue.

The [data entry example](../../examples/documentation/data-entry.html#rating) asks how helpful a review was, and the
[landing page](../../examples/documentation/landing.html#stories) shows an average score.

## Classes

Element: a `<fieldset>` of radio buttons, one per star, or a `<meter>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `rating` | Base class. On a `<fieldset>`, its radio buttons become stars; on a `<meter>`, the meter becomes a row of stars |
| `rating-primary`, `rating-secondary`, `rating-accent`, `rating-neutral`, `rating-info`, `rating-success`, `rating-warning`, `rating-error` | The color of a filled star; `warning`, a gold, is the default |
| `rating-xs`, `rating-sm`, `rating-md`, `rating-lg`, `rating-xl` | Size; `md` is the default, with 24 px stars |

## Picking and showing

- **To pick.** Put the radio buttons in the order of their value, 1 first, all with the same `name`. The chosen star
  and every star before it fill. A form sends the value like any radio group, so it works without a script. Leave all
  of them unchecked until someone picks. A radio group can't go back to no choice, so add a "Clear" button if people
  need that.
- **To show.** A `<meter>` with `max="5"` fills part of a star for a score such as 4.5. Write the number next to it
  too, since most people read "4.5" faster than half a star. For another number of stars, such as 10, set
  `--ab-rating-count` to the same number as `max`.

## How it moves

| Moment | What you see |
|---|---|
| Hover | With a mouse, the stars up to the pointer light up before the click, fast (`--ab-duration-fast`) |
| Press | The star squeezes to 88% and springs back (`snappy` spring) |
| Change | The stars fill or empty, fast |
| Keyboard focus | The focus ring appears around the star |

With reduced motion the stars still fill, but they don't squeeze.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-rating-color` | warning | The fill of a chosen star |
| `--ab-rating-rim` | the color, a little deeper | The edge of a chosen star. It keeps a light gold visible on a white page |
| `--ab-rating-empty` | `--ab-color-border-strong` | The outline of an empty star, and the gray of the empty part of a score |
| `--ab-rating-star` | `1.5rem` | The size of a star |
| `--ab-rating-gap` | `0.25rem` | The space between stars. A star reacts to a press across its share of the gap too |
| `--ab-rating-target` | `24px`, `44px` for a finger | The least height that reacts to a press |
| `--ab-rating-count` | `5` | How many stars a meter shows. Match it to the meter's `max` |
| `--ab-rating-shape` | a rounded star | The shape, as an image used as a mask. A heart works too |
| `--ab-rating-outline` | the star's outline | The outline of an empty star, as an image used as a mask |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-rating-input-filter` | Unset | The input: its filter |

## Do and don't

| Do | Don't |
|---|---|
| Name each star by its value: "4 stars". | Leave the stars without names. A screen reader would say "radio button" five times. |
| Write the score as a number beside a meter. | Ask for half stars. People pick whole ones; show halves only in an average. |
| Use five stars, the scale everyone knows. | Use stars for a choice that isn't better or worse, such as a size. That is a [segmented control](segmented.md). |

## Accessibility

- The `<legend>` names the question, and each radio button's `aria-label` its value. A screen reader says "3 stars,
  radio button, 3 of 5, How was your stay?". The legend can be visually hidden when a heading already asks.
- The arrow keys move along the stars and choose; Tab leaves the row.
- A meter is read with its name and value, such as "Average rating, 4.5". Give it a name with `aria-label`, since the
  text inside a `<meter>` only shows where meters aren't supported.
- Chosen is not shown by color alone: an empty star is an outline, a chosen one is filled. A chosen star has a deeper
  rim, so a light gold keeps 3:1 against a white page.
- The stars react to a press 44 px tall on a touch screen. In forced colors the system draws plain radio buttons, so
  the choice stays visible.

## Direction

Right to left, the first star is on the right and the stars fill toward the left. A meter fills from the right too.

## Standard and glass

A rating looks the same in both appearances. The stars are content, not glass, so they stay crisp on a glass sheet or
card.

## Disabled

Put `disabled` on the `<fieldset>` to turn off the whole row, or on one radio button. A disabled rating fades and
stops answering the pointer and the keyboard.

## Unsupported

Variants and shapes. Use `--ab-rating-shape` and `--ab-rating-outline` for another symbol.

## Limits

A score in a meter fills each star by width, not by area. A star filled to 20% shows only its tip, so it looks a
little emptier than its number. The number beside it tells the rest.
