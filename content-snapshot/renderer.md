---
id: "renderer"
route: "/docs/glass/renderer/"
title: "Optical renderer"
description: "The optional optical renderer for CSS Glass. It applies WebGL 2 refraction, magnification, and edge lighting over eligible image, video, and canvas sources. The engine tracks visibility, source content, and geometry. CSS Glass remains available on surfaces the renderer cannot draw."
kind: "guide"
category: "Glass and rendering"
order: 103
sourcePath: "packages/glass/README.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
---
# @abgin/glass

The optional optical renderer for CSS Glass. It applies WebGL 2 refraction, magnification, and edge lighting
over eligible image, video, and canvas sources. The engine tracks visibility, source content, and geometry.
CSS Glass remains available on surfaces the renderer cannot draw.

The runtime depends only on `@abgin/core`. The WebGL backend creates a GPU context when an eligible surface needs one.
The engine adapts material and rendering quality and loads motion only where used.

## Entry points

| Import | Contents | Size (Brotli, `pnpm run size`) |
|---|---|---|
| `@abgin/glass/loader` | `createGlassLoader()`: watches glass regions and imports the engine only when needed | 2.7 KB with core config and lifecycle |
| `@abgin/glass/webgl` | `webglBackend` and `createWebGLDescriptor()`: the WebGL 2 optical backend's descriptor | 0.1 KB more in the entry chunk; the backend is a lazy chunk of 11.0 KB |
| `@abgin/glass` | `startGlass()`, `createEngine()`, `OPTICAL_PARAMETERS`, and all types | Lazy, loaded by the loader: engine 20.1 KB, optics and shapes 2.5 KB; motion 6.1 KB, only for surfaces with motion |
| `@abgin/glass/components` | `componentMotion()`: moves the mark of tabs and expands panels on the engine; optional | 1.2 KB |
| `@abgin/glass/diagnostic` | `diagnosticBackend`, a non-optical Canvas 2D backend for debugging and tests | |

Standard-only bundles contain none of these (verified by the size fixtures).

## Loader

```ts
import surfaces from "@abgin/css/surfaces.json" with { type: "json" };
import { createGlassLoader } from "@abgin/glass/loader";
import { webglBackend } from "@abgin/glass/webgl";

const loader = createGlassLoader({ surfaces: surfaces.surfaces, backends: [webglBackend] });
loader.state; // "idle" | "loading" | "running" | "closed"
loader.controller; // the running engine's controller, or null
loader.close(); // final: nothing is imported or started afterwards
```

The loader imports the engine when a visible Glass region contains a surface, its quality is above `lite`,
the user's preferences allow optical rendering, and a backend's `supported()` check passes. The
[loading conditions](../../docs/spec/BUILD_AND_DISTRIBUTION.md#82-load-conditions) detail the accessibility
and backend gates.

The engine handles observation while it runs. When no surface needs it, the loader stops it after the grace period
(`gracePeriod`, 2000 ms by default) and resumes observing. Closing the loader also releases any engine whose
import or startup finishes after closure.

## Controller

`startGlass(options)` starts the engine directly (the "glass enabled" profile) or returns the controller already
running for the document.

| Member | Behavior |
|---|---|
| `attach(element, role)` / `detach(element)` | Explicit registration; idempotent |
| `observe(shadowRoot)` | Shadow roots are not observed automatically; idempotent; forgotten when the host leaves the document |
| `invalidateSource(element)` | Required after drawing on a canvas source; redraws dependent layers synchronously. After a separate `video.load()`, drops the video's layers at once |
| `refresh(element?)` | Re-measures the surfaces inside `element` and over sources inside it (every surface without an argument), without re-acquiring content. Needed only for the geometry changes listed under "Geometry changes" as not observed |
| `inspect(element)` | Role, CSS material state, quality, visibility, classification, scroll relation, render path and reason, shape, morph progress, and group |
| `sources()` | Kind, state, content version, reason, size, and URL of every declared source |
| `morph(element, progress)` | Sets the morph progress of a surface at once (`null`: its token); ends an animation of it |
| `motion` | Spring motion: `animate`, `merge`, `press`, `pulse`, `cancel`, `inspect`, `stats` (Motion, below) |
| `stats()` | Surfaces, layered, visible, dirty, sources, passes, frames requested, invalidations, layers, backend state |
| `stop()` | Disconnects every observer, removes every listener and layer, restores inline styles, releases the backend |

Discovery is incremental: one query for glass regions at start, then only inserted subtrees; removals are found
by connectivity checks after each batch. Mutations only mark work; one pass per animation frame processes it (a
task while the page is hidden), and nothing runs while nothing changes. Ordinary DOM changes from frameworks and
morphing libraries need no integration code: a removed and re-inserted element keeps its registration, a replaced
element is re-registered, and a layer removed by a morph is put back once per pass.

## Declaring backdrop sources

```html
<img data-backdrop-source src="hero.jpg" alt="" />
<video data-backdrop-source src="clip.webm" muted playsinline></video>
<canvas data-backdrop-source width="800" height="400"></canvas>
<div data-backdrop-source style="background: oklch(51.035% 0.09728 235.68)"></div>
```

| Source | Support | Content changes |
|---|---|---|
| `<img>`, `<picture>` | B1 when loaded, decoded, and origin-clean | `src`, `srcset`, `sizes`, `crossorigin`, `<source>` changes, reloads, and replacement of a picture's `<img>` are detected |
| `<video>` | B1 when a frame is available and origin-clean | `src` changes and reloads are detected; a `<source>` child change takes effect when the element reloads (below); frames through `requestVideoFrameCallback` only while a visible layer shows the video |
| `<canvas>` | B1 when non-empty and not tainted | Drawing cannot be observed: call `controller.invalidateSource(canvas)` after drawing. Resizing and context loss are detected |
| Element with a solid background | B2 (declared uniform) | Re-read on `style` and `class` changes of the element or an ancestor; the version changes only when the color does |
| Gradients, images in CSS, other elements | Not supported (ineligible, B0) | - |

For a [Background scene](../../docs/BACKGROUND.md#using-the-image-with-optical-glass), put the same attribute on
the direct `img.background-media` or `picture.background-media`. The picture and its displayed image share one
source identity. The local scene and its foreground establish whether the pointer-transparent image is the visible
backdrop. The engine checks the full surface against the fitted image and its supported clip. A visible tint, scrim,
transparent image, or uncertain intervening paint keeps CSS Glass. The [Background support matrix](../../docs/BACKGROUND.md#using-the-image-with-optical-glass)
lists the eligible assets and layouts.

Cross-origin sources must be CORS-approved (`crossorigin` attribute and an `Access-Control-Allow-Origin` response).
Eligibility is checked by drawing the source into a private 1 x 1 canvas: the browser throws for a cross-origin source
without approval or a tainted canvas, so no cross-origin pixel is ever read. Such sources are ineligible and the
surface keeps the CSS material. The engine performs no network request of its own and requests no capture permission.

A source's identity (`id`) is separate from its content version (`version`): the same element can show new pixels.
When content becomes invalid (new `src`, removal from the document, an error), its layers are removed before the next
frame, and the CSS material shows until the new content is ready. A late load or decode of earlier content is
discarded.

**Media rebinding.** A declared `<picture>` keeps its identity (`id`) when its `<img>` child is replaced, removed,
or inserted, as frameworks and morphing libraries do. The previous image is invalid at once: its layers are removed
before the next frame, its listeners and pending decode are released, and a late load of it changes nothing. Only the
new image is acquired. A picture without an `<img>` is `ineligible` (`picture-without-image`) until one is inserted.

**Video `<source>` children.** Changing, adding, or removing a `<source>` child of a playing or paused video does
not change its media: browsers keep the selected media until the element reloads. The layer therefore stays, and the
source reports `source-declaration-changed` with an unchanged `version`. The reload invalidates:

| Change | Invalidated |
|---|---|
| `video.src = url` | In the mutation callback, before the next frame |
| `<source>` change and `video.load()` in the same task | In the mutation callback, before the next frame |
| `video.load()` in a later task | On the element's `emptied` or `loadstart` event; the browser queues these, so one frame can be presented in between (0 measured) |
| `video.load()`, then `controller.invalidateSource(video)` | At once |

The layer never shows the previous media once new media has data (`loadeddata`).

**Observer ownership.** A source's size is observed only while it is registered: removal from the document,
removing `data-backdrop-source`, and `stop()` all end the observation, and a rebound picture observes its new image.
One element can be observed for several owners (a picture and its declared `<img>`); it stays observed until the
last one is released.

**`object-position`.** The engine reads the computed value, which browsers serialize as two offsets with keywords
and the four-value syntax resolved (`right 10px top 5px` is computed as `calc(100% - 10px) 5px`). Supported:
percentages, pixels, `calc()` sums of percentages and pixels, and keywords. Anything else, for example `min()` inside
`calc()`, cannot be mapped exactly; the surface keeps the CSS material and `inspect().pathReason` is
`backdrop-b0:geometry-unsupported`. Non-finite or empty geometry is never passed to a backend. `object-position` is
physical (`left` and `right` do not follow `dir`), as in CSS.

## Classification and render paths

Each candidate surface is sampled on a 3 x 3 grid with `elementsFromPoint`. B1 requires one ready declared source and
full containment in its visible area. A Background scene can contribute its declared media when the paint within the
scene establishes the source. B2 requires one opaque solid color. Uncertain paint is B0. Classification runs when a
surface is measured. Samples in a corner that the surface's shape cuts off are omitted (D-77).

A surface uses an engine layer (path `layer`) only when all of these hold; otherwise it keeps the CSS material and
`inspect().pathReason` says why:

1. CSS draws its glass material (computed `backdrop-filter` is not `none`): standard regions, controls on a glass
   bar, reduced transparency, increased contrast, and forced colors therefore keep the CSS material (D-56).
2. Quality above `lite`; no reduced transparency; the page is visible and the surface is within one screen of the
   viewport. Off the screen its layer is prepared and stays hidden (`ahead`) until the samples confirm the source, in the
   frame in which its edge scrolls in (D-117).
3. No CSS transition of the surface is running (values would be intermediate, D-61), and no animation that can
   move the surface or its source runs on the surface (keyframes), on an ancestor of it, on the media, or on an ancestor
   of the media (`geometry-animating`, D-73, D-81).
4. B1 over a ready source, without rotation, skew, or 3D transforms on the surface, the source, or their ancestors.
5. Surface and source cannot move relative to each other while scrolling (D-54): both scroll with the page, both are
   fixed, or both are in the same scroll container. Fixed or sticky surfaces over scrolling content, and surfaces and
   sources in different scroll containers, keep the CSS material (the Chromium scroll gate of D-54 is not
   implemented). The decision is made when a surface is measured, never from the scroll position, so layered surfaces
   need no work while the page scrolls.
6. A backend is ready.

Layers are canvases inserted as the surface's first child (D-51), hidden from assistive technology and from hit
testing; the surface gets `position: relative` (only if it was static) and `isolation: isolate` while a layer exists,
and both inline values are restored afterwards. Geometry is in physical viewport pixels from the DOM, so RTL and LTR
need no separate code.

## Geometry changes

A layer is drawn for the geometry of its last measurement. When something can move or resize a surface or the image
behind it, the affected layers are hidden at once, so the CSS material shows rather than outdated pixels. The surfaces
are then re-measured in the next frame and redrawn with the new source region, or shown again unchanged if nothing
moved, or left on the CSS material if the new geometry is unsupported (`geometry-unsupported`). The source's content
and `version` are kept: no image is decoded again.

An optical Background also rechecks image selection after viewport changes. Its texture version stays the same while
the browser keeps the same ready image. Changes to relevant scene paint can hide a layer even when its box stays in
place. `controller.refresh(scene)` covers author changes such as CSSOM edits that produce no mutation event.

| Change | Observed | Surfaces affected |
|---|---|---|
| `style` or `class` of a surface, a source, its media (the `<img>` of a picture), or an ancestor | Yes (`MutationObserver`) | Inside the changed element, and over sources inside it |
| `dir`, `data-theme` | Yes | Same |
| `<style>` or `<link rel="stylesheet">` inserted or removed, `<style>` text changed, a stylesheet link loaded | Yes | All |
| Size of a surface or source | Yes (`ResizeObserver`) | The surface; over the source |
| CSS transition or CSS animation of an element containing a surface or a source | Yes (`transitionrun`, `animationstart`, and their end and cancel events) | The CSS material while it runs, if it can move content |
| Other changes that can move a surface, including insertions, removals, text, attributes, form values, focus and hover styles, and loaded images or fonts (D-81) | Yes (mutations and events, then a comparison of boxes) | Those that moved relative to their source |
| CSS transition or animation elsewhere that can move other elements (D-81) | Yes | Those it moves; drawn surfaces are redrawn in every frame, on the GPU |
| An element inserted, shown, or restyled over a drawn surface; the element that hid a source removed, hidden, or moved (D-81) | Yes | The surfaces it overlaps |
| CSSOM rule edits (`insertRule`, `replaceSync`, `adoptedStyleSheets`) | No | Call `refresh()` |
| Web Animations started from script (`element.animate()`) | Only at the next measurement | Call `refresh()` |

Writing the same `style` or `class` value again causes no work. A change elsewhere costs one rectangle per visible surface
(at most 4 comparisons in 16 ms) and requests no frame unless a surface moved, so an idle scene stays idle. Rapid changes are
coalesced into one measurement per frame. A change on `html` or `body` re-measures every surface.

## WebGL 2 optical backend

`webglBackend` (from `@abgin/glass/webgl`) renders B1 surfaces in `balanced` and `ultra`. Its `supported()` check reads
globals only; the backend module, its shaders, and its context are created when the first surface needs them. With
the default descriptor, software renderers (SwiftShader, WARP, llvmpipe) are refused and keep the CSS material;
`createWebGLDescriptor({ allowSoftware: true })` accepts them. The `output` option (`backdrop`, `displacement`)
exists for validation and debugging; production pages use the default `material`.

**Effects.**
- Refraction at the rim: bevel profile `1 - (1 - t)^2` and Snell's law (D-52).
- Lens magnification of the interior.
- Specular highlight on the rim facing the light, plus rim light along the edge.
- Scattering (an approximate blur: a mipmap level and a ring of taps).
- Saturation, brightness, and dimming.
- The tint.
- Chromatic dispersion in `ultra`.

The shape is clipped to the surface's border radii with anti-aliased edges. This is a controllable optical material,
not a physical simulation of glass.

**Parameters** are CSS tokens: set them like any custom property, globally, per preset, per subtree, or per element.
Changes take effect at the next measurement (style and class changes are observed). Ranges are enforced:

| Token | Meaning | Range | Default |
|---|---|---|---|
| `--ab-optics-ior` | Refraction strength (refractive index; 1 disables refraction) | 1 to 2 | 1.45 |
| `--ab-optics-bevel` | Edge width: the curved rim, inward from the edge | 0 to 64px | 16px |
| `--ab-optics-thickness` | Slab thickness; scales the rim displacement | 0 to 64px | 12px |
| `--ab-optics-max-shift` | Upper bound on the displacement | 0 to 64px | 24px |
| `--ab-optics-lens` | Lens strength: interior magnification `1 + lens / 2` | 0 to 1 | 0.1 |
| `--ab-optics-blur` | Scattering radius | 0 to 48px | 6px |
| `--ab-optics-specular` | Highlight intensity | 0 to 1 | 0.6 |
| `--ab-optics-rim-light` | Rim light intensity | 0 to 1 | 0.4 |
| `--ab-light-angle` | Direction toward the light, clockwise from the top (physical in RTL) | angle | -45deg |
| `--ab-optics-tint` | Tint strength: scales the design fill's alpha | 0 to 1 | 1 |
| `--ab-optics-dispersion` | Chromatic dispersion (`ultra` only) | 0 to 1 | 0.15 |

The material tokens `--ab-material-saturation`, `-brightness`, `-dim`, and `-edge-width` apply as well, and so do
`--ab-material-min-contrast` (4.5 to 21; lower values are clamped to 4.5) and `--ab-material-adaptivity` (0 to 1).
`OPTICAL_PARAMETERS` (from `@abgin/glass`) lists every token with its range, default, and unit.

**Quality.** `lite` is the CSS material, with no engine. `balanced` uses 5 scattering taps. `ultra` uses 13 taps
and dispersion; both use the same shader. `maxQuality: "balanced"` caps `ultra`. Explicit qualities are shown as requested.

**Adaptive quality (D-84).** `auto` starts as `balanced`. While drawing `auto` surfaces takes more than their frames
allow for about a second (the engine's CPU time, or a GPU that falls behind; never late frames alone), their level is lowered:
first `economy` (fewer pixels, on displays with more than one device pixel per CSS pixel), then `lite` (the CSS material).
After 10 s it is raised again; if that fails soon, the next attempt waits twice as long, up to 5 minutes. Nothing is measured
while the scene is idle, and no hardware is guessed: one measurement at start, a browser name, or a core count does not
say what a scene costs. `controller.stats().adaptive` reports the level. Set `data-quality` to switch adaptation off for a
subtree. Algorithm and limits: RENDERING_STRATEGY.md, section 6.

**Legibility.** The backend starts from the design fill (`--ab-private-glass-fill`) and calculates a per-pixel
legibility floor against the surface's computed label color. It uses a 4.6:1 internal target for the 4.5:1 floor
and reduces lighting first where the lighting would break that target (D-58). A larger
`--ab-material-min-contrast` sets a higher target when the fill can reach it. When the design fill is transparent
or cannot reach the 4.5:1 floor, the backend uses the CSS fill color or chooses black or white (D-75).
Verify actual contrast with custom colors, mixed content, and application backdrops. Reduced transparency,
increased contrast, and forced colors keep the CSS material.

**Presets and adaptation (D-75).** `data-material` presets (`regular`, `clear`, `frosted`, or a custom
name defined in CSS) set the optical tokens as well as the CSS material, and one shader renders all of them. Over a
declared source the backend also adapts the material to the pixels behind each surface, uniformly over the surface
and within bounds (DESIGN_TOKENS.md, "Adaptation"):

| Adjustment | Over dark backdrops | Over bright backdrops | Bound |
|---|---|---|---|
| Tint base alpha | Raised where a dark label needs it | Raised where a light label needs it | Design alpha to 1 (90% of the area) |
| Dimming (`clear`) | Removed | Kept | 0 to the preset's `dim` |
| Edge lighting | Stronger | Subtler | 0.75 to 1.25 times |
| Scattering | More over busy, high-contrast content | | 1 to 1.5 times |

- The backdrop is read from a mipmap level of the source texture (at most 128 texels per side) once per content
  version; static content synchronously, so its first frame is adapted, continuous content (video, animated
  canvas) asynchronously and at most every 200 ms, with smoothing (time constant 400 ms) so the material never
  flickers. Material, theme, and token changes read nothing and upload nothing.
- `--ab-material-adaptivity: 0` keeps the preset values; B0 and B2 surfaces keep the deterministic CSS material.
- `WebGLBackend.adaptation(element)` returns the values in use (base and design alpha, dimming, light and
  scattering scales, mean luminance and its deviation, cells evaluated); `stats()` counts backdrop reads.
- Scattering never samples outside the visible part of the image, so an `object-fit` crop does not show through
  the blur.

**Sources and fallback.**

| Situation | Result |
|---|---|
| Image or picture, ready and origin-clean | Optical layer; one texture, uploaded when the content version changes |
| Video | Optical layer; one upload per presented frame while a visible layer shows the playing video |
| Canvas | Optical layer; one upload per `invalidateSource()` |
| Source removed, replaced, invalid, or cross-origin without CORS | CSS material at once (layers removed before the next frame) |
| Unsupported `object-position`, rotation or skew, independent scrolling, a geometry animation | CSS material |
| No `WebGL2RenderingContext` | The descriptor is unsupported: the loader never imports the engine |
| The context cannot be created, a software renderer, or the shaders fail | CSS material; the backend is not retried |
| Context loss | CSS material at once, one restore with a new context, then CSS material after a second loss |

**Resources.**
- **Context:** one per backend, on a detached canvas. Each surface is drawn there and copied into its own layer
  canvas.
- **Textures:** one per declared source in use (at most 4096 px per side; larger sources are downscaled).
- **Release:** textures are deleted 1 s after no layer uses them (so a layer that leaves for a transition and
  returns does not upload again) and at once when the source is released. `dispose()` releases everything and
  loses the context on purpose. Static scenes render nothing.
- **Adaptation:** one framebuffer for backdrop reads, and per continuously changing source one pixel pack buffer
  and at most one pending fence. A settle timer (50 ms, at most 60 times per content version) runs only while a
  read is pending or the material is still moving toward its target after the content stopped.

## Geometry, shapes, morphing, and groups

When the corner geometry is supported, the GPU layer follows the surface's border box, computed CSS corner
radii, and corner smoothing (`--ab-glass-corner-smoothing`). CSS handles focus and hit testing. See the
[geometry tokens](../../docs/spec/DESIGN_TOKENS.md#geometry-tokens). The CPU reference in `src/shape.ts`
defines the per-corner rounded boxes, signed distance field, and polynomial smooth union used by the shader (D-76).

- **Shapes:** `data-glass-shape` (`rect`, `capsule`, `circle`, `squircle`) and `--ab-glass-radius` on a surface or a
  subtree. `inspect(element).shape` reports the kind, the corner exponent, and the morph progress.
- **Corners (D-77):** the layer has the corners CSS renders. Circular radii in any combination are drawn exactly, also above
  half a side (`0 80px 0 0` on a 100 px box), with CSS overlap scaling; the corner shape comes from the computed
  `corner-shape` where the browser has it. Elliptical corners, `calc()` radii, mixed corner shapes, and shapes outside
  round to `superellipse(3)` keep the CSS material (`corner-geometry-unsupported`), and come back when they become
  supported. The author's radii stay in place. The shader estimates coverage from distance, so edge pixels can
  differ from native CSS area coverage. The optical regression compares the rendered shape against the native CSS reference.
- **Groups:** surfaces inside a `data-glass-group` element that would each get a layer over the same source are
  drawn together on one shared layer on the group element, as one smooth union (2 to 16 members). Their gap decides
  whether they merge (`--ab-glass-merge-distance`, `--ab-glass-merge-smoothness`); when they separate, each keeps
  its exact edges. Tint, label legibility, dimming, and lighting are blended by each member's share of the field,
  so a junction has one rim and one continuous tint. `data-glass-merge="off"` keeps a member on its own layer. A
  group element keeps its own `position`; only its `isolation` is set. Members stay separate elements: focus, hit
  testing, and accessibility do not change.
- **Morphing:** `data-glass-morph="circle"` (or another shape) with the `--ab-glass-morph-*` tokens declares an
  origin inside the surface's box; `controller.morph(element, progress)` sets the progress (0 origin, 1 the surface's
  own shape; `null` returns to the token). Every shape parameter is interpolated linearly, so progress is
  deterministic, reversible, and can be retargeted at any time without a stale frame. It changes no DOM and triggers
  no re-measurement. Springs animate it (Motion, below).
- **Suppression:** while the engine draws a surface's material itself (a group member, a morph), `data-abgin-shared`
  hides its CSS material through properties that never transition (glass CSS); it is set only while the layer is
  visible and removed before every measurement, and the focus halo stays. Color-only transitions of such surfaces
  (a hover tint) are ignored.
- **Shader size:** a page without groups compiles the one-shape program; the 16-shape program for groups is compiled
  when a group first needs it (at backend start when the page already has one, otherwise once when the first group
  appears, its members keeping their own layers until then).
- **Limits:** one source per group; a group shares the optical parameters of its first member; labels that lie
  outside the current morph shape have no legibility guarantee (hide or move them); identity across elements
  (`data-glass-id`) is not built (D-97).

## Transforms and zoom

Surfaces may be scaled and zoomed: `transform` (positive scale and translation), the individual `scale` and `translate`,
and `zoom`, on the surface, its ancestors, and the source. Rectangles and shapes use viewport CSS pixels.
Computed lengths (radii, optical tokens, morph sizes, and merge distance) use the element's local CSS pixels
and scale with it. Each layer uses local CSS pixels for size and device pixels for its bitmap.
`inspect(element).scale` reports viewport CSS pixels per local CSS pixel (D-78). Rotation, skew, mirroring,
3D, motion paths, and non-uniform scaling of rounded corners keep the CSS material
(`transform-unsupported`, `corner-geometry-unsupported`), and so does a box that does not agree with the computed scale.

## Motion

Glass surfaces above `lite` respond without application code: a control compresses while pressed and brightens on hover,
press, and keyboard focus, with springs; a surface with `data-glass-drag` can be dragged elastically; changes of the morph
progress and merge distance tokens are animated. The parameters are the motion tokens of DESIGN_TOKENS.md (D-79).

```js
const { motion } = loader.controller;
await motion.animate(element, { inline: 40, scale: 1.1 }); // true when it came to rest there
motion.animate(element, { morph: 0 }, { spring: "bouncy" }); // retargets running motion without a jump
motion.merge(groupElement, 24); // animated merge distance, in CSS px
motion.pulse(element); // the response to an activation
motion.cancel(element); // back at rest
motion.inspect(element); // pressed, dragging, conflict, press, glow, x, y, scale, morph, velocity, ...
motion.stats(); // managed surfaces, moving channels, updates and their CPU time
```

- **Modules:** the solver from `@abgin/core/motion` (D-109), `motion.ts` (channels, timing), `gestures.ts` (input), `motion-config.ts` (tokens),
  `motion-scene.ts` (surfaces). The controller's pass advances the springs and draws in the same frame; a frame is
  requested only while something moves, and none when everything is at rest or the page is hidden.
- **Solver:** closed-form, so independent of the frame rate and stable for any gap; deterministic; clamped parameters;
  rest thresholds in position and velocity; at most 10 s.
- **Input:** one set of document listeners, passive except where the pointer click after a drag, or a native drag of a dragged
  surface, must be prevented. Native activation, focus, scrolling, selection, and form input are untouched. Presses end on
  release, cancellation, lost capture, context menu, leaving the surface, blur, hiding, and removal.
- **What changes on screen:** press and stretch change the drawn shape (the element keeps its box); drag, `x`, `y`, and
  `scale` set the element's individual `translate` and `scale`, composed with the author's and restored at rest. The
  engine marks surfaces it drives with `data-abgin-motion`; glass CSS uses it to turn the CSS press transform off and to
  set `touch-action` for draggable surfaces.
- **Hover and press colors** no longer show the CSS material on a drawn surface; transitions after a change of
  configuration, theme, class, or style still do (D-61).
- **Reduced motion:** targets apply at once, nothing deforms or moves, dragging is off, the light stays (or not,
  `--ab-motion-reduced-light`).
- **Fallback:** the CSS press response applies wherever the engine does not draw the surface. When the backend is lost or
  the engine stops, motion ends and the element's styles are restored.
- **Ownership (D-82):** while the engine moves an element, its inline `translate` and `scale` hold the author's
  value composed with the engine's. What the application writes to them meanwhile (inline, through a class, or by rewriting
  the style attribute) becomes the new base at once and remains at rest. `transform`, `rotate`, and layout properties are
  never written. An authored transition of `translate`, `scale`, or `all`, or a keyframe animation of the two, wins: the
  engine applies its target at once, shows the CSS material until the transition ends, reports `inspect().conflict`, and
  warns once in the console. Safe patterns: animate other properties, move a wrapper, or use `motion.animate()`.
- **Limits:** scales and movements that CSS animates show the CSS material meanwhile; `!important` author values of
  `translate` and `scale` cannot be moved.

## Backends (internal contract)

A `BackendDescriptor` (`name`, cheap `supported()`, lazy `load()`) creates a `RenderBackend` with `init(host)`,
`render(surfaces)`, `releaseSource(id)`, `removeSurface(id)`, `dispose()`, and a `resources` count. A backend that draws
merged groups sets `shapes` and can prepare its group rendering on demand in `prepareShapes()`.
`host.groups` tells `init()` when a group already exists. `backlog()` reports unfinished renders for adaptive
quality. Each rendered surface carries its layer canvas and device-pixel dimensions, ready source and crop,
visible source bounds, device pixel ratio, corner radii, quality, optical parameters, fill, design fill, and label color.

The optional `host.redraw(sourceId)` hook lets a backend ask the engine to draw a source's layers again in the same
task, for example when an asynchronous readback finished after the last render. The backend is created only when
the first surface would use it, cancelled if
that need disappears while it loads, and released after the grace period when no surface uses it. A failed backend is
not retried. A context loss reported through `host.lost()` removes every layer at once; one restore is attempted, and
after a second loss the CSS material stays.

## Limitations

- **WebGL 2 backend costs and gaps (D-74):**
  - **Firefox copy cost:** desktop measurements recorded about 1.6 to 1.9 ms for one readback of the drawing buffer
    plus 0.1 ms per surface, and about 1.5 ms per upload for a 1280 × 720 canvas.
  - **Initialization:** 0.13 to 0.24 s of wall time, waiting for shader compilation without blocking where
    `KHR_parallel_shader_compile` exists.
  - **First upload:** a large image (1920 x 1080) takes 14 to 41 ms; images much larger than they are shown are uploaded at a
    lower resolution.
  - **Not built:** a WebGPU backend, exact Gaussian scattering, and texture budgets.
- **Material and adaptation (D-75):**
  - **Static readback cost:** reading the backdrop of new static content waits for its upload to finish on the
    GPU (8 to 15 ms of CPU for a 1920 x 1080 image, once per change; continuous sources are read
    asynchronously, about 1 ms each).
  - **CPU cost:** adaptation adds 1.3 to 2.2 ms per pass of 25 surfaces in Chrome and Edge.
  - **Resolution:** adaptation sees structure at the readback resolution (source size / 128); finer detail is
    averaged.
  - **Not implemented:** adaptive tint for B2 (computed colors) and B0, a light/dark flip of the label, adaptive
    shadows, and exact Gaussian scattering matched to the CSS blur.
- **Adaptive quality (D-84):** the engine uses a growing backlog as a signal of GPU delays. CPU timing also
  includes any layout work the renderer has to flush. Thresholds come from a reference machine and tests
  with a slowed backend.
- **B0 and B2 surfaces keep the CSS material:** refraction needs declared source pixels.
- The scroll gate for fixed and sticky surfaces (D-54 case 3) and nested-container gates are not implemented.
- Transforms other than translation and positive scale keep the CSS material.
- Classification sees what hit testing reports: text that overflows its element (and content with `pointer-events: none`)
  between a surface and its source is not seen.
- B2 is a sampled heuristic: content smaller than the sample spacing, or with `pointer-events: none`, can be missed;
  any declared source overlapping the surface rules B2 out.
- Each settled scroll re-measures the surfaces that do not use a layer, and those of which only a part was on the screen.
- During a CSS transition of a surface (for example a hover), the CSS material is shown.
- `object-position` values with `min()`, `max()`, `clamp()`, or other functions keep the CSS material.
- Geometry changes made through CSSOM rule edits or script-driven Web Animations need `refresh()`, and so does an element
  that starts or stops covering a source through a state of another element, without a change of its own.
- While a transition or animation can move a surface or its source, the CSS material shows; a change made in an
  animation frame callback that runs after the engine's can show the CSS material for one frame. The engine then lets
  that callback go first, so glass that a script moves in every frame stays drawn.
- A video `load()` call in a separate task is seen through the element's queued `emptied` event (see above).
- Safari and WebKit verification remains outstanding. See the [release-readiness summary](../../docs/RELEASE_READINESS.md).
