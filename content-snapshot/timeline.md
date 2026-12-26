---
id: "timeline"
route: "/docs/components/timeline/"
title: "Timeline"
description: "Use a timeline to show what happened, and when, in order: the history of an order, a release, or an account. Each event is a dot on a line, with its time, its name, and a few words about it."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 66
sourcePath: "docs/components/timeline.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "timeline"
optional: true
---
# Timeline

Use a timeline to show what happened, and when, in order: the history of an order, a release, or an account. Each
event is a dot on a line, with its time, its name, and a few words about it.

**Any screen.** The dots and the line take a narrow column on the start side, and the text wraps beside them, so a
timeline reads the same on a phone and on a wide screen.

```html
<ol class="timeline">
  <li>
    <time datetime="2026-07-02">July 2</time>
    <strong>Preview shared</strong>
    <p>The whole team can open it.</p>
  </li>
  <li aria-current="time">
    <time datetime="2026-07-03">July 3</time>
    <strong>In review</strong>
  </li>
  <li>
    <time datetime="2026-07-08">July 8</time>
    <strong>Publish</strong>
  </li>
</ol>
```

[Try it in the playground](../../examples/documentation/playground.html?component=timeline), with every color and
size, and its code for HTML, React, and Vue.

The [reading example](../../examples/documentation/reading.html#timeline) shows the history of a release, with an icon
for the checks that passed.

## Classes

Element: an `<ol>`, with a `<time>` in each item. JavaScript: none.

| Class | Meaning |
|---|---|
| `timeline` | Base class. Each item is an event |
| `timeline-icon` | An icon in an event, in place of its dot |
| `timeline-primary`, `timeline-secondary`, `timeline-accent`, `timeline-neutral`, `timeline-info`, `timeline-success`, `timeline-warning`, `timeline-error` | The color of the dots. On the list it colors every event; on one item, only that one. Gray is the default |
| `timeline-xs`, `timeline-sm`, `timeline-md`, `timeline-lg`, `timeline-xl` | Size of the text and the dots; `md` is the default, with 12 px dots |

## Inside an event

There are no classes inside, except for an icon. The parts come from the elements:

- **`<time>`** is when it happened, small and gray. It shows first, wherever you put it. Give it a `datetime`, so the
  date is clear to software too.
- **`<strong>`**, or a heading such as `<h3>`, is the name of the event. A heading keeps the size of the text around
  it, so use whichever level fits the page.
- **`<p>`** is a few quiet words about it.
- **`<span class="timeline-icon">`** holds an icon, such as a check for checks that passed. It takes the place of the
  dot, on a soft circle of the event's color. Mark it `aria-hidden="true"`, and say the same thing in words.

## Now and later

Put `aria-current="time"` on the event that is happening now. Its dot gets a soft ring. The events after it are still
to come: their dots are hollow, and the line to them is dashed. Move the attribute to move along. Without it, every
event is in the past.

## How it moves

| Moment | What you see |
|---|---|
| Change | A dot shows its new look at once. Nothing moves |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-timeline-color` | gray | The color of the dots and icons |
| `--ab-timeline-track` | `--ab-connector-color` | The line between events |
| `--ab-timeline-dot` | `0.75rem` | The size of a dot |
| `--ab-timeline-icon` | `1.75rem` | The size of an icon's circle, and the width of the column the dots sit in |
| `--ab-timeline-line` | `--ab-connector-width` (2px) | The thickness of the line, and of the edge of a hollow dot |
| `--ab-timeline-gap` | `--ab-gap-group` (16px) | The space between events |
| `--ab-timeline-font-size` | `--ab-text-md` | The size of the text |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-timeline-icon-depth`, `--ab-timeline-icon-face`, `--ab-timeline-icon-fill` | Unset | The icon: its shadow, painted face and fill color |
| `--ab-timeline-step-before-depth`, `--ab-timeline-step-before-edge`, `--ab-timeline-step-before-face`, `--ab-timeline-step-before-fill` | Unset | The ::before part of the step: its shadow, outline, painted face and fill color |

## Do and don't

| Do | Don't |
|---|---|
| Put the events in the order they happened, oldest or newest first, and keep that order. | Mix the order, or skip the dates. |
| Use a color for the few events that matter, such as a failed check. | Color every event differently. |
| Use [steps](steps.md) for a task that someone moves through. | Use a timeline to show the steps of a form. |

## Accessibility

- A screen reader says "list, 4 items" and reads each event in turn: the time, the name, and the words about it.
- Name the list when the page has more than one, with `aria-labelledby` pointing at its heading.
- A screen reader says "current time" on the event with `aria-current="time"`. Say "next" or "planned" in words for the
  events to come, too: hollow dots alone don't say it.
- Don't show what an event means by its color alone, such as red for a failure. Say it in the name.
- In forced colors, the dots and the line take the text color, and now takes the highlight.

## Direction

Right to left, the dots and the line are on the right, and the text sits to the left of them.

## Standard and glass

A timeline looks the same in both appearances. It is content, not glass.

## Disabled

A timeline has no disabled look. It shows events in order and has nothing to press.

## Unsupported

Variants and shapes. A timeline always runs down the page; for a few parts side by side, use [steps](steps.md).

## Limits

Each event is one block of text beside its dot. For content that needs more room, such as a photo, put it inside the
event: it lines up with the text.
