---
id: "configuration"
route: "/docs/api/configuration/"
title: "Configuration and lifecycle"
description: "Dependency-free configuration, lifecycle, feature detection, and frame scheduling for Abgin. The entry points are safe to import during server rendering. Functions check or use browser capabilities when called."
kind: "guide"
category: "API reference"
order: 41
sourcePath: "packages/core/README.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
---
# @abgin/core

Dependency-free configuration, lifecycle, feature detection, and frame scheduling for Abgin. The entry points are
safe to import during server rendering. Functions check or use browser capabilities when called.

This package is a `0.1.0` [release candidate](../../docs/RELEASE_READINESS.md).

## Entry points

| Import | Contents |
|---|---|
| `@abgin/core` | Everything below (unused exports are removed by tree shaking) |
| `@abgin/core/config` | `resolve`, `configure`, `readPrefix`, `attributeName`, `DEFAULTS`, value lists |
| `@abgin/core/lifecycle` | `createScope`, `createMountRegistry`, `LifecycleDisposedError`, `isDisposedError` |
| `@abgin/core/features` | `supportsCSS`, `matchesMedia`, `supportsMediaFeature`, `supportsBackdropFilter` |
| `@abgin/core/scheduler` | `createFrameScheduler` |

## Configuration

The DOM is the source of truth. Configuration is a set of attributes on any element; CSS applies them without
JavaScript, and these functions read and write the same attributes.

| Attribute | Values | Default |
|---|---|---|
| `data-appearance` | `standard`, `glass` | `standard` |
| `data-theme` | `light`, `dark`, `auto`, or a custom theme name | `auto` |
| `data-quality` | `lite`, `balanced`, `ultra`, `auto` | `auto` |
| `data-material` | `regular`, `clear`, `frosted`, or a custom preset name | `regular` |
| `data-transparency`, `data-motion` | `auto`, `reduced` (reduce-only: a nested `auto` cannot undo `reduced`) | `auto` |
| `dir` | `ltr`, `rtl`, `auto` | `ltr` |

```ts
import { configure, resolve, readPrefix } from "@abgin/core/config";

configure({ theme: "dark", appearance: "glass" }); // writes data-theme and data-appearance on <html>
configure({ theme: null }); // removes data-theme; the root inherits the default again

const config = resolve(element, { prefix: readPrefix() });
// { appearance, theme, colorScheme, direction, quality, material, reducedTransparency, reducedMotion }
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
