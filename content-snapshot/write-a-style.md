---
id: "write-a-style"
route: "/docs/styling/write-a-style/"
title: "Write a style"
description: "Give every component a look of your own."
kind: "guide"
category: "Styling and customization"
order: 10
sourcePath: "docs/WRITING_A_STYLE.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
---
# Write a style

A style is a look for every component: what things are made of, how deep they stand, where the light falls, how they
move. Standard, Glass, Neumorphism, Clay, Jelly and Skeuo are styles. Your markup stays the same in all of them: a
style is one more value of `data-style`, on the page or on one part of it.

This guide is for people who write a style. To use one, read [Styles](STYLES.md). The plan behind it all is
[the Look Contract](LOOK_CONTRACT.md).

## What a style is made of

A component reads named values, the **slots**. A style only fills them in. It says "a control's face is this" or "a
bar is this deep", and never how a button is built. That is why a new component looks right in every style on the day
it comes, and why a style can be written without knowing the inside of a component.

A style can be small or large:

- **The smallest style fills in the surface slots only.** It is one short stylesheet, a few hundred bytes, and works
  with every component that comes later. `tests/packs/legible/` and `tests/packs/frosty/` are two of them.
- **A full style also fills in the role slots,** brings its own motion, maybe its own colors as a theme, and a few
  slots of single components where one really looks different. Clay, Jelly and Skeuo are full styles.

Start small. Add only what the look needs.

## The files

A style in `@abgin/styles` is one folder in `packages/styles/src/`, named after it:

| File | What it holds |
|---|---|
| `<name>.json` | The manifest: its name, its label, its stylesheet, its theme, its patches, its special cases |
| `<name>.css` | The stylesheet: the material, the role slots, the motion, people's settings |
| `patches/<component>.css` | The slots of one component that looks different in the style; listed in the manifest |

The manifest:

```json
{
  "version": 1,
  "name": "clay",
  "label": "Clay",
  "css": "clay.css",
  "theme": "sadaf",
  "patches": { "button": "patches/button.css", "card": "patches/card.css" },
  "special": {
    "knob": { "why": "The ticks of the dial, on the knob's free ::after.", "properties": ["content", "background"] }
  }
}
```

`theme`, `patches` and `special` are optional. The build (`packages/styles/scripts/build.ts`) finds every
folder with a manifest of its own name. It writes `dist/<name>.css` (the whole style), `dist/<name>/base.css` with one
file for each patch (for builds that pick components), and lists the style in `dist/styles.json`, which `selectCss`,
the Tailwind plugin, the gallery and the tests read.

A smaller style outside the package (a design pack) has the same manifest beside one stylesheet. It is checked by
`tests/browser/design-packs.e2e.ts` instead.

## 1. Everything goes in the design layer, on your region

```css
@layer abgin.design {
  [data-style="puffy"] {
    /* the material, the slots, the motion */
  }
}
```

The build fails on anything outside `@layer abgin.design`, so an app's own CSS always wins over a style. It also puts
every rule behind a gate, so a region of another style inside yours is left alone (see
[Nesting](#7-nesting)).

## 2. Make your material from the theme

A style shifts the theme's colors; it never brings hues of its own. Mix, deepen and lighten the theme's tokens with
`color-mix()` and relative colors:

```css
[data-style="puffy"],
[data-style="puffy"] [data-theme] {
  --pf-slab: light-dark(
    color-mix(in oklab, var(--ab-color-base-100), oklch(100% 0 0) 78%),
    color-mix(in oklab, var(--ab-color-base-100), var(--ab-color-base-content) 8%)
  );
}
```

Name your own values with a short prefix of your own (`--pf-`); they are your style's business, and nobody else reads
them. Set them on the region and again where a theme starts inside it (`[data-theme]`), because the theme brings its
own colors there.

**Keep the words readable with every theme.** Any theme can go on any style, so your material must work on a light
page and a dark one, on a deep dark page and a lighter one. If a light word sits on a piece you make lighter than the
page, a lighter dark page can push that piece too far. Clay, Jelly and Skeuo keep a piece deep enough there. The theme
check (below) tries every theme file with every style.

### Your own colors, as a theme

A style with a palette of its own ships it as an ordinary theme of `@abgin/css`, one theme file in
`packages/css/themes/<name>.theme.json`, which also works with every other style ([Themes](THEMES.md)). The colors your
style wears go under `styles.<your style>` in that file; the file's own colors are what every other style wears. Name it in the manifest (`"theme": "puffy"`) and add a `:--theme` rule to your stylesheet:

```css
:--theme {
  --pf-slab: light-dark(oklch(99% 0.007 290), oklch(31% 0.065 290));
}
```

The build puts the theme's colors in that rule. It holds where the region's theme is a built-in one (`light`, `dark`,
`auto`) or yours, so the style looks as you made it by default. Write your exact values for your own colors there,
and the values made from any theme above it. Then a change for other themes leaves your own colors as they are: check
that with pictures of the style in its own colors and in the built-in themes, before and after.

### Your type

Set the weight, letter spacing, and line height of titles and running text, and a title font if your material has one,
with the eight `--ab-style-type-*` settings on your region
([the type of each style](spec/DESIGN_TOKENS.md#the-type-of-each-style)). Don't change the `--ab-type-*` tokens
themselves: the settings are taken back by a region of another style inside yours, and a theme's own font still wins
over your title font. Pick a font a person already has, or one Abgin ships: a style downloads none. Keep every text at
11 px at least, and check the lighter weights for contrast on your surfaces.

```css
[data-style="puffy"] {
  --ab-style-type-title-weight-shift: 100;
  --ab-style-type-title-tracking-shift: -0.004;
}
```

## 3. Fill in the surface slots

Six surface roles, each with a few slots, named `--ab-surface-<role>-<slot>`:

| Role | Slots | What reads it |
|---|---|---|
| overlay | `fill`, `edge`, `shadow`, `backdrop` | Menus, popovers, modals, drawers, sheets, toasts |
| bar | `fill`, `edge`, `shadow`, `backdrop` | Navbar, toolbar, tab bar, sidebar |
| control | `fill`, `shadow`, `shadow-pressed` | Buttons (shadow only), carousel and sheet buttons |
| container | `fill`, `edge`, `shadow`, `backdrop` | Cards, stats |
| region | `fill`, `edge`, `shadow` | Quiet groups, a step below a card: lists, accordions, tables |
| well | `fill`, `edge`, `shadow` | Surfaces pressed into the page: text fields, search, segmented control, stepper |

[The full table](spec/DESIGN_TOKENS.md#surface-slots) says which component reads which slot. A few rules keep the
components working:

- **Shadows add to the component's own.** To change how high every raised surface stands, redefine
  `--ab-elevation-1` to `--ab-elevation-4` instead.
- **A well has no height of its own,** so its shadow slot is its whole shadow. An inset shadow presses it in.
- **To add nothing, use `initial`.** Never leave a shadow slot empty or set it to `none`: the browser would drop the
  whole shadow list, and with it the component's own shadow and its focus ring.
- **One slot sets the whole role.** If menus and modals should look different, the contract is missing a slot. Say so
  rather than writing a rule for one of them.
- **Take surfaces from [the ladder](spec/DESIGN_TOKENS.md#the-surface-ladder):** page, region, raised, overlay. One
  edge has at most two cues out of a tint, a line and a shadow.

## 4. Fill in the role slots

A full style draws the components themselves through the role slots. Write them on a role, never on a component:

```css
[data-style="puffy"] :--control {
  --ab-control-fill: var(--pf-white);
  --ab-control-face: var(--pf-sheen);
  --ab-control-depth: var(--pf-puff);
  --ab-control-lift-hover: 1.3;
  --ab-control-lift-press: calc(1 - 0.7 * var(--ab-press-depth));
}
```

The build turns `:--control` into the list of every control, from `packages/css/dist/roles.json` (each component
says its role in its manifest). So a new control joins on its own, and no style file names a component. The roles:

| Role | What has it | Its slots begin with |
|---|---|---|
| `:--control` | Things you press or move: buttons, checkboxes, radios, switches, ranges | `--ab-control-` |
| `:--container` | Things that hold content: cards, alerts, fields, tables, accordions | `--ab-container-` |
| `:--bar` | Navbars, sidebars, search bars, segmented controls | `--ab-surface-bar-`, `--ab-bar-item-` |
| `:--item` | A row you can choose: in a menu, a navbar, a sidebar, a tree, a list of options | `--ab-item-` |
| `:--overlay` | Menus, popovers, dialogs, sheets, drawers, the command palette | `--ab-surface-overlay-` |
| `:--text` | Large display text | `--ab-display-text-` |

A slot takes a whole value: a color, or a recipe (a whole list of background layers for a face, a whole shadow list
for a depth, a text shadow for an engraving). Most slots come in a few kinds: plain, `-color` (a part with a color),
`-soft`, `-outline`, `-neutral`, and the states, such as `--ab-item-chosen-fill` or `--ab-control-lift-on`.
`grep -o "var(--ab-control-[a-z-]*" packages/css/src/components/button.css` lists the slots a button reads.

A recipe for a control can read what the control says about itself: `--ab-part-fill` and `--ab-part-fill-off` (its
fill now and when it is off), `--ab-part-color`, `--ab-part-text`, the numbers `--ab-part-vivid`, `--ab-part-on` and
`--ab-part-off` (0 or 1), and `--ab-lift`, how high it stands now. Read nothing else of a component's.
`tests/samples` has a sample component and a tiny style that only fills the roles; `tests/browser/samples.e2e.ts`
builds your style with them and checks that the sample's parts get your values.

Write what your material draws on the role, never on a list of components: `:--control`, not `.btn, .checkbox`. An
existing component that should look different from the rest of its role goes in a `:not()` of that rule, with a
comment that says why; a new component then gets your material with no edit.

**Same job, same look.** Chosen, on, danger, disabled, read-only and new look the same in every component of your
style, and never by color or by depth alone. Take them from
[the states table](spec/COMPONENT_STANDARD.md#25-states).

## 5. A component that looks different: a patch

When one component really looks different in your style (a knob's ridges, Skeuo's LED bar in a hold button), write a
patch: a small stylesheet for that component, listed in the manifest under its name. A patch is loaded only where both
the component and the style are.

A patch fills in that component's own slots, as a style fills in a role's:

```css
@layer abgin.design {
  [data-style="puffy"] .fab {
    --ab-control-lift: 1.6;
  }
}
```

Keep patches few and small. Set slots, not properties. A real property (`box-shadow`, `text-transform`) is a special
case: list it in the manifest's `special`, under `base` for the stylesheet or the component's name for a patch, with a
line that says why. The build fails on a property the list doesn't name, and on one it names that the file no longer
sets, so the list stays as short as the style.

Each part leaves one pseudo-element free for a style, or both when it draws with neither: `components.json` says which
under `free`, for every part that draws with one of its own (`"tab": ["after"]`). Draw on a free one, and on at most
one per part. Setting a slot on the component's own pseudo-element is fine; drawing on it (a real property) is a special
case that names it in `own` (`"own": ["knob::before"]`). The build fails on a drawing on the component's own
pseudo-element that `own` doesn't name, on an `own` the file no longer draws on, and on a part a style draws on with both.

Slots come first, because a property set in a patch wins over the component's own rules
for its states, and a state can lose its look without anyone seeing it (a chosen table row once lost its fill that
way). When a patch has to draw on a part's `::before` or `::after`, leave it to the component while the part shows a
state of its own, as a hold button showing busy, done or failed does. If your style needs a slot that doesn't exist,
the contract is missing it: add the slot to the component, with Standard's value as its fallback, so every other style
keeps working.

## 6. Give it its own motion

Set the motion profile on your region:

```css
[data-style="puffy"] {
  --ab-spring-snappy-response: 300ms;
  --ab-spring-snappy-damping: 1;
  --ab-spring-snappy: linear(0, 0.023, 0.0792, …, 1);
  --ab-spring-snappy-duration: 0.442s;
  --ab-press-depth: 1;
  --ab-press-squish: 0;
  --ab-drag-stretch: 0;
  --ab-drag-reach: 0.5;
  --ab-press-wobble: 0;
  --ab-count-bounce: 0;
  --ab-count-jiggle: 0;
  --ab-light-follow: none;
}
```

- **The springs.** Each preset (`snappy`, `smooth`, `bouncy`) has four tokens: its response and damping, which scripts
  read, and its curve and duration, which CSS uses. Never write a curve by hand: `node tools/spring-curve.ts 300ms 1
  snappy` prints all four from the same spring the scripts use.
- **`--ab-press-depth`, `--ab-press-squish` and `--ab-drag-stretch`,** 0 to 1: how far a pressed control sinks, how
  much it gives under the finger, how much a dragged knob stretches.
- **`--ab-drag-reach`, `--ab-press-wobble`, `--ab-count-bounce` and `--ab-count-jiggle`:** what the engine plays: how
  far a knob stretches at most, a wobble after a quick tap (and a switch's bead that squishes as it lands), and a badge
  that bounces or jiggles when its count changes. 0 plays nothing.
- **`--ab-light-follow`:** what the one light of the page follows. Leave it `none`; the app turns it on with
  [the engine](STYLES.md#a-moving-light). Draw your shadows from `--ab-light-angle` with `sin()` and `cos()`.
- **Groups move as one:** one direction, one curve, `--ab-motion-stagger` apart, done within 320 ms.

A style ships no script. The one engine of the styles, `@abgin/styles/engine`, reads these values where each piece is
and plays what CSS can't: the stretch, the wobble, the count, the moving light. It is optional, and a page without it
must look finished. If your style needs a motion it can't play, add a value for it to the engine, with 0 for Standard.

## 7. Nesting

A region of another style inside yours (a Standard card on a Clay page) must look as it does on its own. The build
does most of it:

- **It gates every rule** so it stops at a region of another style.
- **It resets what your region passes down.** Every `--ab-` token you set on the region goes back to Standard's value
  in a region of another style inside it. The build fails on a token that has no Standard value to go back to: set
  such a value on the parts that need it instead of on the region.
- **`packages/styles/src/shared/clean.css` resets the surface slots** a style fills on its region, so a nested
  region starts clean. A slot you set on your region that it doesn't list reaches the nested region: set it on the parts
  that read it instead.

## 8. People's settings come first

- **Reduced motion:** `--ab-motion-scale` is 0. Every transition you write multiplies its time by it, and nothing
  travels.
- **Less transparency:** if your material lets the page show through, give solid fills under
  `@media (prefers-reduced-transparency: reduce)` and `[data-transparency="reduced"]` (on your region, inside it, or
  around it).
- **Forced colors:** no backdrop, no shadow as the only edge. Keep a line there.
- **Contrast:** text keeps 4.5:1 on every surface and piece, in light and dark, over anything that shows through.
- **Focus:** the focus ring and its halo stay visible. If you give a part a depth of its own while it is focused or
  chosen, keep the halo besides it.

## 9. Add it to the pages

- Put it in `DESIGNS` in `apps/playground/src/gallery-shared.ts`, so the gallery and the grouping check page show it.
- Look at `gallery.html` and `gestalt.html` (`pnpm run dev`) in light and dark, with `?focal=1` to see any area with
  more than one main action.

## 10. Check it

These find a new style in `dist/styles.json` by themselves:

| Check | What it holds a style to |
|---|---|
| `packages/styles/tests/styles.spec.ts` | Its files, the design layer, its gate, its size limit |
| `tests/browser/styles.e2e.ts` | Readable text on every surface and piece, with every theme file, in light and dark; less transparency; forced colors; focus; nesting |
| `tests/browser/states.e2e.ts` | Every state shows in at least two ways, on every part; a hold button shows busy, done and failed |
| `tests/browser/grouping.e2e.ts` | The [grouping and emphasis rules](GROUPING.md): gaps, lines, one main action, room inside a field |
| `tests/browser/tailwind.e2e.ts` | The Tailwind plugin draws the style as the CSS does |
| `node tools/size.ts` | The size budgets in `tests/size/budgets.json` |

Run them in Chromium while you work:

```sh
node_modules/.bin/playwright test tests/browser/styles.e2e.ts tests/browser/states.e2e.ts --project=chromium
```

A check that fails is telling you something. Never loosen a check, a rule or a budget to make a style pass: change the
style, or ask.

## What a style can't do yet

- Nesting works two levels deep in every browser: a region of another style inside yours, and yours again inside
  that. Deeper, a region may pick up an outer style. Going deeper would take an `@scope` copy of every style, 13 to
  17% larger ([the Look Contract](LOOK_CONTRACT.md#5-switching-styles)).
- The corner shape (`corner-shape`) is not a dial yet; few browsers have it.
- Some components still read properties a style sets in its patches rather than slots. They move to slots one by one
  ([the Look Contract](LOOK_CONTRACT.md#11-the-move-step-by-step)).
