---
id: "kbd"
route: "/docs/components/kbd/"
title: "Keyboard key"
description: "Import @abgin/css/components/kbd.css or abgin/components/kbd.css alongside the tokens and base stylesheet. Use native kbd elements for individual keyboard keys."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 60
sourcePath: "docs/components/kbd.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "kbd"
optional: true
---
# Keyboard key

Import `@abgin/css/components/kbd.css` or `abgin/components/kbd.css` alongside the tokens and base stylesheet.
Use native `kbd` elements for individual keyboard keys.

**Any screen.**

```html
<p>
  Press <span class="kbd-group" dir="ltr"><kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">K</kbd></span> to open search.
</p>
```

[Try it in the playground](../../examples/documentation/playground.html?component=kbd), with every color, size, and
look, and its code for HTML, React, and Vue.

The [Code and Kbd example](../../examples/documentation/code.html#kbd) displays key names alongside source. The [reading example](../../examples/documentation/reading.html#prose) also shows keys and code in an Arabic sentence.

## Classes

| Class | Use |
|---|---|
| `kbd` | Default key face. |
| `kbd-xs`, `kbd-sm`, `kbd-md`, `kbd-lg`, `kbd-xl` | Size of the key face. `md` is the default, a little smaller than body text. Combine with `kbd`. |
| `kbd-group` | Directional boundary for a key combination that can wrap on narrow screens. |

## How it moves

| Moment | What you see |
|---|---|
| Anything | A key doesn't move |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-kbd-font-size` | `--ab-text-sm` | The size of the text. The size classes set it |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-kbd-depth`, `--ab-kbd-edge`, `--ab-kbd-face`, `--ab-kbd-fill`, `--ab-kbd-ink-shadow` | Unset | The kbd: its shadow, outline, painted face, fill color and letter shadow |
| `--ab-kbd-face-offset` | `0px` | How far the middle of the face the style draws is below the middle of the key; the letters stand there. Standard's face is inside the borders, so it needs none |

## Do and don't

| Do | Don't |
|---|---|
| Write keys as they look on the keyboard: Ctrl, Shift, Enter. | Use `kbd` for anything people don't press. |
| Wrap each key in its own `kbd`: `<kbd>Ctrl</kbd> + <kbd>K</kbd>`. | Show only the Mac keys to everyone. Show ⌘ K and Ctrl K when they differ. |

## Accessibility

Key labels stay out of the Tab order. Use readable key names. If you show a symbol such as an arrow, include the
name in surrounding text. The application supplies the key combination and implements any shortcut.

## Direction

Set `dir` on the combination when its key order differs from the surrounding sentence. Spaces around separators
provide wrapping points in narrow layouts.

## Standard and glass

The key face uses the nearest theme in either appearance. Forced colors retain a visible border.
The native text stays readable without CSS.
