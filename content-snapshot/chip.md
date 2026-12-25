---
id: "chip"
route: "/docs/components/chip/"
title: "Chip"
description: "Use a chip for a filter you turn on and off, a choice among a few, or a value you can remove, like the filter capsules and the search tokens on iPhone. A badge only shows something; a chip is something you press."
kind: "component"
category: "Components"
group: "Actions"
order: 15
sourcePath: "docs/components/chip.md"
sourceRevision: "e62ee81f59eb0713dc1db9c462a1bb31a2dee409"
frameworkVersion: "0.5.0"
releaseStatus: "stable"
componentId: "chip"
optional: true
---
# Chip

Use a chip for a filter you turn on and off, a choice among a few, or a value you can remove, like the filter capsules
and the search tokens on iPhone. A [badge](badge.md) only shows something; a chip is something you press.

**Any screen.** Chips wrap onto more lines on a narrow screen.

```html
<fieldset class="chip-group">
  <legend class="visually-hidden">Show</legend>
  <label class="chip"><input type="checkbox" name="show" value="unread" checked /> Unread</label>
  <label class="chip"><input type="checkbox" name="show" value="flagged" /> Flagged</label>
</fieldset>

<span class="chip">Mina Rahimi<button type="button" class="chip-remove" aria-label="Remove Mina Rahimi"></button></span>
```

[Try it in the playground](../../examples/documentation/playground.html?component=chip), with every color, size, and
look, and its code for HTML, React, and Vue.

The [data entry example](../../examples/documentation/data-entry.html#chip) picks what to check for with filter chips
and lists the watchers of a review as chips you can remove.

## Classes

Element: a `<label>` around a checkbox or radio button, a `<button aria-pressed>`, or a `<span>` with a remove button.
JavaScript: none.

| Class | Meaning |
|---|---|
| `chip` | Base class. Off it is a soft gray capsule; on it fills with its color |
| `chip-primary`, `chip-secondary`, `chip-accent`, `chip-neutral`, `chip-info`, `chip-success`, `chip-warning`, `chip-error` | The color it fills with when on; `primary` is the default |
| `chip-xs`, `chip-sm`, `chip-md`, `chip-lg`, `chip-xl` | Size; `md` is the default, as tall as a small button |
| `chip-soft` | On is a light wash of the color, with the color as text |
| `chip-outline` | Off is a thin line instead of the gray; on is a line in the color |
| `chip-remove` | The remove button at the end of a value. Leave it empty and it draws a cross |
| `chip-group` | A row of chips that wraps. Use it on a `<fieldset>` or a `<div>` |
| `chip-filter` | A row of radio button chips where you pick one. It keeps to one line and scrolls sideways, and the chosen chip shows a check. Use it on a `<fieldset>` in a `<form>` |
| `chip-reset` | A quiet chip with a cross at the end of a `chip-filter` or `chip-group`, on a `<button type="reset">`. It shows only once the choice has changed |

## Three kinds

- **Filter.** A checkbox inside the label. The checkbox covers the chip, takes the clicks and the focus, and stays
  invisible. A form sends it like any checkbox, so filters work without a script.
- **Choice.** Radio buttons with the same `name`, for one choice among a few, such as All, Photos, and Videos.
- **Value.** A `<span class="chip">` with a `chip-remove` button, such as a person added to a list. A script removes
  the chip when the button is pressed; see [Accessibility](#accessibility) for where the focus goes.

A `<button class="chip" aria-pressed="false">` is a filter too, for a page where a script applies it right away. Set
`aria-pressed="true"` when it is on. `aria-selected="true"` turns a chip on in a listbox or a grid.

### A row of filters

For one choice among many, such as the kind of a search result, put radio button chips in a `chip-filter`. The row
keeps to one line and scrolls sideways when it runs out of room, as on a phone, and the chosen chip shows a check
besides its color. A reset chip at the end takes the row back to the chip that was chosen when the page opened. It
shows only once the choice has changed, and it needs no script: the form resets it.

```html
<form>
  <fieldset class="chip-filter">
    <legend class="visually-hidden">Show</legend>
    <label class="chip"><input type="radio" name="kind" value="all" checked /> All</label>
    <label class="chip"><input type="radio" name="kind" value="photos" /> Photos</label>
    <label class="chip"><input type="radio" name="kind" value="videos" /> Videos</label>
    <label class="chip"><input type="radio" name="kind" value="files" /> Files</label>
    <button type="reset" class="chip chip-reset">Clear</button>
  </fieldset>
</form>
```

A reset chip works in a `chip-group` of checkboxes too.

The browser brings the chip you move to with the arrow keys into view. Safari leaves one that is already partly in view
where it is, so its end can stay cut off. `@abgin/ui/chip-filter`, which `autoInit` starts by itself, brings the whole
chosen chip into view, in the row only: smoothly, or at once with reduced motion, and from right to left too. The row
works without it.

A picture or an [avatar](avatar.md) at the start of a chip shrinks to fit and hugs the round end. An
[icon](icon.md) takes the size of the text.

## How it moves

| Moment | What you see |
|---|---|
| Hover | It darkens a little, fast (`--ab-duration-fast`) |
| Press | It squeezes to 96% and springs back (`snappy` spring) |
| On and off | The fill and text color fade, fast |
| Keyboard focus | The focus ring fades in around the capsule |
| A filter is chosen | Its check grows in (`snappy` spring) |
| The choice changes | The reset chip grows in at the end of the row; it shrinks away when the row is back as it was |

With reduced motion the colors still change, but it doesn't squeeze, and the check and the reset chip only appear.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-chip-color` | primary | The fill when on |
| `--ab-chip-content` | primary content | The text when on |
| `--ab-chip-fill` | the text color at 8% | The gray when off. It is see-through, so it works on any surface |
| `--ab-chip-border` | `transparent` | The line around it |
| `--ab-chip-height` | `--ab-control-height-sm` | How tall it is |
| `--ab-chip-padding` | `--ab-control-padding-sm` | The space at each end |
| `--ab-chip-font-size` | `--ab-control-text-sm` | The size of the text |
| `--ab-chip-radius` | `--ab-radius-pill` | The corners |
| `--ab-chip-icon` | `1.15em` | The size of an icon inside |
| `--ab-chip-target` | `24px`, `44px` for a finger | The height that reacts to a press. It reaches past the capsule without making it look bigger |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-chip-depth`, `--ab-chip-face`, `--ab-chip-ink-shadow`, `--ab-chip-motion`, `--ab-chip-origin`, `--ab-chip-transform`, `--ab-chip-translate`, `--ab-chip-weight` | Unset | The chip: its shadow, painted face, letter shadow, motion, transform origin, transform, shift and font weight |
| `--ab-chip-soft-depth`, `--ab-chip-soft-face` | Unset | The soft: its shadow and painted face |

## Do and don't

| Do | Don't |
|---|---|
| Use chips to filter a list or to show what someone picked, like tags. | Use a chip as the main action of a screen. That is a [button](button.md). |
| Keep labels to one or two words. | Mix filter chips and removable chips in one group. |
| Give a remove button a label that names the chip: "Remove Mina". | Show so many chips that they wrap over several lines. Add a search instead. |

## Accessibility

- Name a group of filters with a `<fieldset>` and a `<legend>`, which can be visually hidden, such as "Show". A screen
  reader then says "Unread, checkbox, checked, Show".
- Give each `chip-remove` a name with the value in it, such as "Remove Mina Rahimi". After it removes a chip, move the
  focus to the next remove button, or to the group when it was the last one, so the keyboard doesn't lose its place.
  Say what happened in a `role="status"` message.
- A list of values reads best as a list: `role="list"` on the group and `role="listitem"` on each chip.
- In a `chip-filter`, the arrow keys move the choice along the row, and the row scrolls to keep the chosen chip in
  view. The reset button is the next Tab stop. Name it for what it does, such as "Clear" or "Show all".
- On is not shown by color alone: the gray turns into a solid fill, and in a `chip-filter` a check. In forced colors an on chip is the highlight color,
  and every chip has a border.
- The capsule is 32 px tall, but it reacts to a press 44 px tall on a touch screen, and 24 px with a mouse.

## Direction

Right to left, chips start on the right, a picture sits at the right end, and the remove button at the left end. A
`chip-filter` scrolls from the right, and its check sits at the right end of the chosen chip.

## Standard and glass

Chips look the same in both appearances. Their gray is see-through, so on a glass bar or a [sheet](sheet.md) the glass
shows through a chip that is off.

## Disabled

Put `disabled` on the checkbox or radio button inside, or on the button. A `<button>` can use `aria-disabled="true"`
instead when it must stay focusable. A disabled chip fades and stops answering the pointer.

## Unsupported

The `ghost` and `link` variants, and shapes: a chip is always a capsule unless you set `--ab-chip-radius`.

## Limits

A chip keeps its text on one line. A very long value is cut by the edge of the screen; keep values short, or show the
full text elsewhere.
