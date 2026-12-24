---
id: "button-extra"
route: "/docs/components/button-extra/"
title: "Button extras"
description: "Small parts that go inside a button: a second line, a count, a dot for something new, a key that does the same, a mark for a link that opens a new tab, and a label that folds away where there is no room. And a dashed line for a button that adds something, a split button with a menu of other ways, careful actions that you hold or press twice, and a copy button that says it copied."
kind: "component"
category: "Components"
group: "Actions"
order: 13
sourcePath: "docs/components/button-extra.md"
sourceRevision: "177b916381e245169c10cfa0721effcf646af819"
frameworkVersion: "0.4.1"
releaseStatus: "stable"
componentId: "button-extra"
optional: true
---
# Button extras

Small parts that go inside a [button](button.md): a second line, a count, a dot for something new, a key that does the
same, a mark for a link that opens a new tab, and a label that folds away where there is no room. And a dashed line
for a button that adds something, a split button with a menu of other ways, careful actions that you hold or press
twice, and a copy button that says it copied.

**Any screen.** A folding label suits a bar that gets narrow on a phone, and the key hint hides itself on a touch screen.

```html
<button type="button" class="btn btn-primary">
  <span class="btn-label">Download<span class="btn-sub">macOS, 42 MB</span></span>
</button>
<button type="button" class="btn"><span>Inbox</span><span class="btn-count">12</span></button>
<button type="button" class="btn btn-outline" aria-keyshortcuts="Control+K"><span>Search</span><kbd class="kbd btn-kbd">Ctrl K</kbd></button>
<a class="btn btn-ghost btn-external" href="https://example.com/docs" target="_blank">Read the docs</a>
<button type="button" class="btn btn-outline btn-dash">Add a column</button>
```

[Try it in the playground](../../examples/documentation/playground.html?component=button-extra), with its code for
HTML, React, and Vue.

It also draws the [feedback of a button](button.md#feedback-while-work-runs) while work runs: busy at the button's
size, a tick when it is done, a cross when it failed, and a progress fill.

Each part takes the button's colors and grows with its size: in a `btn-primary btn-lg` button they are larger and in
its text color. Import `@abgin/css/components/button-extra.css` next to the button.

## Classes

Element: inside a `<button>` or an `<a>` with the `btn` class. JavaScript: none of its own. The [tooltip](tooltip.md)
script, `@abgin/ui/tooltip`, shows the name of a folded or icon-only button on hover and focus; `@abgin/ui/button` runs
the careful actions, `@abgin/ui/clipboard` the copy button, and `@abgin/ui/dropdown` the menu of a split button. The
auto loader (`@abgin/ui/auto`) loads each where its markup is.

| Class | Meaning |
|---|---|
| `btn-label` | The label in an element of its own, so it can fold away or have a second line. Its lines start on one edge |
| `btn-sub` | A second, smaller line inside `btn-label`, such as a size or a price |
| `btn-fold` | On the button: in a container narrower than 30rem the label folds away and the button turns square around its icon |
| `btn-count` | How many there are, in a quiet capsule after the label |
| `btn-dot` | Places an empty `indicator-item` on the top end corner, for something new. Last in the button |
| `btn-kbd` | Places a [key](kbd.md), `<kbd class="kbd btn-kbd">`, at the end, for a shortcut that does the same, and sizes it to the button. Hidden on a touch screen |
| `btn-external` | On a link that opens a new tab: an arrow out of a box after the label |
| `btn-dash` | A dashed line, for a button that adds something: in the label's color on a button with a color, and the strong line of the page on one without. With `btn-outline`, `btn-soft` or `btn-ghost` |
| `btn-split` | On a [button group](join.md): a split button, the main action and a narrow button at its end that opens a menu of other ways to do it |
| `btn-split-toggle` | The narrow button of a split button. Open, it rests pressed and its arrow turns over |
| `btn-say` | Inside a button: what it says, a stack of short texts in one place. The first is its name; each other waits for its moment, named with `data-say` (`holding`, `armed`, `done`, `failed`). The button is as wide as the longest |
| `btn-hold` | A button you hold to confirm, with `data-hold` and `@abgin/ui/button`: a fill grows behind its words from the start, as a progress fill, then a ring and a tick. In its color: `btn-error` for what can't be undone. Without words, a ring around it fills |
| `btn-copy` | A copy button, with `data-copy-from` and `@abgin/ui/clipboard`: its icon turns into a tick for a moment |

A folding label needs a container to measure: give the bar `container-type: inline-size`.

```html
<div class="toolbar" role="toolbar" aria-label="Message" style="container-type: inline-size">
  <button type="button" class="btn btn-ghost btn-fold">
    <span class="icon" data-icon="box" aria-hidden="true"></span><span class="btn-label">Archive</span>
  </button>
  <button type="button" class="btn btn-ghost btn-square" aria-label="Messages, new ones">
    <span class="icon" data-icon="bell" aria-hidden="true"></span><span class="indicator-item btn-dot"></span>
  </button>
</div>
```

## Split button

The main action, and at its end a narrow button that opens a [dropdown](dropdown.md) menu of other ways to do it. The
two are a [button group](join.md); the group and its menu sit in one `dropdown`, so the menu opens at the group's end.
The narrow button gets its own name, such as "More ways to save".

```html
<div class="dropdown">
  <div class="join btn-split" role="group" aria-label="Save">
    <button type="button" class="btn btn-primary join-item">Save</button>
    <button type="button" class="btn btn-primary join-item btn-split-toggle" popovertarget="save-ways"
      aria-haspopup="menu" aria-label="More ways to save">
      <span class="icon" data-icon="chevron-down" aria-hidden="true"></span>
    </button>
  </div>
  <div class="dropdown-menu" popover id="save-ways" role="menu" aria-label="More ways to save"
    data-placement="block-end end">
    <ul class="menu" role="none">
      <li role="none"><button type="button" class="menu-item" role="menuitem">Save as draft</button></li>
      <li role="none"><button type="button" class="menu-item" role="menuitem">Save a copy</button></li>
    </ul>
  </div>
</div>
```

## Careful actions

For an action that is hard to undo, ask for a little more than a press. Load `@abgin/ui/button` (the auto loader does
it for you). The button sends `abgin:confirm` when it is confirmed, and your app does the work there: the click of a
careful action does nothing on its own.

- **Hold to confirm**, `btn-hold` with `data-hold`: held, a fill grows behind its words; let go early and it drains
  back. Full, a ring goes out, a tick draws itself, and it says it is done. The hold takes 1.2 seconds, or the time in
  `data-hold` in milliseconds (`data-hold="2000"`), or `--ab-btn-hold-time`. Space and Enter can be held too.
- **Press twice**, `data-press-twice`: the first press asks again, and a line along its foot runs out while it waits
  three seconds; the second press in that time confirms.
- A hold button let go early asks again the same way, so a second press confirms it too: for people who can't hold.

What the button says at each moment goes in `btn-say`. The first text is its name; the others wait, each marked with
`data-say` and `aria-hidden`. Each is optional: a moment without its text shows the name.

```html
<button type="button" class="btn btn-error btn-hold" data-hold>
  <span class="btn-say">
    <span>Hold to delete<span class="visually-hidden">, hold it for a moment or press it twice</span></span>
    <span data-say="holding" aria-hidden="true">Keep holding…</span>
    <span data-say="armed" aria-hidden="true">Press again to delete</span>
    <span data-say="done" aria-hidden="true">Deleted</span>
  </span>
</button>
<button type="button" class="btn btn-soft btn-error" data-press-twice>
  <span class="btn-say">
    <span>Remove member</span>
    <span data-say="armed" aria-hidden="true">Sure? Press again</span>
    <span data-say="done" aria-hidden="true">Removed</span>
  </span>
</button>
```

```js
document.addEventListener("abgin:confirm", (event) => {
  if (event.target.id === "delete-project") deleteProject();
});
```

The script sets `data-saying` to the moment, `holding`, `armed`, `done` or `failed`, and `--ab-btn-hold`, how full a
hold is, from 0 to 1. On Android a confirmed hold also gives a short buzz. With `data-hold-sound` it clicks as it is
confirmed, as a key latching down; it suits Skeuo, and is off unless you ask for it.

## Copy button

`btn-copy` on a copy button of [`@abgin/ui/clipboard`](../../packages/ui/README.md#clipboard): when it copies, its icon
turns into a tick and its words say so, for a moment. It shakes when it can't copy. The status message of the clipboard
module is read out as before.

```html
<code id="invite-link">abgin.dev/i/7Kq2</code>
<button type="button" class="btn btn-outline btn-copy" data-copy-from="invite-link">
  <span class="icon" data-icon="copy" aria-hidden="true"></span>
  <span class="btn-say">
    <span>Copy link</span>
    <span data-say="done" aria-hidden="true">Copied</span>
    <span data-say="failed" aria-hidden="true">Couldn’t copy</span>
  </span>
</button>
```

## How it moves

| Moment | What you see |
|---|---|
| A dot appears | It pops in from nothing on the snappy spring |
| The label folds | The button turns square at once when the bar gets narrow; nothing slides |
| Press | The button gives way as every button does; its parts go with it |
| A split button opens | Its arrow turns over on the snappy spring, and it rests pressed until the menu closes |
| The words change | The old ones rise and fade, the new ones come up from below |
| Held | The fill grows behind the words from the start, frame by frame, and the button gives way a little |
| Let go early | The fill drains back on a spring |
| Confirmed | A ring goes out from the button, the tick draws itself, then the button springs back |
| Asked again | A line along its foot runs out while it waits for the second press |
| Copied | The icon pops into a tick |

With reduced motion the dot is just there, the words change in place, the arrow turns at once, and a hold still fills
but nothing gives way or rings out.

## Customize it

| Token | Default | What it changes |
|---|---|---|

## Do and don't

| Do | Don't |
|---|---|
| Keep a second line short: a size, a price, a place. | Write a sentence in it. Put that next to the button. |
| Say what the dot means in the button's name, such as "Messages, new ones". | Leave the dot to say it alone. People who don't see it miss it. |
| Show the key that really does the same, and set `aria-keyshortcuts`. | Show a key hint for a key nothing listens to. |
| Mark every link that opens a new tab with `btn-external`. | Open a new tab without warning. |
| Use the dashed line for a button that adds a new thing to a group. | Use it for an ordinary action, or as a disabled look. |
| Keep the most used way as the main action of a split button. | Hide the main action in its menu. |
| Ask for a hold or a second press only where undoing is hard. | Make every button careful: people stop reading it. |
| Say in the name how to confirm, such as "hold it for a moment or press it twice". | Leave it to the fill to explain. |

## Accessibility

- A folded label is hidden from sight only: screen readers still read it, and `@abgin/ui/tooltip` shows it on hover
  and focus. An icon-only `btn-square` or `btn-circle` with an `aria-label` gets the same tooltip.
- The dot is drawn and says nothing. Put what it means in the button's name.
- The count is read with the label, "Inbox 12". If that is unclear, give the button an `aria-label`, such as
  "Inbox, 12 unread".
- `btn-external` adds "opens in a new tab" to the name the button is read with.
- The key hint is part of the name too. Set `aria-keyshortcuts` so the shortcut is also announced as one.
- The narrow button of a split button has its own name, and says it opens a menu (`aria-haspopup`); the dropdown script
  sets `aria-expanded`.
- A careful action keeps its name while it changes what it shows: the other words are `aria-hidden`. Only the end is
  read out, the words of done. Holding is never the only way: a second press within three seconds confirms too.
- A copy button keeps its name too; the clipboard module reads out that it copied.

## Direction

The count, the key hint and the arrow sit at the end of the label, and the dot on the top end corner: top right, or top
left right to left. The arrow of `btn-external` turns to point where the text goes. The narrow button of a split
button is at the end, and the fill of a hold grows from the start: from the right, right to left. The tick is not
mirrored.

## Standard and glass

The parts have no material of their own: they are drawn in the button's text color, so they suit a solid, a soft, a
glass, or a ghost button alike. In Neumorphism, Clay, Jelly and Skeuo the dashed line is drawn a little stronger, so it
shows on their raised buttons, and in Skeuo the second line keeps its ordinary letters under an uppercase label.

The fill of a hold is the progress fill, frosted in glass. Each style gives it its own material and the button its own
way of giving way: in Neumorphism it sinks, the fill in a sunk channel, and rises when it is done; in Clay it squashes
and bounces; in Jelly the fill is liquid and the button jiggles at the end; in Skeuo the fill is a bar of LED segments
lit one by one, and the key latches down with its lamp on.

## Limits

A folding label folds by the width of its container, not of the window. A button outside a container that measures
keeps its label. The fill of a Skeuo hold steps by whole segments with `round()`; a browser without it shows the fill
whole while held.
