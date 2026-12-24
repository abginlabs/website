---
id: "steps"
route: "/docs/components/steps/"
title: "Steps"
description: "Use steps to show where someone is in a task of a few parts, such as a checkout or the setup of an account: Cart, Shipping, Payment, Review. The current step stands out, the ones before it show a check, and the ones to come wait in gray."
kind: "component"
category: "Components"
group: "Navigation"
order: 77
sourcePath: "docs/components/steps.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "steps"
optional: true
---
# Steps

Use steps to show where someone is in a task of a few parts, such as a checkout or the setup of an account: Cart,
Shipping, Payment, Review. The current step stands out, the ones before it show a check, and the ones to come wait in
gray.

**Any screen.** Side by side, four steps with one-word names fit a phone. For longer names, or more steps, stack them
with `steps-vertical`.

```html
<ol class="steps" aria-label="Checkout">
  <li>Cart</li>
  <li>Shipping</li>
  <li aria-current="step">Payment</li>
  <li>Review</li>
</ol>
```

[Try it in the playground](../../examples/documentation/playground.html?component=steps), with every color and size,
and its code for HTML, React, and Vue.

The [navigation example](../../examples/documentation/navigation.html#steps) moves through the steps of publishing a
release with Back and Next.

## Classes

Element: an `<ol>`, with `aria-current="step"` on the current item. JavaScript: none.

| Class | Meaning |
|---|---|
| `steps` | Base class. Each item is a step, numbered in order |
| `steps-primary`, `steps-secondary`, `steps-accent`, `steps-neutral`, `steps-info`, `steps-success`, `steps-warning`, `steps-error` | The color of the current and done steps; `primary` is the default |
| `steps-xs`, `steps-sm`, `steps-md`, `steps-lg`, `steps-xl` | Size; `md` is the default, with 28 px circles |
| `steps-vertical` | Stacks the steps, with the name beside each circle and the line going down |

## Where you are

Put `aria-current="step"` on the current step, and nothing else. Every step before it counts as done: its number turns
into a check, and the line to the next step fills with the color. Move the attribute to move along. Without it, every
step waits in gray.

- **A note under the name.** Add a `<small>`, such as "2 minutes" or an arrival date.
- **Steps you can go back to.** Put a link in a step, `<li><a href="#cart">Cart</a></li>`. The whole step answers the
  click, circle included.

## How it moves

| Moment | What you see |
|---|---|
| Change | The circles and the line fade to their new colors (`--ab-duration-normal`) |
| Press | The circle of a step with a link squeezes a little and springs back (`snappy` spring) |
| Keyboard focus | The focus ring appears around the name of a step with a link |

With reduced motion the colors change at once, and nothing squeezes.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-steps-color` | primary | The circles of the current and done steps, and the lines between done steps |
| `--ab-steps-content` | primary content | The number in the current circle |
| `--ab-steps-track` | `--ab-connector-color` | The lines of the steps to come |
| `--ab-steps-marker` | `1.75rem` | The size of a circle |
| `--ab-steps-line` | `--ab-connector-width` (2px) | The thickness of the circles' edge and of the lines |
| `--ab-steps-gap` | `--ab-gap-tight` (6px) | The space between a circle and its line |
| `--ab-steps-font-size` | `--ab-control-text-md` | The size of the names |
| `--ab-steps-check` | the shared check | The mark of a done step, as an image used as a mask |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-steps-step-before-depth`, `--ab-steps-step-before-edge`, `--ab-steps-step-before-face` | Unset | The ::before part of the step: its shadow, outline and painted face |

## Do and don't

| Do | Don't |
|---|---|
| Use three to five steps with short names, one word if you can. | Show ten steps. Group them, or show "Step 3 of 10" instead. |
| Keep the steps in view on every page of the task. | Use steps for pages people can visit in any order. That is [tabs](tabs.md). |
| Let people go back to a done step with a link. | Link a step that isn't ready yet. |

## Accessibility

- Name the list with `aria-label`, such as "Checkout". A screen reader says "list, Checkout, 4 items", and "current
  step" on the current one.
- A screen reader doesn't see the checks. To say that a step is done, add text such as
  `<span class="visually-hidden">done</span>` inside it.
- Say the change in a `role="status"` message when the step changes without a new page, such as "Step 3 of 4,
  Payment".
- Done and current are not shown by color alone: done steps have a check, the current step has a ring and a bold name.
  In forced colors both take the highlight color.

## Direction

Right to left, the first step is on the right and the steps go toward the left. Stacked steps keep the circles on the
right.

## Standard and glass

Steps look the same in both appearances. They are content, not glass.

## Disabled

Steps have no disabled look. A step people can't open yet is plain text instead of a link.

## Unsupported

Variants and shapes.

## Limits

Side by side, every step gets the same width, so a long name wraps onto more lines. Past five steps on a phone, the
names get cramped; use `steps-vertical` there.
