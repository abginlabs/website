---
id: "changelog"
route: "/changelog/"
title: "Changelog"
description: "Read about the current candidate and the changes under development."
kind: "changelog"
category: "Updates"
order: 43
sourcePath: "CHANGELOG.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
---
# Changelog

## Unreleased

- Fixed temporary low-contrast text in tabs, buttons, and text fields during theme and appearance changes.
- Fixed outdated optical Glass pixels when opening a disclosure moved a nearby surface.
- Fixed optical Glass layers staying visible when a descendant change adds tint or scrim to its Background.
- Menu styles now show the expanded and collapsed states of [native navigation groups](docs/components/menu.md#expandable-navigation).
- Optical Glass can sample a [declared Background image or picture](docs/BACKGROUND.md#using-the-image-with-optical-glass)
  when its visible crop covers the surface and its paint can be verified.
- Added an opt-in [Background stylesheet](docs/BACKGROUND.md) for themed scenes, responsive decorative images,
  and readability overlays.
- Added opt-in [Code](docs/components/code.md), [Kbd](docs/components/kbd.md), and [Prose](docs/PROSE.md) styles
  for examples, keyboard hints, and long-form content.
- Added [Clipboard behavior](packages/ui/README.md#clipboard) for copying explicit text from native buttons
  with accessible result feedback.
- Documented a [Quick Start using the private candidate](docs/INSTALLATION.md#quick-start-with-the-private-candidate)
  and added [runnable component examples](examples/documentation/README.md), including keyboard, validation, and Glass fallback scenarios.
- Updated the [release-readiness summary](docs/RELEASE_READINESS.md) to record the completed implementation review
  and the remaining requirements for public release.

## 0.1.0 candidate

- Standard CSS for 31 components, built-in Light and Dark themes, system theme selection, logical layout, and per-component CSS imports.
- Optional CSS Glass and on-demand WebGL 2 rendering for eligible declared sources, with accessibility preferences and fallback behavior.
- Optional keyboard, focus, and lifecycle behaviors for navigation and overlays, plus automatic mounting for changing DOM.
- Tailwind CSS 4 integration, a standalone browser distribution, and examples for common client and server frameworks.

The six manifests identify this candidate as `0.1.0`. See the [draft release notes](docs/RELEASE_NOTES.md) and
[versioning and migration policy](docs/RELEASING.md).
