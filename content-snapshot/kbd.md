---
id: "kbd"
route: "/docs/components/kbd/"
title: "Keyboard key"
description: "Import @abgin/css/components/kbd.css or abgin/components/kbd.css alongside the tokens and base stylesheet. Use native kbd elements for individual keyboard keys."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 36
sourcePath: "docs/components/kbd.md"
sourceRevision: "4801cc967f7b6130c397e1062ae667cdd5338b8d"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "kbd"
optional: true
---
# Keyboard key

Import `@abgin/css/components/kbd.css` or `abgin/components/kbd.css` alongside the tokens and base stylesheet.
Use native `kbd` elements for individual keyboard keys.

```html
<p>
  Press <span class="kbd-group" dir="ltr"><kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">K</kbd></span> to open search.
</p>
```

The [Code and Kbd example](../../examples/documentation/code.html#kbd) displays key names alongside source. The [reading example](../../examples/documentation/reading.html#prose) also shows keys and code in an Arabic sentence.

## Classes

| Class | Use |
|---|---|
| `kbd` | Default key face. |
| `kbd-sm`, `kbd-lg` | Small or large key face. Combine with `kbd`. |
| `kbd-group` | Directional boundary for a key combination that can wrap on narrow screens. |

## Accessibility

Key labels stay out of the Tab order. Use readable key names. If you show a symbol such as an arrow, include the
name in surrounding text. The application supplies the key combination and implements any shortcut.

## Direction

Set `dir` on the combination when its key order differs from the surrounding sentence. Spaces around separators
provide wrapping points in narrow layouts.

## Standard and glass

The key face uses the nearest theme in either appearance. Forced colors retain a visible border.
The native text stays readable without CSS.
