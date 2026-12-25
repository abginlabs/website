---
id: "search"
route: "/docs/components/search/"
title: "Search field"
description: "A search field is where people type to find something: a song, a setting, a page of your docs. It is a rounded capsule with a magnifying glass, as on iOS, and once there is text a small clear button appears at the end. It is a real search form, so pressing Enter submits it, and it works without JavaScript."
kind: "component"
category: "Components"
group: "Form controls"
order: 38
sourcePath: "docs/components/search.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "search"
optional: true
---
# Search field

A search field is where people type to find something: a song, a setting, a page of your docs. It is a rounded
capsule with a magnifying glass, as on iOS, and once there is text a small clear button appears at the end. It is a
real search form, so pressing Enter submits it, and it works without JavaScript.

**Any screen.**

Import `@abgin/css/components/search.css` or `abgin/components/search.css` alongside the tokens and base
stylesheet. For Glass, also import `@abgin/styles/glass/search.css`.

```html
<form class="search" role="search" action="/search">
  <svg class="search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d="M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l4 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
  </svg>
  <input class="search-input" type="search" name="q" placeholder="Search" aria-label="Search" />
  <button class="search-clear" type="reset" aria-label="Clear search"></button>
</form>
```

[Try it in the playground](../../examples/documentation/playground.html?component=search), with every color, size, and
look, and its code for HTML, React, and Vue.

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
| `search-clear` | The clear button, a `<button type="reset">`. It shows only while there is text. Left empty, it draws the clear mark the input group shares; put an icon of yours inside for another. |
| `search-xs`, `search-sm`, `search-md`, `search-lg`, `search-xl` | Height and text size from the control scale. `md` is the default. |

## How it moves

| Moment | What you see |
|---|---|
| Focus | The field shows its focus ring as a whole, fading in |
| Type | The clear button appears at once |
| Disabled | Faded, nothing answers the pointer |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-search-bg` | a soft gray from the text color | The fill of the capsule |
| `--ab-search-radius` | pill | The corners |
| `--ab-search-height`, `--ab-search-font-size` | from the size | Height and text size |
| `--ab-search-shadow` | none | A shadow under the capsule |
| `--ab-search-border` | none, or the edge of the look | The line around the capsule |

## Disabled

Put `disabled` on the input, or on a fieldset around the form. The capsule fades, as on iOS, and the clear button goes
away.

```html
<input class="search-input" type="search" aria-label="Search" disabled />
```

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-search-focus-motion`, `--ab-search-press-motion` | Unset | The search: its motion when focused and motion when pressed |
| `--ab-search-icon-filter`, `--ab-search-icon-ink` | Unset | The icon: its filter and letter color |

## Do and don't

| Do | Don't |
|---|---|
| Put it where people look for it: at the top of a list, or in the bar. | Hide search behind an icon when finding things is the main task. |
| Say what can be found in the placeholder: "Search songs". | Clear what people typed when nothing is found. |

## Accessibility

- Give the input a name with `aria-label`, such as "Search" or "Search the docs". The placeholder is not a name.
- Give the clear button a name too, such as "Clear search". It is a real button and can be reached with Tab.
- The capsule shows the focus ring as a whole when people move to the field with the keyboard.
- With increased contrast the capsule gets a solid outline.

## Direction

The magnifying glass is at the start and the clear button at the end, so they swap sides in right-to-left pages.

## Standard and glass

In Standard, the field is a soft gray capsule. With `data-style="glass"`, it becomes a glass bar on its own, like
the search field at the bottom of iOS. Inside a glass bar or sidebar it draws no glass of its own, so there is never
glass on glass.
