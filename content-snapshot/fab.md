---
id: "fab"
route: "/docs/components/fab/"
title: "Floating action button"
description: "Use a floating action button for the one main action of a screen, such as New note or New order. It is a round button that floats over the page in the bottom corner and stays there while the page scrolls."
kind: "component"
category: "Components"
group: "Actions"
order: 17
sourcePath: "docs/components/fab.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "fab"
optional: true
---
# Floating action button

Use a floating action button for the one main action of a screen, such as New note or New order. It is a round button
that floats over the page in the bottom corner and stays there while the page scrolls.

**Best on phones.** On a wide screen the main action usually has room in a toolbar or a sidebar. Show the floating
button on a phone, where those are out of sight, and hide it on wider screens.

```html
<button type="button" class="btn btn-primary btn-circle btn-xl fab" aria-label="New note">
  <span class="icon" data-icon="plus" aria-hidden="true"></span>
</button>
```

[Try it in the playground](../../examples/documentation/playground.html?component=fab), with its code for HTML, React,
and Vue.

The [dashboard starter](../../examples/documentation/dashboard.html#fab) shows a New order button at phone width, where
the sidebar is tucked away. It opens the same dialog as the sidebar's button.

## Classes

Element: a `<button>`, or an `<a>` for a link, with the `btn` class. JavaScript: none.

| Class | Meaning |
|---|---|
| `fab` | Floats the button in the bottom corner on the end side: bottom right, or bottom left in a right-to-left page |
| `fab-start` | The bottom corner on the start side instead |
| `fab-icon` | The icon of a button that opens a speed dial. It turns a plus into a cross while the dial is open |
| `fab-dial` | A speed dial: a popover of a few more actions, in a column above the button |
| `fab-action` | One action in a speed dial: a button with its icon and its words, which floats on its own |
| `fab-label` | The words of an action, as a tag beside it |
| `fab-close`, `fab-main` | The button's place while the dial is open: a close button, or the main action, which takes the place of the button |

Everything else comes from the [button](button.md): `btn-primary` and the other colors, `btn-lg` or `btn-xl` for its
size, and `btn-circle` for a round button with an icon. Leave `btn-circle` out for a capsule with a short label, such
as "Compose".

## A speed dial

When the main action comes in a few kinds, such as a new photo, note, or file, the button can open them. Give the button
`popovertarget` and put a `fab-dial` popover right after it, with a `fab-action` button for each kind:

```html
<button type="button" class="btn btn-primary btn-circle btn-xl fab" popovertarget="create" aria-label="Create">
  <span class="fab-icon" aria-hidden="true"><span class="icon" data-icon="plus"></span></span>
</button>
<div class="fab-dial" popover id="create" role="group" aria-label="Create">
  <button type="button" class="btn fab-action" popovertarget="create" popovertargetaction="hide"><span class="icon" data-icon="camera" aria-hidden="true"></span> Photo</button>
  <button type="button" class="btn fab-action" popovertarget="create" popovertargetaction="hide"><span class="icon" data-icon="note" aria-hidden="true"></span> Note</button>
  <button type="button" class="btn fab-action" popovertarget="create" popovertargetaction="hide"><span class="icon" data-icon="file" aria-hidden="true"></span> File</button>
</div>
```

The browser opens and closes it: the button, Escape, and a tap outside all close it. No script. Each action names the
dial too, with `popovertargetaction="hide"`: pressing it runs it and closes the dial, and the focus goes back to the
button. Leave the two attributes off an action that should keep the dial open. The main action, a `fab-main`, takes
them as well, so a second press in the middle always closes the dial, whatever stands there. The actions sit in a
column above the button, lined up on its outer edge, the first one nearest. They have no panel behind them: each one
floats, with the look of a button in every style. Keep it to two to five actions; for more, open a
[sheet](sheet.md).

[FAB openings](fab-openings.md) add four more ways to open, in a file of their own: a quarter circle, a half circle, a
row, and the button growing into a panel.

## Where it sits

The button keeps 20 px from the edges of the screen, or more where the screen has rounded corners or a home indicator,
using the safe areas of the device. When the page has a fixed [tab bar](tabbar.md), it rises above it. It stays above
the page and under dialogs, sheets, and menus.

The button covers whatever scrolls under it, so leave room at the end of the page for the last row: about the height of
the button and a gap, 88 px for an `xl` button.

## How it moves

| Moment | What you see |
|---|---|
| It appears | It pops in from half its size on the button's spring, when it is added or loses `hidden` |
| Press | It squeezes a little and springs back, like every button |
| Keyboard focus | The focus ring takes the place of its shadow |
| A speed dial opens | The actions rise out of the button one after another, the nearest first, and the plus turns into a cross; all within 320 ms |
| A speed dial closes | The actions are gone at once, and the cross turns back |

With reduced motion it appears at once, nothing squeezes, and a speed dial opens at once, its icon turned.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-fab-margin` | 20 px, or the side safe area | The space between the button and the side of the screen |
| `--ab-fab-bottom` | 20 px, or the bottom safe area; above a fixed tab bar | The space between the button and the bottom of the screen |
| `--ab-fab-shadow` | `--ab-elevation-3` | The shadow that lifts the button off the page |
| `--ab-fab-dial-size` | `--ab-control-height-xl`, 56 px | The size of the button that opens a dial, so the dial sits right above it. Set it for a `btn-lg` button |
| `--ab-fab-action-shadow` | `--ab-elevation-2` | The shadow that lifts each action of a dial |
| `--ab-fab-motion` | Unset: a fade and a rise on the `snappy` spring | How the actions come and the icon turns, a style slot of the [Look Contract](../LOOK_CONTRACT.md) |
| `--ab-fab-enter-scale` | `0.7` | How small an action is as it comes out of the button, a style slot: a soft style starts it smaller |
| `--ab-fab-enter-turn` | `0deg` | How far an action turns as it comes out, a style slot: Skeuo's turn in like a dial |

## Do and don't

| Do | Don't |
|---|---|
| Use one floating button for the main action of the screen. | Float two or three buttons in the corners. |
| Give an icon-only button an `aria-label`, such as "New note". | Rely on a plus sign alone to say what it does. |
| Leave room at the end of the page so it covers nothing for good. | Let it sit over the last row or the page's own buttons. |

## Accessibility

- It is a real button, so it takes the keyboard focus and answers Enter and Space. Put it where it comes in the reading
  order, usually after the main content.
- An icon-only button needs a name: `aria-label="New note"`.
- Its target is at least 44 px, from the button sizes. `btn-lg` and `btn-xl` are 48 and 56 px.
- If it opens a menu or a dialog, use `command` and `commandfor`, or `aria-expanded` with a menu, as for any button.
- A speed dial: the button says "Create, collapsed" and "expanded" by itself, from `popovertarget`. Give the dial
  `role="group"` and a name. Tab goes from the button into the actions, and Escape closes the dial and puts the focus
  back on the button. Each action has its words, so it needs no `aria-label`.

## Direction

Right to left, `fab` sits in the bottom left corner and `fab-start` in the bottom right. A speed dial lines up on the
same outer edge, and the plus turns the other way.

## Standard and glass

In the standard appearance it is a solid button with a soft shadow. In glass it is a glass button, tinted by its color,
floating over the page as the buttons of iPhone do.

## Disabled

A disabled floating button takes the look of a disabled button. Most of the time, hide the button instead of disabling
it.

## Unsupported

Its own colors, sizes, and variants: they come from the button.

## Limits

A fixed element floats with the nearest ancestor that has a `transform`, a `filter`, or `contain: layout` or `paint`.
Keep the button out of such elements, or it floats with them instead of with the screen.
