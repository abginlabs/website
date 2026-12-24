---
id: "look-switch"
route: "/docs/components/look-switch/"
title: "Look switcher"
description: "Use a look switcher to let visitors choose how your site looks: the style (Standard, Glass, Clay, and the others), the colors, and light, dark, or the setting of their device. It changes the page at once and remembers the choice."
kind: "component"
category: "Components"
group: "Navigation"
order: 69
sourcePath: "docs/components/look-switch.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "look-switch"
optional: true
---
# Look switcher

Use a look switcher to let visitors choose how your site looks: the style (Standard, Glass, Clay, and the others), the
colors, and light, dark, or the setting of their device. It changes the page at once and remembers the choice.

**Any screen.** The choices wrap onto more lines where there is little room.

```html
<form class="look-switch" aria-label="Look">
  <fieldset class="field" data-look="style">
    <legend class="field-label">Style</legend>
    <div class="chip-group">
      <label class="chip"><input type="radio" name="style" value="standard" /> Standard</label>
      <label class="chip"><input type="radio" name="style" value="glass" /> Glass</label>
      <label class="chip"><input type="radio" name="style" value="clay" /> Clay</label>
    </div>
  </fieldset>
  <fieldset class="field" data-look="colors">
    <legend class="field-label">Colors</legend>
    <div class="chip-group">
      <label class="chip"><input type="radio" name="colors" value="own" /> <span class="look-switch-swatch"></span> <span>Abgineh</span></label>
      <label class="chip"><input type="radio" name="colors" value="sadaf" /> <span class="look-switch-swatch"></span> <span>Sadaf</span></label>
    </div>
  </fieldset>
  <fieldset class="field">
    <legend class="field-label">Light or dark</legend>
    <div class="look-switch-mode">
      <button type="button" class="btn btn-circle btn-ghost" aria-pressed="false" aria-label="Dark" data-look="dark">
        <span class="swap swap-theme" aria-hidden="true"><svg><!-- sun --></svg><svg><!-- moon --></svg></span>
      </button>
      <label class="field-inline">
        <input class="toggle" type="checkbox" role="switch" switch data-look="system" />
        <span class="field-label">Same as the device</span>
      </label>
    </div>
  </fieldset>
</form>
```

```ts
import { startLook } from "@abgin/styles/look";

startLook(document.querySelector<HTMLFormElement>(".look-switch")!);
```

[Try it in the playground](../../examples/documentation/playground.html?component=look-switch). The
[looks page](../../apps/playground/looks.html) of the development playground is a bigger switcher, with a preview.

## Classes

Element: a `<form>` of fieldsets: radio buttons for the style and the colors, and a button and a switch for light and
dark. JavaScript: `@abgin/styles/look`, which you start yourself, as above. It is in `@abgin/styles`, not in
`@abgin/ui`, because it is the one script that knows the names of the styles.

| Class | Meaning |
|---|---|
| `look-switch` | Base class, on the `<form>`. The groups of choices stand apart, one under the other |
| `look-switch-swatch` | A dot of a family's colors in a color chip: its main color, ringed by its page color. The script paints it |
| `look-switch-mode` | The row with the light and dark button and the switch for the device's setting |

The script finds each part by its `data-look`, so the names of the radio buttons are yours:

| `data-look` | On | What it does |
|---|---|---|
| `style` | the group of style radio buttons | Each `value` is a style: `standard`, `glass`, `neumorphism`, `clay`, `jelly`, or `skeuo` |
| `colors` | the group of color radio buttons | Each `value` is `own`, the colors each style brings, or a family of themes, such as `sadaf` |
| `dark` | a `<button aria-pressed>` | Switches between light and dark. A [swap](swap.md) with `swap-theme` shows a sun or a moon |
| `system` | a switch | On, the page follows the light or dark setting of the device |

## What the script does

- **It offers only what the page has.** A style whose stylesheet the page didn't load, and a color family whose
  themes it didn't load, are hidden. A stylesheet that loads later brings its choice in.
- **It changes the page at once.** It sets `data-style` and `data-theme` on the page, such as `data-theme="sadaf-dark"`.
  The form sends nothing.
- **It remembers the choice** in `localStorage` under `abgin-look`, and takes it again on the next visit.
- **It follows the device** while the switch is on, also when the device changes between light and dark: then
  `data-theme` is the family's own name, such as `sadaf`, which follows the device by itself. Light or dark by hand is
  `sadaf-light` or `sadaf-dark`, which hold their mode.
- **One part of the page.** A switcher inside an element with its own `data-theme` changes only that element, and
  doesn't remember it.
- **It tells you.** After each change it sends `abgin:look` from the form, with `style`, `colors`, and `mode` (`light`,
  `dark`, or `system`).

`startLook()` gives back `look()`, the choice now, and `stop()`, which lets go of the form.

### No flash on load

The switcher starts after the page is drawn, so a page that was Clay last time would show Standard for a moment. Call
`restoreLook()` as early as you can, in a module script in the `<head>`:

```html
<script type="module">
  import { restoreLook } from "@abgin/styles/look";
  restoreLook();
</script>
```

## How it moves

| Moment | What you see |
|---|---|
| A choice | The page takes the new style or colors at once |
| Light and dark | The sun sets and the moon rises in the button, as in the [swap](swap.md) |
| A chip is chosen | It fills with its color, as every [chip](chip.md) does |

With reduced motion the swap only fades.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-look-switch-main` | The main color around it | The middle of a swatch. The script sets it to the family's main color |
| `--ab-look-switch-page` | The page color around it | The ring of a swatch. The script sets it to the family's page color |

## Do and don't

| Do | Don't |
|---|---|
| Load the stylesheets of every style and color family you offer. | Add a choice the page has not loaded. The script hides it anyway. |
| Put the switcher in a settings page or a menu. | Show it on every page as the first thing people see. |
| Keep the names of the styles and the colors short. | Explain each style in the chip. Let the page show it. |

## Accessibility

- Each group is a `<fieldset>` with a `<legend>`, so a screen reader says "Style, radio group" and the choice. The
  arrow keys move between the radio buttons of a group.
- The dark button keeps its name, "Dark", and `aria-pressed` says whether it is on.
- The switch says "Same as the device, switch, on".
- The swatch is a picture of the colors; the name of the family is the words of the chip.

## Direction

The groups and the chips follow the text direction. From right to left the first chip is on the right.

## Standard and glass

The switcher has no surface of its own: its chips, its button, and its switch take the look of the style the page
has, so the switcher itself changes when you choose another style.

## Unsupported

Colors and sizes of its own. It shows the colors a visitor can choose, each in its own dot; its controls take their own
colors. Its chips, its button, and its switch take their own sizes.

## Limits

The style a visitor chooses must be loaded. A page that loads every style loads more CSS: offer only the styles you
want people to see.
