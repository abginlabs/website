---
id: "combobox"
route: "/docs/components/combobox/"
title: "Combobox"
description: "A combobox is a text field that suggests what to type. As you type, a list under the field keeps only the suggestions that match, and you pick one with a tap, a click, or the arrow keys and Enter. Use it for a city, a person, a tag, or anything else with many likely answers where people may still type their own."
kind: "component"
category: "Components"
group: "Form controls"
order: 27
sourcePath: "docs/components/combobox.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "combobox"
optional: true
---
# Combobox

A combobox is a text field that suggests what to type. As you type, a list under the field keeps only the
suggestions that match, and you pick one with a tap, a click, or the arrow keys and Enter. Use it for a city, a
person, a tag, or anything else with many likely answers where people may still type their own.

The same component chooses too. Around a `<select>` it is [a select you can search](#a-select-you-can-search), around
a `<select multiple>` it [chooses many](#choose-many) with chips, and around an `<input data-tags>` it makes
[tags](#tags). It can take [only a value from its list](#only-from-the-list), and the options can come
[from your application](#options-from-your-application). In every case the control in your HTML stays in the form and
sends what it always sends, and without the script it is the browser's own.

**Any screen.**

Import `@abgin/css/components/combobox.css` or `abgin/components/combobox.css` alongside the tokens and base
stylesheet. For the glass look, also import `@abgin/styles/glass/combobox.css`. The list needs `@abgin/ui/combobox`, or
`@abgin/ui/auto`, which loads it when a page has a combobox.

```html
<label for="city" class="field-label">City</label>
<div class="combobox">
  <input class="input" id="city" name="city" list="cities">
  <datalist id="cities">
    <option value="Tehran"></option>
    <option value="Tabriz"></option>
    <option value="Isfahan"></option>
    <option value="Shiraz"></option>
  </datalist>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=combobox), with every color, size, and
look, and its code for HTML, React, and Vue.

```js
import { combobox } from "@abgin/ui/combobox";

for (const element of document.querySelectorAll(".combobox")) combobox.mount(element);
```

The suggestions are a plain `<datalist>`, so the field works before the script loads, or without it: the browser
shows them in a popup of its own. The script shows them in a list that matches the rest of the page instead.

The value is whatever is in the field. A suggestion only fills it in, so people can always type something that is
not on the list. To make them pick from the list, add [`data-strict`](#only-from-the-list), or use
[a select you can search](#a-select-you-can-search).

## When to use it

- For long lists of likely answers, like cities or people. For a handful of choices, a [select](select.md) or a
  [segmented control](segmented.md) shows them all at once.
- When typing is quicker than scrolling. For a date, use a [calendar](calendar.md).
- For search, a [search field](search.md) with its own results list usually fits better.

## How it works

- A click in the field shows every suggestion. Typing keeps the ones that contain what you typed anywhere, ignoring
  capital letters and accents, so "zur" finds "Zürich".
- ArrowDown and ArrowUp move through the list, and go round at the ends. Alt+ArrowDown opens the list without
  moving in it, and Alt+ArrowUp closes it.
- Enter or a click puts the suggestion in the field and closes the list. Enter with no suggestion marked sends the
  form as usual.
- Escape, Tab, or a click anywhere else closes the list. Escape in a [modal](modal.md) closes only the list, and the
  next Escape closes the modal.
- When nothing matches, or the only match is already in the field, the list stays closed.
- Only this list shows. The script takes the `list` off the field, and sets `autocomplete="abgin-off"` on every
  field it types in: Chrome and Firefox show saved addresses over a field they take for a city even with `"off"`, and a
  value they don't know stops them. An `autocomplete` of your own, other than `"off"`, stays. Accessibility checkers
  such as axe call `"abgin-off"` an invalid value; that is a choice. The fields that ask for your own details, like a
  name or an address, keep a real value when you give them one.

## Suggestions with a detail

Text inside an option, or its `label`, shows in gray under the value. The value is what goes in the field, and
typing matches both.

```html
<datalist id="people">
  <option value="mina@example.com">Mina Rahimi</option>
  <option value="arash@example.com">Arash Karimi</option>
</datalist>
```

A disabled `<option>` never shows.

## A select you can search

Put a `<select>` in the combobox. The script hides it and puts a field in its place that shows the choice. A click,
Enter, Space, or an arrow key opens the options in a panel with a search box at the top, and a letter typed on the field
starts the search with it.

```html
<label for="country" class="field-label">Country</label>
<div class="combobox">
  <select class="select" id="country" name="country">
    <option value="">Choose a country</option>
    <optgroup label="Asia">
      <option value="ir" data-detail="Tehran">Iran</option>
      <option value="jp" data-detail="Tokyo">Japan</option>
    </optgroup>
    <optgroup label="Europe">
      <option value="fr" data-detail="Paris" disabled>France</option>
      <option value="de" data-detail="Berlin">Germany</option>
    </optgroup>
  </select>
</div>
```

- The option with an empty value is what the field says while nothing is chosen.
- Each `<optgroup>` is a group with its label as a header. A disabled option or group shows, but cannot be chosen.
- `data-detail` is a second line under the option. `data-image` is a picture at its start, and `data-avatar` a round
  one for a person: a URL, or nothing for the initials of its name.
- Typing keeps the options whose name or second line contains the text anywhere, ignoring capital letters and
  accents, and marks the part that matches. When nothing does, the panel says "No matches".
- ArrowDown and ArrowUp move past what cannot be chosen and go round at the ends; Home and End go to the first and last.
  Enter or a click chooses and closes the panel. Escape, Tab, or a click anywhere else closes it without choosing.
- The `<select>` gets the choice, and fires `input` and `change`. A change you make to the select or its options,
  or a reset of its form, shows in the field at once.

## Choose many

With `<select multiple>` each choice is a chip in the field, and the panel stays open while people choose.

```html
<label for="reviewers" class="field-label">Reviewers</label>
<div class="combobox">
  <select class="select" id="reviewers" name="reviewers" multiple data-max="4">
    <option value="mina" data-avatar selected>Mina Rahimi</option>
    <option value="arash" data-avatar>Arash Karimi</option>
    <option value="sara" data-avatar>Sara Ahmadi</option>
  </select>
</div>
```

- Enter or a click on an option chooses it, or takes it away when it is chosen already.
- A chip's × takes it away, and so does Backspace on the field, or in the empty search box, for the last chip.
- The chips that don't fit on one line are counted instead: "+2".
- Under the options the panel counts the choices and has two actions, Select all (of what the search shows) and Clear.
- `data-max` is the most people can choose. Once it is full the other options cannot be chosen, and the count says
  "3 of 4".
- `data-placeholder` on the select is what the field says while nothing is chosen.

## Tags

An `<input data-tags>` makes a chip of each word people type. The input stays in the form, with the tags joined by a
comma and a space: `design, ui, motion`.

```html
<label for="topics" class="field-label">Topics</label>
<div class="combobox">
  <input class="input" id="topics" name="topics" data-tags data-max="8" list="ideas" placeholder="Add a topic">
  <datalist id="ideas">
    <option value="research"></option>
    <option value="motion"></option>
  </datalist>
</div>
```

- Enter or a comma makes a tag of what is typed, and a paste makes one of each part between commas, semicolons, tabs,
  or lines. What is left when people leave the field is a tag too.
- Backspace in the empty field takes the last tag, and a chip's × takes its own.
- The same tag twice, ignoring capital letters and accents, is refused with a small shake of the one there already.
  `data-duplicates="allow"` lets it in.
- `data-max` is the most tags; once it is full the field takes no more.
- A `list` suggests tags, without those that are there already.

## Only from the list

`data-strict` on a field with a datalist takes only a value that is in the list. Anything else makes the field
invalid, like a `required` field left empty, so it shows its error in the [field](field.md)'s way and the form is not
sent. What matches a suggestion but for capital letters or accents is written as the list has it.

```html
<div class="field field-validate" data-strict="Pick a branch from the list.">
  <label for="branch" class="field-label">Branch</label>
  <div class="combobox">
    <input class="input" id="branch" name="branch" list="branches" data-strict required>
    <datalist id="branches">
      <option value="main"></option>
      <option value="develop"></option>
    </datalist>
  </div>
  <p class="field-error">Pick a branch from the list.</p>
</div>
```

The words of the error are `data-strict` on the `.field`, or on the combobox. An empty field is left to `required`.

## Options from your application

Abgin never fetches anything. With `data-options="server"` the combobox asks your application for options instead of
searching them itself: a moment after the last key it fires `abgin:options` on the combobox, with the text in
`detail.query`. It shows that it waits until the options change. Fill them in, and set `data-more` on the combobox when
there are more: a "Load more" row asks for them, with `detail.more` set to `true`.

```js
const combobox = document.querySelector("#assignee");
const select = combobox.querySelector("select");

combobox.addEventListener("abgin:options", async (event) => {
  const { query, more } = event.detail;
  const page = more ? select.options.length : 0;
  const response = await fetch(`/people?q=${encodeURIComponent(query)}&from=${page}`);
  const { people, hasMore } = await response.json();
  // Keep what is chosen, and replace the rest.
  if (!more) for (const option of [...select.options]) if (!option.selected) option.remove();
  select.append(...people.map((person) => new Option(person.name, person.id)));
  combobox.toggleAttribute("data-more", hasMore);
});
```

It works the same on a datalist field: fill the datalist. The panel opens on the first click and asks for the first
options with an empty `query`. Only the newest answer matters: change the options for that one, and ignore an older
one that comes late.

## On a phone

On a screen narrower than 40rem the panel of a select is a sheet at the bottom of the screen, with the search box at
its top and the page dimmed behind it. A tap on the page closes it.

## Words

Every word the combobox shows can be changed with an attribute on the combobox, for any language. `{count}`, `{max}`,
and `{item}` take a value.

| Attribute | Default |
|---|---|
| `data-search` | Search |
| `data-empty` | No matches |
| `data-loading` | Loading… |
| `data-load` | Load more |
| `data-all`, `data-none` | Select all, Clear |
| `data-count`, `data-chosen` | {count} of {max}, {count} chosen |
| `data-overflow` | +{count} |
| `data-remove` | Remove {item} |
| `data-placeholder` | Choose |
| `data-strict` | Pick one from the list. |

## Classes

Element: a `<div>` around an `<input list>` and its `<datalist>`, a `<select>`, or an `<input data-tags>`. JavaScript:
optional, `@abgin/ui/combobox`. A select or tags also need the [chip](chip.md) and [button](button.md) stylesheets.

| Class | Use |
|---|---|
| `combobox` | Base class, on the `<div>` around the field and its datalist. |
| `combobox-list` | The list under the field. The script makes it; you never write it. |
| `combobox-option` | One suggestion in the list. The script makes these too. |
| `combobox-field` | The field the script puts in place of a select, or around tags. |
| `combobox-value`, `combobox-placeholder` | What the field of a select shows: the choice, or the words for none. |
| `combobox-chip`, `combobox-chip-text`, `combobox-remove` | A chip for each choice or tag, and its remove button. |
| `combobox-more` | How many more are chosen than the field shows. |
| `combobox-tags`, `combobox-type` | The field of tags, and the input you type them in. |
| `combobox-native` | The select or input the script stands in for, still in the form. |
| `combobox-panel`, `combobox-head`, `combobox-search`, `combobox-scroll` | The panel of a select, its search box, and the part that scrolls. |
| `combobox-group`, `combobox-header`, `combobox-text` | A group of options with its header, and the words of an option. |
| `combobox-picture` | Sizes the picture of an option, an [avatar](avatar.md) the script writes: square for `data-image`, round for `data-avatar`. |
| `combobox-match` | What matches the search. |
| `combobox-empty`, `combobox-loading` | No matches, and waiting for your application. |
| `combobox-load` | What asks for more: a [button](button.md), `btn btn-ghost btn-block`, under the options of a select, and a row in a list of suggestions. The script makes it. |
| `combobox-foot`, `combobox-count` | Under the options of a select of many: how many, and the actions for all. |

The field is an [input](input.md), so its classes work as usual: `input-sm` for a smaller field, `input-error` for
one with a problem.

## How it moves

| Moment | What you see |
|---|---|
| The list opens | It grows a little out of the field and fades in, on the smooth spring |
| The list closes | It fades out a little faster, shrinking back toward the field |
| A suggestion is marked | Its gray fill fades in (`--ab-duration-fast`) |
| The arrow of a select | Turns over as the panel opens, on the snappy spring |
| A chip comes | It pops in on the snappy spring |
| A chip goes | It shrinks and fades (`--ab-duration-fast`), and the chips after it move up together |
| The sheet on a phone | Slides up from the bottom edge on the smooth spring, over a dimmed page |

The list opens again with every letter you type, so it only grows from 94% of its size, not from half like a menu.
With reduced motion it appears and goes at once, and so do the
chips and the sheet.

## Events

Picking a suggestion fires `input` and then `change` on the field, the same events typing and leaving the field
fire. A form, a validator, or a framework sees no difference. A select or tags fire them on the `<select>` or the
`<input>` in your HTML.

| Event | On | When | `detail` |
|---|---|---|---|
| `abgin:options` | the combobox | With `data-options="server"`, a moment after the last key, or at once for more | `{ query, more }` |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-combobox-max-block` | `18rem` | The tallest the list gets before it scrolls. |
| `--ab-combobox-max-size` | `24rem` | The widest the list gets. It is never narrower than the field. |
| `--ab-combobox-inset` | `6px` | The space around the suggestions inside the list. |
| `--ab-combobox-offset` | `--ab-gap-tight` (6px) | The gap between the field and the list. |
| `--ab-combobox-radius` | `--ab-radius-container` | The corners of the list, as round as its rows leave room for ([room at the corners](../spec/DESIGN_TOKENS.md#room-at-the-corners)). |
| `--ab-combobox-bg`, `--ab-combobox-fg`, `--ab-combobox-border`, `--ab-combobox-shadow` | the menu's | The colors and shadow of the list. |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-combobox-face` | Unset | The combobox: its painted face |

## Do and don't

| Do | Don't |
|---|---|
| Use it when there are too many options to scroll and people know what to type, like a city. | Use it for a handful of options. A [select](select.md) or a [segmented control](segmented.md) is quicker. |
| Give it a visible label. | Use the placeholder as the label. It disappears as soon as people type. |

## Accessibility

- The field becomes a combobox for screen readers, which say when the list is open. The list gets the name of the
  field's label, so give the field a `<label>` or `aria-label`.
- The focus stays in the field the whole time, so people can keep typing. The arrow keys mark a suggestion with
  `aria-activedescendant`, and screen readers read it out.
- The script turns off the browser's own autofill list for the field, so the two lists never cover each other.
- The field of a select is a combobox that opens a list box, named by the label of the select; the label still moves
  the focus to it. In the panel the focus is in the search box, and the arrow keys mark an option with
  `aria-activedescendant`. A select of many is a list box with more than one choice, and each option says whether it is
  chosen. Groups have their header as their name.
- A chip's × is named "Remove" and the name of the chip, and the keyboard reaches it with Backspace instead of Tab, so
  a field with many chips is one stop.
- "No matches" is said by screen readers when it shows.
- A disabled or read-only field shows no list.
- Each suggestion is at least 44 px tall on touch screens, like the items of a [menu](menu.md).

## Direction

The list lines up with the start edge of the field: the left edge in left-to-right text, the right edge in
right-to-left. Chips, the arrow of a select, and the line of the chosen option follow too. Near the bottom of the window it opens above the field instead.

## Standard and glass

In Standard the list is a solid panel with a shadow, like a [dropdown](dropdown.md) menu. With
`data-style="glass"` it is a glass panel. With reduced transparency it turns back into a solid one.
