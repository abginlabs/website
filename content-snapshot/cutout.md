---
id: "cutout"
route: "/docs/components/cutout/"
title: "Image shapes"
description: "Use an image shape to cut a picture to a shape: a circle for a profile, a squircle like an app icon, a hexagon for a badge of honor, an arch for a product photo. The class goes on the picture itself."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 60
sourcePath: "docs/components/cutout.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "cutout"
optional: true
---
# Image shapes

Use an image shape to cut a picture to a shape: a circle for a profile, a squircle like an app icon, a hexagon for a
badge of honor, an arch for a product photo. The class goes on the picture itself.

**Any screen.** The picture keeps the width you give it, and the shape sets its height.

```html
<img class="cutout cutout-hexagon" src="team/sara.jpg" alt="Sara Ahmadi" width="96" />
<img class="cutout cutout-arch" src="shop/vase.jpg" alt="A blue glass vase" width="180" />
```

[Try it in the playground](../../examples/documentation/playground.html?component=cutout), with the same picture in
every shape.

## Classes

Element: the picture itself: an `<img>`, a `<video>`, a `<canvas>`, an `<svg>`, or an element with a background
picture. JavaScript: none.

| Class | Meaning |
|---|---|
| `cutout` | Base class. The picture fills its shape, cut off at the sides where it must (`object-fit: cover`) |
| `cutout-circle` | A circle |
| `cutout-squircle` | The rounded square of app icons, with smooth corners |
| `cutout-hexagon` | A hexagon, a point at the top |
| `cutout-diamond` | A square standing on a point |
| `cutout-flower` | A round flower with eight petals |
| `cutout-blob` | A soft, uneven round shape |
| `cutout-arch` | A doorway: round at the top, small corners at the foot, three wide to four tall |

All shapes but the arch are as tall as they are wide. The picture is never wider than its container.

## How it moves

| Moment | What you see |
|---|---|
| Any time | Nothing moves: the shape is fixed |

## Do and don't

| Do | Don't |
|---|---|
| Choose a picture whose subject sits in the middle. The shape cuts the corners. | Cut a picture with words or a logo in it. The shape can cut them off. |
| Use one shape for one kind of thing on a page, such as circles for people. | Mix many shapes in one row of the same kind of thing. |
| Give the picture an `alt` that says what it shows. | Use a shape to say something, such as a hexagon for "verified", without words. |

## Accessibility

- The shape changes nothing for a screen reader: the picture keeps its `alt`. A picture only for decoration gets
  `alt=""`.
- A picture in a link or a button keeps a whole focus ring: the ring goes around the link or the button, and the
  shape doesn't cut it.

## Direction

The shapes are the same from right to left. The arch keeps its round side up.

## Standard and glass

A picture is content, so every style shows it as it is: no glass, no shadow, and no face of its own.

## Unsupported

Colors and sizes. A picture keeps its own colors. It keeps the width you give it, and the shape sets its height.

## Limits

The shapes other than the circle and the arch are drawn with a mask or a clip, which also cuts a shadow or an outline
you put on the picture. Put those on a wrapper instead.
