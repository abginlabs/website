---
id: "toggle"
route: "/docs/components/toggle/"
title: "Toggle"
description: "Use a toggle for an on or off setting that takes effect immediately, like Wi-Fi in the iPhone settings."
kind: "component"
category: "Components"
group: "Form controls"
order: 42
sourcePath: "docs/components/toggle.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "toggle"
optional: false
---
# Toggle

Use a toggle for an on or off setting that takes effect immediately, like Wi-Fi in the iPhone settings.

**Any screen.**

```html
<label class="field-inline">
  <input class="toggle" type="checkbox" role="switch" switch name="mail" />
  <span class="field-label">Mail me</span>
</label>
```

[Try it in the playground](../../examples/documentation/playground.html?component=toggle), with every color, size, and
look, and its code for HTML, React, and Vue.

Try the [setting in the form example](../../examples/documentation/data-entry.html#toggle). Its name stays the same while the browser announces the checked state.

It is a real checkbox, so forms, labels, Space, and `checked` work as usual. The `switch` attribute makes Safari on
iPhone play its haptic tick when the toggle flips; other browsers ignore it.

## Classes

Element: `<input type="checkbox" role="switch" switch>`. JavaScript: optional, `@abgin/ui/toggle`.

| Class | Meaning |
|---|---|
| `toggle` | Base class |
| `toggle-primary`, `toggle-secondary`, `toggle-accent`, `toggle-neutral`, `toggle-info`, `toggle-success`, `toggle-warning`, `toggle-error` | Semantic color |
| `toggle-xs`, `toggle-sm`, `toggle-md`, `toggle-lg`, `toggle-xl` | Size; `md` is the default |
| `toggle-icons` | A mark in the knob: a cross when off and a check when on, or two characters of your own |

The default color is primary.

## Marks in the switch

`toggle-icons` puts a mark in the knob, so on and off don't rest on color alone. The marks are text in a token, so a
switch for dark mode can show a sun and a moon:

```html
<label class="field-inline">
  <input class="toggle toggle-icons" type="checkbox" role="switch" switch name="wifi" checked />
  <span class="field-label">Wi-Fi</span>
</label>
```

```css
.dark-mode {
  --ab-toggle-icon-off: "☀";
  --ab-toggle-icon-on: "☾";
}
```

The mark is a drawing: screen readers hear the switch and its label, on or off, as for any switch.

## How it moves

| Moment | What you see |
|---|---|
| Turn on or off | The knob slides on the `snappy` spring and the track color fades in 120 ms |
| Press and hold | The knob stretches toward where it will go, and springs back when you let go. In Glass it also turns into a clear lens that grows past the track, so you can see it around your thumb |
| Flip it twice quickly | The knob turns around mid-way. With the script it keeps its speed, without it starts again from rest |
| Drag (with the script) | The knob follows your finger and stays inside the track. Let go past the middle, or flick, and it lands on that side |
| Hover | The border darkens over 120 ms |
| Keyboard focus | The focus ring fades in and grows out from the edge over 120 ms |
| Disabled | Half opacity, nothing moves |

With reduced motion, the knob jumps instead of sliding and never stretches. Dragging still works.

## Drag and spring

```js
import { toggle } from "@abgin/ui/toggle";

for (const el of document.querySelectorAll(".toggle")) toggle.mount(el);
```

Or use `@abgin/ui/auto`, which loads it the first time a page has a toggle. Without the script every toggle still works
and still slides; the script adds the drag and lets the knob keep its speed. After a drag the script sets `checked` and
fires `input` and `change`, the same events a click fires.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-toggle-color` | `--ab-color-primary` | Track color when on |
| `--ab-toggle-icon-off`, `--ab-toggle-icon-on` | `"✕"`, `"✓"` | The marks of `toggle-icons`, as text, such as `"☀"` and `"☾"` |
| `--ab-toggle-mark` | the color of the track | The color of the mark |
| `--ab-toggle-size` | from the size class | Height of the track |
| `--ab-toggle-stretch` | `1.3` | How much wider the knob gets while you press it. `1` turns the stretch off |
| `--ab-toggle-lens-scale` | `1.4` | How much the glass lens grows while you hold the knob. It is bigger than other lenses because your thumb covers the knob |
| `--ab-lens-opacity`, `--ab-lens-highlight` | `0.15`, `0.8` | How clear the glass lens is and how bright its rim is, for every control that has one |
| `--ab-spring-snappy-response`, `--ab-spring-snappy-damping` | `300ms`, `0.86` | The spring of the slide, in CSS and in the script |
| `--ab-toggle-content` | primary content | The knob when on |
| `--ab-toggle-knob` | the strong border color | The knob when off. When on it takes the content color |
| `--ab-toggle-bg` | base 100 | The track when off |
| `--ab-toggle-border` | the strong border color | The line around the track when off |
| `--ab-toggle-text` | the color, deep enough to see | The line around the track when on |
| `--ab-toggle-radius` | `--ab-radius-pill` | The corners |
| `--ab-toggle-target` | `24px`, `44px` for a finger | The size that reacts to a press. It reaches past the track without making it look bigger |

```css
.settings .toggle {
  --ab-toggle-stretch: 1.15;
}
```

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-toggle-before-depth`, `--ab-toggle-before-face`, `--ab-toggle-before-fill`, `--ab-toggle-before-filter`, `--ab-toggle-before-motion`, `--ab-toggle-before-scale`, `--ab-toggle-before-translate` | Unset | Its ::before part: its shadow, painted face, fill color, filter, motion, scale and shift |
| `--ab-toggle-depth`, `--ab-toggle-face` | Unset | The toggle: its shadow and painted face |
| `--ab-toggle-icons-before-face`, `--ab-toggle-icons-before-ink-shadow` | Unset | The ::before part of the icons: its painted face and letter shadow |

## Do and don't

| Do | Don't |
|---|---|
| Use it for a setting that takes effect at once, like Wi-Fi. | Use a toggle in a form that waits for a Save button. A [checkbox](checkbox.md) fits there. |
| Label what it turns on: "Notifications". | Change the label when it flips, like "On" and "Off". |

## Accessibility

- A native checkbox with `role="switch"` supports Space and normal form behavior. Give it a stable label that describes
  the setting.
- The thumb position communicates the state along with the color. The thumb and fill use system colors in forced colors.
- The pointer target is at least 24 px, or 44 px for coarse pointers.
- Dragging is a shortcut: a tap, a click on the label, and Space do the same thing.

## Direction

The thumb moves to the inline end when the switch is on. In right-to-left pages it moves left, and a drag follows.

## Standard and glass

The glass switch uses CSS material with a backdrop filter. The built-in material targets 3:1 for the thumb and border.
While you press or drag it, the knob becomes a clear lens with a bright rim that shows the track color through it, and
grows past the track. Let go, even outside the toggle, and it settles back into a solid knob. Keyboard focus does not
turn it into glass; it shows the focus ring.

## Unsupported

Variants, shapes, and text or icons in the track.
