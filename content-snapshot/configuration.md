---
id: "configuration"
route: "/docs/api/configuration/"
title: "Configuration and lifecycle"
description: "Dependency-free configuration, lifecycle, feature detection, frame scheduling, and motion for Abgin. The entry points are safe to import during server rendering. Functions check or use browser capabilities when called."
kind: "guide"
category: "API reference"
order: 105
sourcePath: "packages/core/README.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
---
# @abgin/core

Dependency-free configuration, lifecycle, feature detection, frame scheduling, and motion for Abgin. The entry points are
safe to import during server rendering. Functions check or use browser capabilities when called.

## Entry points

| Import | Contents |
|---|---|
| `@abgin/core` | Everything below (unused exports are removed by tree shaking) |
| `@abgin/core/config` | `resolve`, `configure`, `readPrefix`, `attributeName`, `DEFAULTS`, value lists |
| `@abgin/core/lifecycle` | `createScope`, `createMountRegistry`, `LifecycleDisposedError`, `isDisposedError` |
| `@abgin/core/features` | `supportsCSS`, `matchesMedia`, `supportsMediaFeature`, `supportsBackdropFilter` |
| `@abgin/core/scheduler` | `createFrameScheduler` |
| `@abgin/core/motion` | `createSpring`, `readSpring`, `motionScale`, `animate`, `velocityOf`, `rubberBand`, `enterTogether`, `leaveTogether`, `moveTogether`, `staggerOf` |

## Configuration

The DOM is the source of truth. Configuration is a set of attributes on any element; CSS applies them without
JavaScript, and these functions read and write the same attributes.

| Attribute | Values | Default |
|---|---|---|
| `data-style` | `standard`, `glass` | `standard` |
| `data-theme` | `light`, `dark`, `auto`, or a custom theme name | `auto` |
| `data-quality` | `lite`, `balanced`, `ultra`, `auto` | `auto` |
| `data-material` | `regular`, `clear`, `frosted`, or a custom preset name | `regular` |
| `data-transparency`, `data-motion` | `auto`, `reduced` (reduce-only: a nested `auto` cannot undo `reduced`) | `auto` |
| `dir` | `ltr`, `rtl`, `auto` | `ltr` |

```ts
import { configure, resolve, readPrefix } from "@abgin/core/config";

configure({ theme: "dark", style: "glass" }); // writes data-theme and data-style on <html>
configure({ theme: null }); // removes data-theme; the root inherits the default again

const config = resolve(element, { prefix: readPrefix() });
// { design, theme, colorScheme, direction, quality, material, reducedTransparency, reducedMotion }
```

- `resolve()` takes the nearest recognized value of each dimension, walking out of shadow roots to their hosts as
  CSS inheritance does. `colorScheme` is `light` or `dark` for built-in themes (`auto` follows the system) and
  `null` for a custom theme. Unrecognized values are skipped, as CSS ignores them.
- `configure()` validates the prefix, every dimension name, and every value before it writes anything: invalid
  input throws `TypeError` and leaves the element unchanged. (An error thrown by the element itself during a write
  is not rolled back.) It keeps no state and never loads glass code.
- `readPrefix()` returns the class prefix that the loaded CSS declares in `--ab-prefix` (`""` by default).
- Setting the glass appearance applies the loaded CSS. Add the optional
  [glass loader](../glass/README.md#loader) for optical rendering.

## Lifecycle

```ts
import { createScope, isDisposedError } from "@abgin/core/lifecycle";

const scope = createScope();
scope.listen(window, "resize", onResize); // removed on dispose
scope.track(new ResizeObserver(onResize)).observe(element); // disconnected on dispose
const engine = await scope.settle(import("./engine.js").then((m) => m.start()), {
  discard: (late) => late.stop(), // a result that arrives after dispose() is released, never used
});
scope.dispose(); // idempotent; later registrations run their cleanup at once
```

- `settle()` rejects with `LifecycleDisposedError` when the scope is disposed before, during, or after the work;
  a late result goes to `discard`. This is the rule that prevents a disposed resource from being resurrected by a
  late asynchronous completion.
- `createMountRegistry(setup)` mounts a behavior once per element with one scope each. `unmount()` releases that
  scope; `prune()` unmounts every element that left the document, for use after a client-side navigation or a DOM
  morph replaced content; `dispose()` unmounts everything and refuses later mounts.
- Disposal never stops early: every element is released even when cleanups throw. Afterwards `size` is 0, and the
  failures are rethrown as one `AggregateError` with an entry per failing element that holds its original errors.
  This holds for `dispose()` and for disposal of a parent scope.

## Scheduler

`createFrameScheduler()` batches tasks into one animation frame and requests a frame only while tasks are pending,
so it never runs idle frames.

## Motion

The springs and drag arithmetic that the Glass engine and the component scripts share (D-109). A spring takes its
settings from the same tokens as the stylesheets, so changing `--ab-spring-snappy-response` changes CSS and script motion
together.

```ts
import { animate, createSpring, motionScale, readSpring } from "@abgin/core/motion";

const knob = createSpring({ value: 0, parameters: readSpring(element, "snappy") });
const scale = motionScale(element); // 0 with reduced motion

if (scale === 0) knob.set(1); // no motion: put it there at once
else {
  knob.to(1); // call it again before it arrives and it turns around, keeping its speed
  animate((dt) => {
    knob.step(dt / scale);
    element.style.setProperty("--x", String(knob.value));
    return !knob.settled; // the frame loop stops when nothing moves
  });
}
```

- `createSpring()` is exact for any frame rate. `to()` keeps the current position and speed; `to(x, { velocity })` starts
  it with a finger's speed.
- `readSpring(element, "snappy")` reads `--ab-spring-snappy-response` and `--ab-spring-snappy-damping` as the element sees
  them. `motionScale(element)` is 0 under reduced motion, when the value should change at once.
- `animate(step)` runs every moving part of the page in one frame loop, which stops when the last one comes to rest.
- `velocityOf(samples, now)` is how fast a pointer moved when it let go, and `rubberBand(distance, limit, elasticity)`
  how far a dragged part follows past its end.
