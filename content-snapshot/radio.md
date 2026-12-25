---
id: "radio"
route: "/docs/components/radio/"
title: "Radio"
description: "Use radio buttons for one choice from a set, such as a billing interval."
kind: "component"
category: "Components"
group: "Form controls"
order: 35
sourcePath: "docs/components/radio.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "radio"
optional: false
---
# Radio

Use radio buttons for one choice from a set, such as a billing interval.

**Any screen.**

```html
<fieldset class="field">
  <legend class="field-label">Plan</legend>
  <label class="field-inline"><input class="radio" type="radio" name="plan" value="month" checked /><span class="field-label">Monthly</span></label>
  <label class="field-inline"><input class="radio" type="radio" name="plan" value="year" /><span class="field-label">Yearly</span></label>
</fieldset>
```

[Try it in the playground](../../examples/documentation/playground.html?component=radio), with every color, size, and
look, and its code for HTML, React, and Vue.

Try the [radio group in the form example](../../examples/documentation/data-entry.html#radio). The legend gives the group context and the browser handles arrow-key selection.

## Classes

Element: `<input type="radio">`. JavaScript: none.

| Class | Meaning |
|---|---|
| `radio` | Base class |
| `radio-primary`, `radio-secondary`, `radio-accent`, `radio-neutral`, `radio-info`, `radio-success`, `radio-warning`, `radio-error` | Semantic color |
| `radio-xs`, `radio-sm`, `radio-md`, `radio-lg`, `radio-xl` | Size; `md` is the default |

The default color is primary.

## How it moves

| Moment | What you see |
|---|---|
| Press | The circle gives a little (to 90%) and springs back when you let go |
| Check | The dot springs in on the `snappy` spring; clearing it is quick |
| Hover | The border darkens over 120 ms |
| Keyboard focus | The focus ring fades in and grows out from the edge |
| Disabled | Faded to `--ab-state-disabled-opacity`, nothing moves |

With reduced motion the circle doesn't move; the colors still change.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-radio-color` | primary | The fill when chosen. The color classes set it |
| `--ab-radio-content` | primary content | The dot |
| `--ab-radio-text` | the color, deep enough to see | The line when chosen |
| `--ab-radio-size` | `1.25rem` | The size of the circle. The size classes set it, from `0.875rem` to `1.75rem` |
| `--ab-radio-bg` | base 100 | The fill when not chosen |
| `--ab-radio-border` | the strong border color | The line when not chosen |
| `--ab-radio-radius` | `--ab-radius-pill` | The corners. Keep it round: a square reads as a checkbox |
| `--ab-radio-target` | `24px`, `44px` for a finger | The size that reacts to a press. It reaches past the circle without making it look bigger |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-radio-before-depth`, `--ab-radio-before-face`, `--ab-radio-before-ink`, `--ab-radio-before-motion`, `--ab-radio-before-scale` | Unset | Its ::before part: its shadow, painted face, letter color, motion and scale |
| `--ab-radio-depth`, `--ab-radio-face`, `--ab-radio-motion`, `--ab-radio-origin`, `--ab-radio-scale`, `--ab-radio-translate` | Unset | The radio: its shadow, painted face, motion, transform origin, scale and shift |

## Do and don't

| Do | Don't |
|---|---|
| Use radios for two to six options where people pick one, all in sight. | Use a radio for one on-or-off choice. A [checkbox](checkbox.md) or a [toggle](toggle.md) fits that. |
| Put them in a `fieldset` whose `legend` asks the question. | Use radios for a long list. A [select](select.md) is shorter. |
| Check a sensible default when there is one. | Make a radio square. People read that as a checkbox. |

## Accessibility

- Give radios in a group the same `name` and each option its own label. Use `<fieldset>` and `<legend>` for a group
  label.
- The browser manages the group’s Tab stop and arrow-key navigation. The pointer target is at least 24 px, or 44 px for
  coarse pointers.
- In forced colors, the browser draws a native radio button.

## Direction

The check mark is symmetric. The browser handles which arrow key advances the selection.

## Standard and glass

Like a [checkbox](checkbox.md), a radio button uses CSS glass material in every quality.

## Unsupported

Variants and shapes.
