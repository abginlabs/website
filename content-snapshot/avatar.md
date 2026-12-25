---
id: "avatar"
route: "/docs/components/avatar/"
title: "Avatar"
description: "Use an avatar to show who someone is: their picture in a circle, or their initials when there is no picture, as in Contacts on iPhone."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 45
sourcePath: "docs/components/avatar.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "avatar"
optional: true
---
# Avatar

Use an avatar to show who someone is: their picture in a circle, or their initials when there is no picture, as in
Contacts on iPhone.

**Any screen.**

```html
<img class="avatar" src="/people/mina.jpg" alt="Mina Rahimi" />
<span class="avatar" role="img" aria-label="Mina Rahimi">MR</span>

<div class="avatar-group" role="group" aria-label="Reviewers">
  <span class="avatar avatar-primary" role="img" aria-label="Mina Rahimi">MR</span>
  <img class="avatar" src="/people/arash.jpg" alt="Arash Karimi" />
  <span class="avatar" role="img" aria-label="Two more reviewers">+2</span>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=avatar), with every color, size, and
look, and its code for HTML, React, and Vue.

The [release card example](../../examples/documentation/reading.html#avatar) shows who is reviewing a release as a small
stack of avatars.

## Classes

Element: `<img>`, or a `<span>` with initials. JavaScript: none.

| Class | Meaning |
|---|---|
| `avatar` | Base class. Put it on an `<img>`, or on a `<span>` with initials or with an `<img>` or `<svg>` inside |
| `avatar-primary`, `avatar-secondary`, `avatar-accent`, `avatar-neutral`, `avatar-info`, `avatar-success`, `avatar-warning`, `avatar-error` | Color for the initials circle. Without one the initials sit on a soft gray, as on iOS |
| `avatar-xs`, `avatar-sm`, `avatar-md`, `avatar-lg`, `avatar-xl` | Size, the same heights as buttons; `md` is the default. On `avatar-group` it sizes every avatar in it |
| `avatar-square` | Rounded square corners, for a team, a shop, or an app instead of a person |
| `avatar-group` | A stack of avatars, each one tucked a quarter under the one before it, with a thin gap |

## How it moves

| Moment | What you see |
|---|---|
| Anything | An avatar doesn't move. When its picture or initials change, they change at once |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-avatar-size` | `--ab-control-height-md` | The width and height of the circle |
| `--ab-avatar-radius` | `--ab-radius-pill` | The corners |
| `--ab-avatar-color` | none | The circle's color behind initials |
| `--ab-avatar-content` | none | The color of the initials |
| `--ab-avatar-gap` | `--ab-border-width-strong` | In a group, the gap around each avatar where the next one tucks under it |

Initials take two fifths of the circle and are always capitals, so `mr` and `MR` look the same. Use one or two letters.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-avatar-depth`, `--ab-avatar-face`, `--ab-avatar-fill`, `--ab-avatar-ink`, `--ab-avatar-ink-shadow`, `--ab-avatar-padding`, `--ab-avatar-weight` | Unset | The avatar: its shadow, painted face, fill color, letter color, letter shadow, inner space and font weight |
| `--ab-avatar-media-depth` | Unset | The media: its shadow |
| `--ab-avatar-svg-filter` | Unset | The svg: its filter |

## Do and don't

| Do | Don't |
|---|---|
| Show initials when there is no photo. | Let an avatar be the only way to tell people apart. Show the name next to it. |
| Give the image the person's name as `alt`, or `alt=""` when the name is right next to it. | Squeeze a long group into one row. Show a few and a "+5". |
| Use `avatar-square` for teams, apps, and companies, and round avatars for people. | Mix sizes in one group. |

## Accessibility

- Give a picture `alt` with the person's name. Give a `<span>` with initials `role="img"` and an `aria-label` with the
  full name, so screen readers say "Mina Rahimi" and not "M R".
- When the name is already next to the avatar, such as in a list of people, the avatar repeats it. Use `alt=""` on the
  picture, or `aria-hidden="true"` on the initials.
- Give a group `role="group"` and a name, such as "Reviewers". Name the last avatar for what it stands for, such as
  "Two more reviewers", when it shows a count.
- An avatar you can press, such as one that opens a profile, goes inside a [link](link.md) or a [button](button.md),
  which then needs the name.
- In forced colors each avatar gets a border, so the circle still shows.

## Direction

Right to left, a group starts on the right and each avatar tucks under the one to its right. A count such as `+2`
keeps its plus sign in front, and initials in Persian or Arabic read right to left inside the circle.

## Standard and glass

An avatar is a picture, not a surface, so it looks the same in both appearances. The gap in a group is cut out, not
painted, so on glass, such as a [sheet](sheet.md), or over a picture, whatever is behind shows through it.

## Disabled

An avatar has no disabled state. When the link or button around it is off, that is where it shows.

## Unsupported

`soft`, `outline`, `ghost`, and `link` variants. For a dot or a count on the corner, such as someone being online,
wrap the avatar in an [indicator](indicator.md) with `indicator-circle`.

## Limits

More than two letters of initials get cramped in `xs` and `sm`. A group has no "show more" of its own: count the rest
in the last avatar yourself.
