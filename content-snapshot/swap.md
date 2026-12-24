---
id: "swap"
route: "/docs/components/swap/"
title: "Swap"
description: "Use a swap when one button shows one of two things and turns one into the other when you press it: a menu icon that becomes a close icon, play that becomes pause, a sun that becomes a moon, \"Follow\" that becomes \"Following\". Both pieces sit in one place, so the button never changes size."
kind: "component"
category: "Components"
group: "Actions"
order: 20
sourcePath: "docs/components/swap.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "swap"
optional: true
---
# Swap

Use a swap when one button shows one of two things and turns one into the other when you press it: a menu icon that
becomes a close icon, play that becomes pause, a sun that becomes a moon, "Follow" that becomes "Following". Both pieces
sit in one place, so the button never changes size.

**Any screen.** A swap is as big as the button it sits in.

```html
<button type="button" class="btn btn-circle btn-ghost" aria-pressed="false" aria-label="Play">
  <span class="swap" aria-hidden="true">
    <svg><!-- play --></svg>
    <svg><!-- pause --></svg>
  </span>
</button>
```

[Try it in the playground](../../examples/documentation/playground.html?component=swap), with a sun and moon switch, a
menu, and words. The gallery of the development playground has play and pause, sound, and a heart too.

## Classes

Element: two pieces, such as two icons or two words, in a `<span>` inside a `<button>` with `aria-pressed` or
`aria-expanded`, or beside a checkbox in a `<label>`. JavaScript: none for the swap; `@abgin/ui/theme-switch` for the
light and dark switch.

| Class | Meaning |
|---|---|
| `swap` | Base class. The first piece shows when the button is off, the second when it is on |
| `swap-theme` | A day and night pair: the first piece sets below the edge, turning, and the second rises into its place |

## What turns it on

The swap needs no script. It reads the state its button already has:

- **A toggle button:** `aria-pressed="true"` on the `<button>`. Your script flips it, as for any toggle button.
- **A menu button:** `aria-expanded="true"`, which [the dropdown](dropdown.md) sets by itself when the menu opens.
- **A checkbox:** a `<label class="btn">` around a checkbox and the swap. The checkbox covers the button, takes the
  clicks and the focus, and stays unseen. A form sends it like any checkbox.

```html
<label class="btn btn-circle btn-ghost">
  <input type="checkbox" aria-label="Sound" checked />
  <span class="swap" aria-hidden="true">
    <svg><!-- muted --></svg>
    <svg><!-- sound on --></svg>
  </span>
</label>

<label class="btn btn-primary">
  <input type="checkbox" aria-label="Follow" />
  <span class="swap" aria-hidden="true"><span>Follow</span><span>Following</span></span>
</label>
```

An `aria-pressed` or `aria-expanded` on the swap itself works too, and so does the `<summary>` of an open `<details>`.

## Any icon set

The pieces are anything: an icon from [@abgin/icons](../../packages/icons/README.md) with any of its sets, an `<svg>`
of your own, an `<img>`, or a word. The swap draws nothing itself; it only moves the two pieces. A bare `<svg>` takes
the size of an icon.

```ts
import { createIconSet, hugeicons } from "@abgin/icons";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";

const icons = createIconSet({ icons: { Sun03Icon, Moon02Icon }, ...hugeicons });
swap.innerHTML = icons.render("sun-03") + icons.render("moon-02");
```

## The light and dark switch

A swap with `swap-theme` in a button with `data-theme-switch` is the switch between the light and the dark theme. The
sun sets and the moon rises.

```html
<label class="btn btn-circle btn-ghost">
  <input type="checkbox" data-theme-switch aria-label="Dark theme" />
  <span class="swap swap-theme" aria-hidden="true">
    <svg><!-- sun --></svg>
    <svg><!-- moon --></svg>
  </span>
</label>
```

```ts
import { themeSwitch } from "@abgin/ui/theme-switch";

themeSwitch.mount(document.querySelector("[data-theme-switch]"));
```

[`@abgin/ui/auto`](../../packages/ui/README.md) starts it by itself. A `<button aria-pressed>` with `data-theme-switch` works
the same way as the checkbox.

- **It follows the system until you choose.** A page with `data-theme="auto"`, or none, shows the light or the dark
  theme the system asks for, and the switch shows it too. When the system changes, the switch follows.
- **It remembers the choice.** Once you press it, the page keeps the choice in `localStorage` under `abgin-theme`, as
  `light`, `dark` or `system`, and takes it again on the next visit.
- **It keeps the family.** On a page with `data-theme="sadaf"`, which follows the system as `auto` does, dark is
  `sadaf-dark` and light is `sadaf-light`: each holds its mode whatever the system says.
- **One part of the page.** A switch inside an element with its own `data-theme` switches only that element, and
  doesn't remember it.
- **It tells you.** After it switches, it sends `abgin:theme` from the button, with `theme`, `scheme` (`light` or
  `dark`), `choice` (`light`, `dark` or `system`), and `region`, the element it changed.

### Light, dark, or the system's own

A button whose swap has a third piece, a screen, offers three choices: each press goes from light to dark, to the
system's own mode, and back to light. The sun, the moon or the screen shows the choice.

```html
<button type="button" class="btn btn-circle btn-ghost" data-theme-switch aria-label="Theme">
  <span class="swap swap-theme" aria-hidden="true">
    <svg><!-- sun --></svg>
    <svg><!-- moon --></svg>
    <svg><!-- screen --></svg>
  </span>
</button>
```

- **Its name says the choice.** The button has no pressed state; its name is the choice, "Theme: Light", "Theme:
  Dark" or "Theme: System", and a screen reader hears the new one after each press. `data-label`,
  `data-label-light`, `data-label-dark` and `data-label-system` give the words in another language, as the option
  `labels` does.
- **Its tooltip follows.** An icon-only button shows its name as a tooltip ([tooltip](tooltip.md)). The tooltip stays
  while you press the switch with a mouse, and says each new choice, by mouse and by keyboard.
- **Two choices when you want them.** `data-system="off"` on the button, or the option `system: false`, keeps two
  choices on a switch with three pieces: pressed is dark. A checkbox, or a swap with two pieces, always has two.

### No flash on load

The script runs after the page is drawn, so a page that was dark last time would show light for a moment. Put this
small script in the `<head>`, before the stylesheets, and the page is dark from its first frame:

```html
<script>
  try {
    var choice = localStorage.getItem("abgin-theme");
    var root = document.documentElement;
    var theme = root.getAttribute("data-theme") || "auto";
    if (choice === "light" || choice === "dark") {
      var family = /^(auto|light|dark)$/.test(theme) ? "" : theme.replace(/-(light|dark)$/, "");
      root.setAttribute("data-theme", family ? family + "-" + choice : choice);
    }
  } catch (error) {}
</script>
```

It does what `restoreTheme()` from `@abgin/ui/theme-switch` does. A server that knows the choice from a cookie of its
own can write `data-theme` into the page instead.

## How it moves

| Moment | What you see |
|---|---|
| Standard | The old piece turns away and shrinks while the new one turns in (`--ab-duration-normal`) |
| Standard, `swap-theme` | The sun turns and sets below the button; the moon rises a moment later (`--ab-duration-slow`) |
| Glass | The old piece grows and goes out of focus, the new one comes into focus from smaller, and a band of light slides across as it turns on |
| Neumorphism | The old piece sinks into the surface, and the new one presses up out of it after a short pause |
| Clay | The old piece squashes flat like soft clay, and the new one pops back up with a bounce |
| Jelly | The old piece squishes wide, and the new one stretches tall and wobbles into shape |
| Skeuo | The pieces sit on a small drum that rolls over, and a lamp lights the new one at the end |

The style decides how a piece leaves and comes. A second press in the middle turns the pieces back from where they
are. With reduced motion nothing turns or travels: the pieces only fade, quickly.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and turns the pieces; a style sets
them to move the pieces its own way.

| Token | Default | What it changes |
|---|---|---|
| `--ab-swap-out` | Turned a quarter and half the size | The pose the first piece leaves to |
| `--ab-swap-in` | Turned a quarter the other way and half the size | The pose the second piece comes from |
| `--ab-swap-blur` | Unset | A filter on a piece while it is away, such as a blur |
| `--ab-swap-glow` | Unset | A filter on the second piece once it is there, such as a glow |
| `--ab-swap-origin` | `center` | The point the pieces turn on |
| `--ab-swap-motion`, `--ab-swap-enter-motion` | A turn and a fade | The transition of the piece that leaves, and of the one that comes |
| `--ab-swap-theme-out`, `--ab-swap-theme-in` | Below the edge, turned | The poses of a `swap-theme`: where the sun sets and where the moon rises from |

## Do and don't

| Do | Don't |
|---|---|
| Name the button for what it does, and keep the name: "Dark theme", "Sound", "Menu". | Change the name of the button when it swaps. The pressed or checked state already says it is on. |
| Use two pieces that mean the two states, such as play and pause. | Put more than two pieces in a swap. |
| Keep both pieces about the same size. | Use a swap for a choice among more than two. That is a [segmented control](segmented.md). |

## Accessibility

- The name stays on the button, such as `aria-label="Sound"`, and `aria-pressed`, `aria-expanded`, or the checkbox
  says whether it is on. A screen reader says "Sound, toggle button, pressed".
- Put `aria-hidden="true"` on the swap. The piece that is away is hidden from everyone: it takes `visibility: hidden`
  once its fade is over.
- The focus ring goes around the button. With a checkbox inside, the label shows the ring when the checkbox has the
  focus.
- On is not shown by motion alone: the piece itself changes.

## Direction

Right to left, the pieces turn the other way round, so the motion mirrors with the page.

## Standard and glass

In Standard the pieces turn; in Glass they come in and out of focus, and a band of light crosses the swap as it turns
on. The band stays away with reduced transparency. `@abgin/styles/glass/swap.css` has it.

## Unsupported

Colors and sizes of its own: a swap takes the color and the size of the button it sits in. A piece's icon is an icon's
size, and its words are the button's text.

## Limits

Both pieces share one cell, so the button is as wide as the wider piece: "Follow" leaves room for "Following".
