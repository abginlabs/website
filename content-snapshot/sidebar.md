---
id: "sidebar"
route: "/docs/components/sidebar/"
title: "Sidebar"
description: "A sidebar holds the main navigation of an app or a documentation site: a few sections, each with an icon and a label, and room for a logo, a main action, and a footer. On wide screens it sits beside the content. When space is tight, people can collapse it to a slim rail of icons and still reach every page."
kind: "component"
category: "Components"
group: "Navigation"
order: 76
sourcePath: "docs/components/sidebar.md"
sourceRevision: "3a3ff5726976e1062064cdc0509e415a23cd03d4"
frameworkVersion: "0.4.0"
releaseStatus: "stable"
componentId: "sidebar"
optional: true
---
# Sidebar

A sidebar holds the main navigation of an app or a documentation site: a few sections, each with an icon and a
label, and room for a logo, a main action, and a footer. On wide screens it sits beside the content. When space is
tight, people can collapse it to a slim rail of icons and still reach every page.

**Any screen.** On a phone, the [application shell](shell.md) slides it in from a menu button.

Import `@abgin/css/components/sidebar.css` or `abgin/components/sidebar.css` alongside the tokens and base stylesheet.
For Glass, also import `@abgin/styles/glass/sidebar.css`.

```html
<nav class="sidebar sidebar-floating" id="app-sidebar" aria-label="Main" data-persist="app-sidebar">
  <div class="sidebar-header">
    <a class="sidebar-brand" href="/">
      <img src="/logo.png" alt="" />
      <span class="sidebar-label">Design awesome <small>Pro plan</small></span>
    </a>
    <button class="btn btn-ghost btn-square btn-sm sidebar-toggle" type="button" aria-label="Collapse sidebar">
      <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M18 17l-5-5 5-5M11 17l-5-5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
    </button>
  </div>

  <a class="btn btn-primary sidebar-action" href="/projects/new">
    <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
    </svg>
    <span class="sidebar-label">New project</span>
  </a>

  <ul class="sidebar-menu">
    <li>
      <a class="sidebar-item" href="/templates" aria-current="page">
        <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" stroke="currentColor" stroke-width="1.5" />
        </svg>
        <span class="sidebar-label">Templates</span>
      </a>
    </li>
    <li>
      <a class="sidebar-item" href="/billing">
        <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path d="M3 7h18v10H3zM3 11h18" stroke="currentColor" stroke-width="1.5" />
        </svg>
        <span class="sidebar-label">Billing</span>
        <span class="badge badge-outline badge-success badge-sm sidebar-badge">Trial 7 days left</span>
      </a>
    </li>
  </ul>
</nav>
```

[Try it in the playground](../../examples/documentation/playground.html?component=sidebar), with every color, size, and
look, and its code for HTML, React, and Vue.

The example uses inline SVG so it works anywhere. In a real project, render icons from the set you use with
[`@abgin/icons`](icon.md#use-the-icons-from-your-set), for example Hugeicons or Font Awesome.

## Build it up from the parts you need

Every part is optional. A sidebar can be a single `.sidebar-menu`, or have all of these:

- **Header.** `.sidebar-header` holds the `.sidebar-brand` (a logo and a name, with an optional second line in
  `<small>`) and the `.sidebar-toggle` button.
- **Main action.** Add `.sidebar-action` to the button that starts the most common task, such as "New project" or
  "Search docs". Keep it to one.
- **Sections.** Use one `.sidebar-menu` list per section. Separate sections with an `<hr>`, or name them with a
  `.sidebar-title` heading.
- **Items.** Each `.sidebar-item` is a link with an icon and a `.sidebar-label`. Mark the current page with
  `aria-current="page"`. Add a `.sidebar-badge` for counts or a status.
- **Groups.** For a section with its own pages, use `<details class="sidebar-group">` with a `summary` that has the
  `sidebar-item` class, followed by a nested `.sidebar-menu`. It opens and closes without JavaScript.
- **Footer.** `.sidebar-footer` sits at the bottom, for an account item or settings.

## Collapse to a rail

Add `sidebar-collapsed` to show only the icons. The labels are hidden from view but stay the accessible names, so
screen readers still announce "Templates", not "link". Badges turn into small dots.

To let people switch, import the behavior and mount it on the sidebar:

```js
import { sidebar } from "@abgin/ui/sidebar";

sidebar.mount(document.querySelector(".sidebar"));
```

With the behavior, the `.sidebar-toggle` button collapses and expands the sidebar and keeps `aria-expanded` up to
date. A button elsewhere on the page works too if its `aria-controls` names the sidebar's `id`. In the rail, hovering
or focusing an item shows its label as a tooltip, and clicking a group opens the sidebar on that group. Add
`data-persist` with a storage key to remember the choice between visits. `@abgin/ui/auto` mounts the behavior for you.

The state is just the `sidebar-collapsed` class, so you can also set it from your own code, a server template, or a
framework such as React or Vue. Listen for `abgin:sidebar` on the sidebar to react when it changes; `event.detail`
tells you whether it is collapsed now. `setCollapsed(element, force)` from the same module changes it from code.

## Placement

- **Docked** (default): full height, with a divider on its inline end. Put it in a flex or grid row next to the
  content.
- **Floating**: `sidebar-floating` insets it from the edges with rounded corners and a shadow, like iPadOS and the
  reference designs. This is the best look for Glass.
- **Sticky**: `sidebar-sticky` keeps it in view while the page scrolls, and limits its height to the viewport so long
  menus scroll inside it.

## Classes

| Class | Use |
|---|---|
| `sidebar` | The panel. Use it on `<nav aria-label="…">`, or on `<aside>` when it holds more than navigation. |
| `sidebar-header`, `sidebar-brand`, `sidebar-toggle` | The top row: logo and name, and the collapse button. |
| `sidebar-action` | The main action button. |
| `sidebar-menu`, `sidebar-item`, `sidebar-label`, `sidebar-badge` | A list of items, each with an icon, a label, and an optional badge. |
| `sidebar-title` | A section heading. |
| `sidebar-group` | A `<details>` element that holds a nested list. |
| `sidebar-footer` | The bottom area. |
| `sidebar-collapsed` | Shows the rail of icons. |
| `sidebar-floating`, `sidebar-sticky` | Placement. |
| `sidebar-xs`, `sidebar-sm`, `sidebar-md`, `sidebar-lg`, `sidebar-xl` | Item height and text size from the control scale. `md` is the default. |
| `sidebar-primary`, `sidebar-secondary`, `sidebar-accent`, `sidebar-neutral`, `sidebar-info`, `sidebar-success`, `sidebar-warning`, `sidebar-error` | Color of the current page's pill. `primary` is the default. |

## How it moves

| Moment | What you see |
|---|---|
| Collapse or expand | The sidebar narrows to a rail or widens again, and the page follows. The toggle's chevrons turn around |
| Open a group | The chevron turns. The items show at once |
| Hover an item | It tints |
| Press an item | It tints a little more |
| Keyboard focus | A focus ring fades in |
| Disabled | Faded, no press |

With reduced motion the width and the chevrons change at once.

## Customize it

Every measurement and color is a token, so you can change the look without new selectors. Set tokens on the sidebar
or on any ancestor.

| Token | Default | What it changes |
|---|---|---|
| `--ab-sidebar-width` | `17rem` | Width when expanded |
| `--ab-sidebar-rail-width` | item height plus padding | Width when collapsed |
| `--ab-sidebar-inset` | `12px` | Padding inside the panel |
| `--ab-sidebar-gap` | `--ab-gap-tight` (6px) | Space between items |
| `--ab-sidebar-icon-size` | `1.25em` | Size of icons in items |
| `--ab-sidebar-radius`, `--ab-sidebar-item-radius` | `0`, concentric | Corners of the panel and of the items |
| `--ab-sidebar-bg`, `--ab-sidebar-fg`, `--ab-sidebar-border`, `--ab-sidebar-shadow` | theme colors | Panel colors |
| `--ab-sidebar-current-bg`, `--ab-sidebar-current-fg` | soft primary | The current page |
| `--ab-sidebar-badge-margin` | `0` | Set to `auto` to push badges to the end of the row |
| `--ab-sidebar-color` | primary | The tint of the current page. The color classes set it |
| `--ab-sidebar-height` | `--ab-control-height-md` | The height of a row, and the width of the collapsed rail. The size classes set it |
| `--ab-sidebar-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it |
| `--ab-sidebar-muted` | the quiet text color | Section titles, the second line of the brand, and disabled rows |
| `--ab-sidebar-item-bg` | `transparent` | The fill of a row. Hover, press, and the current page change it |
| `--ab-sidebar-brand-size` | 1.2 × the row height | The size of the logo |

```css
.sidebar {
  --ab-sidebar-width: 15rem;
  --ab-sidebar-current-bg: color-mix(in oklab, var(--ab-color-accent) 20%, transparent);
}
```

## Disabled

An item people can't open yet takes `aria-disabled="true"`. It fades and doesn't follow its link, but it stays in the
list, so people know it exists.

## Do and don't

| Do | Don't |
|---|---|
| Group links under short section titles. | Nest links more than one level deep. |
| Mark the current page. | Show icons without words, unless the sidebar is collapsed to a rail. |

## Accessibility

- Give the `<nav>` an `aria-label` that says what it navigates, such as "Main" or "Documentation".
- Mark the current page with `aria-current="page"` on its item. The item gets a line at its start and a
  heavier weight besides the soft fill, so the state does not depend on color.
- Give the toggle an `aria-label`, such as "Collapse sidebar". The behavior adds `aria-expanded`.
- Decorative icons take `aria-hidden="true"`. The `.sidebar-label` is the name of each item, also in the rail.
- Items are at least 24 px tall, and 44 px on touch screens. With increased contrast the panel and the current item
  get solid outlines, and forced colors use the system highlight.

## Direction

The sidebar uses logical properties. In right-to-left pages its divider, padding, badges, and tooltips move to the
other side, and the toggle's chevrons point the other way. Put it first in the row and the layout mirrors with `dir`.

## Standard and glass

In Standard, the sidebar is a solid panel in the theme's base color. With `data-style="glass"`, it becomes a bar
surface: CSS glass in the `lite` quality and optical glass in `balanced` and `ultra`, over a declared
[Background](../BACKGROUND.md). Buttons and badges inside it draw no glass of their own, which avoids glass on glass.
Large glass panels read best with `data-material="frosted"` on the sidebar. For the see-through look of iOS 27, use
`data-material="vivid"` and import `@abgin/styles/glass/vivid.css`: the artwork behind the sidebar shows through, softened,
and the labels switch to the full text color so they stay as readable as on the other materials. The current item's highlight follows the
text color, so it adapts to light and dark backdrops along with the labels.
