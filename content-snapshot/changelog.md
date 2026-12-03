---
id: "changelog"
route: "/changelog/"
title: "Changelog"
description: "Read about the current candidate and the changes under development."
kind: "changelog"
category: "Updates"
order: 52
sourcePath: "CHANGELOG.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
---
# Changelog

## Unreleased

- Use successful CI for the tagged commit during npm release so the test suite runs once.
- Update the public Quick Start to install from npm and keep its exact package pin in sync with release version updates.

## [0.1.2] - 2026-12-03

- Published all seven Abgin packages from the GitHub Release workflow using npm Trusted Publishing.
- Wait for npm to make newly published packages available before verifying and promoting a release.
- Add one command to align the package versions and exact example dependency pins for a release.
- Align the standalone package's workspace name with the published `@abgin/abgin` name and report its version from its manifest.

## [0.1.0] - 2026-12-03

- Published the initial npm release manually, including `@abgin/abgin` and `@abgin/icons`.

- Added an opt-in [Sheet](docs/components/sheet.md) (D-106): the iOS card that slides up, floats at half height,
  grows when pulled up and closes when pulled down with `@abgin/ui/sheet`, and is glass while it floats.
- Added an opt-in [Grouped list](docs/components/list.md), the rows of an iOS settings screen: icon tiles, values,
  chevrons, checkmarks, and separators that start where the text starts.
- Added an opt-in [Search field](docs/components/search.md): a capsule with an icon and a clear button that
  appears with text and clears the field without a script.
- Added an opt-in [App bar](docs/components/appbar.md), the navigation bar of an app screen as on iOS: floating
  round buttons and button groups, a large title that hands over to the small one, and a soft scroll edge.
- Added an opt-in [Tab bar](docs/components/tabbar.md): a floating capsule with a sliding lens, a round search
  button, an accessory, and `@abgin/ui/tabbar`, which minimizes it on scroll as on iOS.
- Added the opt-in `vivid` glass material (`@abgin/css/glass/vivid.css`, D-105): see-through bars in the CSS quality,
  with legibility floors derived over the softened backdrop and labels in the full text color.
- Added an opt-in [Segmented control](docs/components/segmented.md): a radio group with a sliding thumb, in CSS
  alone, with a glass track and lens in the Glass appearance.
- Added an opt-in [Application shell](docs/components/shell.md) that places a sidebar, the content, and an outline,
  keeps them in view while scrolling, and turns the sidebar into a slide-in panel on narrow screens without JavaScript.
- Added an opt-in [Sidebar](docs/components/sidebar.md) with a header, main action, sections, badges, groups, and a
  collapsible icon rail, in Standard and Glass. `@abgin/ui/sidebar` toggles and remembers the rail and shows its labels
  as tooltips.
- Added an opt-in [Icon](docs/components/icon.md) component that sizes, colors, and aligns icons from any set, and
  the dependency-free `@abgin/icons` package, which renders Hugeicons, Font Awesome, Lucide, or your own SVG files
  as accessible markup at build time.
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

The reviewed candidate had six packages. See the [versioning and migration policy](docs/RELEASING.md).
