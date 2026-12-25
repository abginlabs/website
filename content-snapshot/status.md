---
id: "status"
route: "/docs/components/status/"
title: "Status dot"
description: "Use a status dot to show whether someone is online, busy, away, or offline: beside their name in a list, or on the edge of their picture. Each status has its own shape as well as its own color, so it reads without color too."
kind: "component"
category: "Components"
group: "Feedback"
order: 90
sourcePath: "docs/components/status.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "status"
optional: true
---
# Status dot

Use a status dot to show whether someone is online, busy, away, or offline: beside their name in a list, or on the
edge of their picture. Each status has its own shape as well as its own color, so it reads without color too.

**Any screen.** The dot takes the size of the text around it.

```html
<p>Sara Ahmadi <span class="status status-online" aria-hidden="true"></span> Online</p>

<span class="indicator indicator-circle indicator-bottom">
  <span class="avatar" role="img" aria-label="Arash Karimi, busy">AK</span>
  <span class="indicator-item status status-busy" aria-hidden="true"></span>
</span>
```

[Try it in the playground](../../examples/documentation/playground.html?component=status), with the four statuses
beside their words and on avatars.

## Classes

Element: a `<span>`. Hide it with `aria-hidden="true"` beside a word that says the status, or give it `role="img"`
and `aria-label` when it stands alone. JavaScript: optional, `@abgin/ui/status`.

| Class | Meaning |
|---|---|
| `status` | Base class: a dot. Alone it means online |
| `status-online` | Online: a full green dot |
| `status-busy` | Busy: a red dot with a bar across it |
| `status-away` | Away: a yellow crescent |
| `status-offline` | Offline: a gray ring |
| `status-primary`, `status-secondary`, `status-accent`, `status-neutral`, `status-info`, `status-success`, `status-warning`, `status-error` | A color of its own: a full dot. Say what it means in words. `success` is the default |
| `status-xs`, `status-sm`, `status-md`, `status-lg`, `status-xl` | Size, by the text around it; `md` is the default |
| `status-label` | The dot and its words as one, the dot on the middle of the first line's letters. It can be a link or a button |
| `status-title`, `status-note` | The words of a label: its title, and a second line under it |
| `status-pill` | The label on a soft capsule |

On an avatar, put it in an [indicator](indicator.md) as its `indicator-item`, with `indicator-circle` and
`indicator-bottom`. The indicator puts it on the edge of the picture and rings it with the page color.

A dot can move, for what is going on now: a ping, a pulse, a bounce, a blink, or three bars. Those are the
[status motions](status-motion.md), in a file of their own.

## How it moves

| Moment | What you see |
|---|---|
| The status changes | The color flows to the new one; with `@abgin/ui/status` a ring goes out of it once |
| On an avatar, it appears | It pops in, as every item of an indicator does |

With reduced motion it appears at once and the color changes at once.

## JavaScript

Without a script the color of a dot flows to its new status. `@abgin/ui/status` adds a ring that goes out of a dot once
when its status or its color changes, so the eye catches the change; a new size or a motion is not a change. Mount it
on the document once, or let `@abgin/ui/auto` do it. It watches every `.status` on the page, now and later.

```ts
import { status } from "@abgin/ui/status";

status.mount(document);
```

To have the change read out, put `role="status"` on the label around the dot.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-status-color` | Unset: green, red, yellow, or gray by the status | The color of the dot |
| `--ab-status-hole` | The ring of the indicator, else `--ab-color-base-100` | What shows through the parts that are cut out. Set it to the color behind the dot |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws a flat dot; a style such as
Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-status-face`, `--ab-status-depth` | Unset | The dot of its own: its painted face and its shadow |
| `--ab-style-glow` | `0`; Glass sets `1` | Set by a style where things give light: the dot of its own glows in its color, as much as the number says |
| `--ab-status-squash` | `0` | How much the dot squashes as it lands and swells as it breathes: Clay and Jelly are soft |

## Do and don't

| Do | Don't |
|---|---|
| Write the status in words next to the dot, or in the name of the picture. | Let the dot be the only thing that says it. |
| Use the four statuses for what people are doing. | Use a status dot for the health of a server or a build. That is an [indicator](indicator.md) or a [badge](badge.md). |
| Set `--ab-status-hole` when the dot sits on a color other than the page. | Change the colors so two statuses look alike. |

## Accessibility

- The shape says the status as well as the color: a full dot, a dot with a bar, a crescent, and a ring. People who
  can't tell red from green can still tell busy from online.
- Beside a word, hide the dot with `aria-hidden="true"`. On a picture, put the status in the picture's name, such as
  "Arash Karimi, busy", and hide the dot.
- Alone, give it `role="img"` and a name, such as `aria-label="Away"`.
- When the status changes, change the word or the name too.
- In forced colors the dot is in the text color, with its cut-out parts in the page color, so the shapes still show.

## Direction

The bite of the away crescent is at the top start, so from right to left it is at the top right. The other shapes
are the same both ways. The dot follows the text around it.

## Standard and glass

The dot looks the same in both. On a glass bar, set `--ab-status-hole` to the color the bar shows behind the dot.

## Unsupported

Semantic colors and sizes. Each status has its own color and shape, and the dot takes the size of the text around it,
or of the indicator it sits in.
