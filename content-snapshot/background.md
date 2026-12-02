---
id: "background"
route: "/docs/glass/background/"
title: "Background"
description: "Use Background to place decorative artwork behind ordinary content. Add the optional stylesheet alongside your Abgin styles."
kind: "guide"
category: "Glass and rendering"
order: 37
sourcePath: "docs/BACKGROUND.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
---
# Background

Use Background to place decorative artwork behind ordinary content. Add the optional stylesheet alongside your Abgin styles.

```js
import "@abgin/css/standard.css";
import "@abgin/css/background.css";
```

With selective imports, start with `@abgin/css/layers.css`, `@abgin/css/tokens.css`, and `@abgin/css/base.css`. The standalone package exports
`abgin/background.css`. Load `css/background.css` when serving files from the copied distribution. The stylesheet works
without JavaScript and stays outside the default bundles, class selection, and Tailwind's automatic output.
In a Tailwind entry stylesheet, add `@import "@abgin/css/background.css";` with the other CSS imports.
For prefixed builds, apply the same class prefix to this stylesheet. The custom property names stay the same.

## Scene markup

```html
<section class="background welcome">
  <div class="background-content">
    <h2>Getting started</h2>
    <p>Choose a theme and add your first component.</p>
  </div>
</section>
```

| Class | Apply it to |
| --- | --- |
| `background` | The scene. The surrounding layout determines its size. |
| `background-content` | A normal-flow wrapper for the foreground, including navigation and controls. |
| `background-media` | A decorative `img` or `picture` that is a direct child of the scene. |
| `background-cover` | The scene, to fill the media box and crop the excess. Cover is the default. |
| `background-contain` | The scene, to fit the whole image in its media box. Areas it does not fill show the lower layers. |
| `background-viewport` | The scene, when its decoration should follow the viewport. See the placement contract below. |

Choose one fit modifier for a scene. Give scenes their padding, height, and alignment in application CSS as needed.
Keep the foreground within `background-content` so it paints over the decoration.

## Color, CSS artwork, and overlays

The scene paints its fallback color first, then its CSS artwork, optional image media, tint, scrim, and foreground.
Tint and scrim leave the foreground's opacity and interaction intact.

| Custom property | Accepted value | Default |
| --- | --- | --- |
| `--ab-background-color` | A CSS color | The scoped `--ab-color-base-100`, with `Canvas` when the token is unavailable |
| `--ab-background-image` | CSS background-image values, such as gradients, patterns, or a decorative URL | `none` |
| `--ab-background-position` | A single CSS position shared by the artwork and media | `center` |
| `--ab-background-tint` | A CSS color | Transparent |
| `--ab-background-scrim` | A CSS background value, such as a color or gradient | `none` |

```css
.welcome {
  --ab-background-color: var(--ab-color-base-100);
  --ab-background-image: linear-gradient(135deg, var(--ab-color-base-200), transparent);
  --ab-background-scrim: linear-gradient(90deg, var(--ab-color-base-100), transparent);
}
```

Use native linear, radial, conic, or repeating gradients. CSS artwork uses its native size and paints once by default.
For a tiled image, set `background-size` and `background-repeat` on the scene. Use `background-position` directly
to position several CSS artwork layers independently. A CSS URL provides browser-painted art.
Use visible image markup when the browser should choose among responsive sources. Set Background properties on each
scene. A nested scene starts with its own defaults and resolves the fallback token from its nearest theme scope.

## Image placement

```html
<section class="background background-cover">
  <picture class="background-media">
    <source media="(min-width: 60rem)" srcset="/images/wide.webp" />
    <img src="/images/compact.webp" alt="" />
  </picture>
  <div class="background-content">
    <h2>Explore the interface</h2>
  </div>
</section>
```

For one image use `<img class="background-media" src="/images/compact.webp" alt="" />` as the direct child.
For responsive images use browser-native `picture`, `source`, `srcset`, and `sizes`. The browser selects and paints
the active image. The fit modifiers apply to the actual image in either markup. Set a focal point such as `72% 38%`
with `--ab-background-position`. Physical percentages refer to the same image coordinates in LTR and RTL.
Pending, blocked, and failed requests expose the lower artwork and color layers.
Browsers can still paint their native broken-image indicator over those layers.

## Placement and stacking

Media follows the scene by default. Use `background-viewport` to fix CSS artwork to the viewport in browsers that
support fixed background painting. For fixed media clipped to a scene, use `picture.background-media` with its image
child. Where the browser supports the picture clip, the image is viewport-sized and the visible paint is clipped to the
picture's rectangular bounds. In other browsers, the picture follows the scene.

A direct viewport `img.background-media` fills its fixed containing block. Use that form for a viewport-spanning page
shell, and use a picture for a bounded or nested viewport scene. An application transform, filter, or other containing
block can anchor fixed media to an ancestor. Keep those ancestors out of layouts that require anchoring to the window.
[CSS containing blocks](https://www.w3.org/TR/css-position-3/#def-cb)

Each nested or adjacent scene has its own decorative stack. Keep foreground overflow available for focus
indicators and nonmodal content. The local stacking context also keeps an ordinary positioned overlay inside
its scene's stacking order. Dialogs opened with `showModal()` and native popovers can still enter the top layer.

## Accessibility

Use empty alternative text for decorative media. Keep essential images with meaningful alternatives in the foreground.
Check foreground text and focus contrast across the chosen image, the tint or scrim, and the fallback color.
Forced colors and print suppress decorative artwork and retain readable content.

## Using the image with optical Glass

In the [runnable Navbar example](../examples/documentation/optical.html#background), switch from Standard to
CSS Glass, then enable the renderer. Adding a scrim changes the rendering path to CSS Glass. Removing it lets the
engine resume optical drawing when the image and bar qualify again.

Keep the same scene in Standard, CSS Glass, and optical Glass. Add `data-backdrop-source` to the visible
`img.background-media` or to its `picture.background-media` wrapper. Declare the picture once and let the browser
choose its image. With an `ab-` build, use `ab-background-media` and `data-ab-backdrop-source`.

```html
<section class="background background-cover">
  <picture class="background-media" data-backdrop-source>
    <source media="(min-width: 60rem)" srcset="/images/landscape-wide.jpg" />
    <img src="/images/landscape-compact.jpg" alt="" />
  </picture>
  <div class="background-content">
    <h2>Explore the workshop</h2>
    <button class="btn btn-primary" type="button">Get started</button>
  </div>
</section>
```

For a single asset, replace the picture with
`<img class="background-media" data-backdrop-source src="/images/landscape.jpg" alt="" />`.
The declaration has an effect only with the [opt-in Glass runtime](INSTALLATION.md#5-glass).
The renderer shares a texture for surfaces over the same declared image and measures the image's actual
cover crop or contain rectangle. The physical focal position follows the visible image in LTR and RTL.

| Scene | Rendering path |
| --- | --- |
| Local cover with one opaque static image and clear foreground wrappers | Optical when the visible image covers the whole surface and the backend is available |
| Local contain | Optical inside the fitted image. A surface crossing a gutter keeps CSS Glass. |
| Adjacent or nested scenes | Optical when the nearest scene supplies one eligible image and its paint is unambiguous. |
| Local image and surface that scroll together | Optical when a supported rectangular clip and a shared scroll anchor preserve alignment. |
| Group members over Background | Eligible members can use individual optical layers. Shared optical merging is unavailable. |
| Scene and controls in the same observed shadow root | Optical under the same local scene conditions. Slotted paint and cross-root ownership use CSS Glass. |
| Viewport media, fixed or sticky foreground controls, and independent scroll anchors | CSS Glass |
| Any visible tint, scrim, transparent media, filter, mask, or intervening paint | CSS Glass |
| CSS gradients, patterns, and URL artwork with no declared image | CSS Glass |
| Pending, failed, tainted, or unverified image | CSS Glass |
| Standard, quality `lite`, and accessibility preference fallbacks | Standard or CSS material according to the active appearance and preference |

An eligible opaque image covers any CSS artwork beneath it in the sampled area.
Use a correctly served, nonanimated JPEG, PNG, or BMP with a matching URL extension or data URL media type. The
renderer checks the decoded pixels for opacity and bounds this check to 4,194,304 image pixels. Larger images and
other formats can still display with CSS Glass. Cross-origin images need `crossorigin="anonymous"` on the actual
`img` and a server response that authorizes that origin. This applies to responsive alternatives and redirects. An
image may display normally even when the browser denies pixel access.

Glass removes an outdated layer while the browser changes or reloads an image. A ready replacement can restore the
layer. Fit, focal position, theme, and decoration changes made through markup or inline style are measured again
without duplicating the image. If a foreground markup change adds tint or scrim to the scene, affected surfaces use
CSS Glass and return to optical Glass when eligible again. Call `controller.refresh(scene)` after a CSSOM edit or
another application-driven paint change the browser does not report. When paint ownership remains uncertain, the
components keep CSS Glass.
This includes foreground trees large enough to exceed the renderer's bounded scene check.
