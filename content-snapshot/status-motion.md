---
id: "status-motion"
route: "/docs/components/status-motion/"
title: "Status motions"
description: "A status dot that moves, for what is going on right now: a speaker on stage, a call in progress, a feed that is live. A ring goes out of it, it breathes, it hops, it dims, or it turns into three bars that rise and fall."
kind: "component"
category: "Components"
group: "Feedback"
order: 91
sourcePath: "docs/components/status-motion.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "status-motion"
optional: true
---
# Status motions

A [status dot](status.md) that moves, for what is going on right now: a speaker on stage, a call in progress, a feed
that is live. A ring goes out of it, it breathes, it hops, it dims, or it turns into three bars that rise and fall.

**Any screen.**

```html
<span class="status-label">
  <span class="status status-error status-ping" aria-hidden="true"></span>
  <span>On stage now</span>
</span>
```

[Try it in the playground](../../examples/documentation/playground.html?component=status-motion), with its code for
HTML, React, and Vue.

Import `@abgin/css/components/status-motion.css` next to `status.css`.

## Classes

Element: the `<span class="status">` of a status dot. JavaScript: none.

| Class | Meaning |
|---|---|
| `status-ping` | A ring goes out of the dot and fades, again and again |
| `status-pulse` | The dot breathes: a little bigger and lighter, and back |
| `status-bounce` | The dot hops and lands |
| `status-blink` | The dot dims and comes back, slowly |
| `status-live` | Three bars in its color that rise and fall, as a sound does |

They take the dot's status, color and size: `status-online status-pulse`, `status-error status-ping status-lg`.

## How it moves

| Moment | What you see |
|---|---|
| Ping | A ring goes out and fades every 1.6 s |
| Pulse | It grows a little and fades a little, and back, every 2 s |
| Bounce | It hops up by half its size and lands every 1.2 s; in Clay and Jelly it squashes as it lands |
| Blink | It dims to a third and comes back every 2.4 s, far below three flashes a second |
| Live | Its three bars rise and fall, each to its own height |

Only transform and opacity change. With reduced motion nothing moves, and each stands still in a look of its own: a
soft halo, a still dot, three still bars.

## Do and don't

| Do | Don't |
|---|---|
| Move one dot on a screen, for the one thing that is happening now. | Move every dot in a list: nothing stands out any more. |
| Say what the motion means in words, such as "On stage now". | Leave the motion to say it alone. |

## Accessibility

- The motion adds nothing to what is read out: say what is going on in the words next to the dot or in its name.
- A blink stays far below three flashes a second.
- In forced colors the bars of live are drawn in the color of text.

## Direction

The motions look the same in both directions.

## Standard and glass

They move the dot of every style, in its own material: in Glass it glows as it pings, and in Clay and Jelly it squashes.

## Unsupported

Their own colors, sizes, and shapes: they come from the status dot.
