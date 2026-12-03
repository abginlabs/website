---
id: "appbar"
route: "/docs/components/appbar/"
title: "App bar"
description: "The app bar is the top of an app screen, as on an iPhone: a back button on one side, a few actions on the other, and the name of the screen. It has no background of its own. Its buttons float over your content, and the content scrolls right under them. Once something is under the bar, a soft fade appears at the top edge so the buttons stay easy to read."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 35
sourcePath: "docs/components/appbar.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
componentId: "appbar"
optional: true
---
# App bar

The app bar is the top of an app screen, as on an iPhone: a back button on one side, a few actions on the other,
and the name of the screen. It has no background of its own. Its buttons float over your content, and the content
scrolls right under them. Once something is under the bar, a soft fade appears at the top edge so the buttons stay easy
to read.

Use it for the screens of an app. For the header of a website, with a logo and links, use the [Navbar](navbar.md).

Import `@abgin/css/components/appbar.css` or `abgin/components/appbar.css` alongside the tokens and base stylesheet,
and the [Icon](icon.md) stylesheet for the icons. For Glass, also import `@abgin/css/glass/appbar.css`.

```html
<header class="appbar">
  <div class="appbar-leading">
    <a class="appbar-button" href="/library" aria-label="Back to Library">
      <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </a>
  </div>
  <h1 class="appbar-title">Playlists</h1>
  <div class="appbar-trailing">
    <div class="appbar-group">
      <button class="appbar-button" type="button" aria-label="Share">
        <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path d="M12 15V4M8 8l4-4 4 4M6 12v7h12v-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      </button>
      <button class="appbar-button" type="button" aria-label="More">
        <svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <circle cx="6" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="18" cy="12" r="1.5" />
        </svg>
      </button>
    </div>
  </div>
</header>
```

## Group the buttons

A button on its own is a round surface of its own. Put related icon buttons in a `.appbar-group` and they share one
capsule, the way iOS groups the actions of a screen. Give a button a word instead of an icon, such as "Done" or
"Edit", and it becomes a capsule that fits the word. Keep it to one group on each side; the bar is narrow on a phone.

## Add a large title

At the top of a list or an overview, iOS shows the name of the screen large, under the bar. When you scroll, it
slides away and the small title in the bar takes its place. Put a `.appbar-large-title` at the top of your content
and keep the `.appbar-title` in the bar, with the same text:

```html
<main>
  <h2 class="appbar-large-title" aria-hidden="true">Playlists</h2>
  …
</main>
```

The small title stays hidden until the large one has gone under the bar. Hide the large one from screen readers, as
above, so the name is read once.

## Show the scroll edge

The bar learns that content is under it from a small behavior:

```js
import { appbar } from "@abgin/ui/appbar";

appbar.mount(document.querySelector(".appbar"));
```

It adds `appbar-scrolled` to the bar as soon as the page scrolls, or, with a large title, once the title has gone
under the bar. `@abgin/ui/auto` mounts it for you. You can also set the class yourself, for example in a scrolling
pane of your own.

## Classes

| Class | Use |
|---|---|
| `appbar` | The bar. Use it on a `<header>`. It sticks to the top of the page. |
| `appbar-leading`, `appbar-trailing` | The two sides, for the back button and for actions. |
| `appbar-title` | The name of the screen, centered. |
| `appbar-group` | Icon buttons that share one capsule. |
| `appbar-button` | A round button or link, or a capsule with a word. |
| `appbar-large-title` | The large title at the top of the content. |
| `appbar-scrolled` | Content is under the bar: shows the scroll edge, and the small title when there is a large one. |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-appbar-button-size` | 44 px | Size of the buttons and the height of groups |
| `--ab-appbar-height` | 56 px | Minimum height of the bar |
| `--ab-appbar-inset` | 16 px or the safe area | Distance of the buttons from the screen edges. The large title lines up with your content instead. |
| `--ab-appbar-edge` | page color | The color the scroll edge fades from |
| `--ab-appbar-blur` | 12 px | How much the scroll edge blurs the content, in Glass |

## Accessibility

- Give every icon button an accessible name with `aria-label`, such as "Back to Library" or "Share".
- Use a heading for the title. If the page has a large title too, hide the large one from screen readers.
- Buttons are 44 px, the touch target iOS uses. Pressed, they shrink a little and spring back; with reduced motion
  they do not move.
- With reduced transparency or increased contrast, the scroll edge is a solid strip with a line under it.

## Direction

In right-to-left pages the leading side is on the right. Mirror the back arrow with `icon-flip` from the
[Icon](icon.md) component so it points the right way.

## Standard and glass

In Standard, buttons and groups are soft gray rounds over the content. With `data-appearance="glass"`, each group and
each lone button is a glass surface, and buttons in a group share its glass, so there is never glass on glass. The
scroll edge turns into a progressive blur, so content softens as it slides under the bar. It has no tint or edge of
its own, because it is where content fades out, not a surface.
