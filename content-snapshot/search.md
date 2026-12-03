---
id: "search"
route: "/docs/components/search/"
title: "Search field"
description: "A search field is where people type to find something: a song, a setting, a page of your docs. It is a rounded capsule with a magnifying glass, as on iOS, and once there is text a small clear button appears at the end. It is a real search form, so pressing Enter submits it, and it works without JavaScript."
kind: "component"
category: "Components"
group: "Optional presentation components"
order: 41
sourcePath: "docs/components/search.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
componentId: "search"
optional: true
---
# Search field

A search field is where people type to find something: a song, a setting, a page of your docs. It is a rounded
capsule with a magnifying glass, as on iOS, and once there is text a small clear button appears at the end. It is a
real search form, so pressing Enter submits it, and it works without JavaScript.

Import `@abgin/css/components/search.css` or `abgin/components/search.css` alongside the tokens and base
stylesheet. For Glass, also import `@abgin/css/glass/search.css`.

```html
<form class="search" role="search" action="/search">
  <svg class="search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d="M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l4 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
  </svg>
  <input class="search-input" type="search" name="q" placeholder="Search" aria-label="Search" />
  <button class="search-clear" type="reset" aria-label="Clear search">
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M9 9l6 6M15 9l-6 6" stroke="var(--ab-color-base-100)" stroke-width="1.75" stroke-linecap="round" />
    </svg>
  </button>
</form>
```

The clear button is a reset button, so it clears the field by itself. Keep the search input the only field in the
form, so the reset clears nothing else.

## Search as people type

To show results while people type, listen for `input` on the field and filter your list. Listen for `reset` on the
form to show everything again when the clear button is pressed.

```js
const form = document.querySelector(".search");
const field = form.querySelector(".search-input");

field.addEventListener("input", () => filter(field.value));
form.addEventListener("reset", () => filter(""));
```

## Placement

- **At the top of a list**, under the [App bar](appbar.md) and its large title, as in Mail or Settings.
- **At the bottom of the screen**, within reach of the thumb, as iOS does for search across an app. Use the round
  search button of the [Tab bar](tabbar.md) to open a page with the field.
- **In a sidebar**, at the top, to search the navigation.

## Classes

| Class | Use |
|---|---|
| `search` | The capsule. Use it on a `<form role="search">`. |
| `search-icon` | The magnifying glass at the start. |
| `search-input` | The `<input type="search">`. Give it an accessible name with `aria-label`. |
| `search-clear` | The clear button, a `<button type="reset">`. It shows only while there is text. |
| `search-xs`, `search-sm`, `search-md`, `search-lg`, `search-xl` | Height and text size from the control scale. `md` is the default. |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-search-bg` | a soft gray from the text color | The fill of the capsule |
| `--ab-search-radius` | pill | The corners |
| `--ab-search-height`, `--ab-search-font-size` | from the size | Height and text size |

## Accessibility

- Give the input a name with `aria-label`, such as "Search" or "Search the docs". The placeholder is not a name.
- Give the clear button a name too, such as "Clear search". It is a real button and can be reached with Tab.
- The capsule shows the focus ring as a whole when people move to the field with the keyboard.
- With increased contrast the capsule gets a solid outline.

## Direction

The magnifying glass is at the start and the clear button at the end, so they swap sides in right-to-left pages.

## Standard and glass

In Standard, the field is a soft gray capsule. With `data-appearance="glass"`, it becomes a glass bar on its own, like
the search field at the bottom of iOS. Inside a glass bar or sidebar it draws no glass of its own, so there is never
glass on glass.
