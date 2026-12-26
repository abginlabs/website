---
id: "file-input"
route: "/docs/components/file-input/"
title: "File input"
description: "A file input lets people pick files from their device: a photo for a profile, a document to attach. It is the browser's own <input type=\"file\">, so on a phone it opens the photo library, the camera, or Files, and on a computer the usual file window."
kind: "component"
category: "Components"
group: "Form controls"
order: 30
sourcePath: "docs/components/file-input.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "file-input"
optional: true
---
# File input

A file input lets people pick files from their device: a photo for a profile, a document to attach. It is the
browser's own `<input type="file">`, so on a phone it opens the photo library, the camera, or Files, and on a computer
the usual file window.

**Any screen.**

Import `@abgin/css/components/file-input.css` or `abgin/components/file-input.css` alongside the tokens and base
stylesheet. The list of chosen files needs `@abgin/ui/file-input`, or `@abgin/ui/auto`, which loads it when a page has
a drop zone.

```html
<label for="photo" class="field-label">Profile photo</label>
<input type="file" class="file-input" id="photo" accept="image/*">
```

[Try it in the playground](../../examples/documentation/playground.html?component=file-input), with every color, size,
and look, and its code for HTML, React, and Vue.

It looks like a [text field](input.md) with a soft button at its start. The browser writes the name of the chosen
file after the button, or how many files there are, in its own words and language.

## A zone to drop files on

For attachments, a bigger target is easier to hit and to drop files on. Put the field in a `<label>` with a picture and
a line of text.

```html
<label class="file-input-zone">
  <input type="file" class="file-input" name="attachments" multiple>
  <svg aria-hidden="true">…</svg>
  <strong>Drop photos or files here</strong>
  <span>or click to choose them</span>
</label>
```

```js
import { fileInput } from "@abgin/ui/file-input";

for (const zone of document.querySelectorAll(".file-input-zone")) fileInput.mount(zone);
```

Without the script, a click anywhere in the zone opens the picker, and the field shows inside it and takes files
dropped on it. With the script:

- The field covers the whole zone, out of sight, so a drop anywhere in it counts.
- The zone lights up in the primary color while files are dragged over it, and comes forward a little.
- The chosen files are listed under the zone, one row each: a preview of a picture, or the type of another file
  such as PDF, the name, the size in the page's language ("2.4 MB"), and a × button that takes the file out.

The files stay in the field, so they go with the form as usual. Removing one fires `input` and `change` on the field,
as a new choice would. A form reset empties the list too.

## When to use it

- The plain field for one file, in a form with other fields.
- The zone for several files, or where people often drag files from their desktop.
- To take a photo right away on a phone, add `accept="image/*" capture="environment"`.

## Color, size, and look

The field takes the classes of an [input](input.md): a color such as `file-input-primary` colors its border and tints
its button, a size from `file-input-xs` to `file-input-xl` changes its height and text, and a [field look](field.md#looks)
such as `field-outline` changes its edge and fill. Without a color the button is a soft gray.

## Classes

Element: an `<input type="file">`, alone or in a `<label>`. JavaScript: optional, `@abgin/ui/file-input` for the zone.

| Class | Use |
|---|---|
| `file-input` | Base class, on the `<input type="file">`. |
| `file-input-primary`, `file-input-secondary`, `file-input-accent`, `file-input-neutral`, `file-input-info`, `file-input-success`, `file-input-warning`, `file-input-error` | Semantic color: the border, and a wash of it on the button |
| `file-input-xs`, `file-input-sm`, `file-input-md`, `file-input-lg`, `file-input-xl` | Size; `md` is the default |
| `file-input-zone` | On a `<label>` around the field, for a dashed zone to drop files on. An `<svg>` or `<img>` in it is the picture, and `<strong>` text is darker. |
| `file-input-list` | The list of chosen files under the zone. The script makes it, with the classes below. |
| `file-input-item` | One chosen file. |
| `file-input-thumb` | Its preview, or the type of the file. |
| `file-input-name` | Its name, with the size under it. |
| `file-input-remove` | Places the × [button](button.md), `btn btn-ghost btn-circle btn-sm`, that takes it out. The script makes it. |
| `file-input-progress` | Places a [progress](progress.md) bar under a name while the file is on its way. The script makes it. |

## Files on their way

The framework uploads nothing: your app does, and tells each row how far it is with `setFileState`, from
`@abgin/ui/file-input`. The row shows a bar and how far it is, such as "40% · 2.4 MB", then a check when it is done, or
what went wrong:

```js
import { setFileState } from "@abgin/ui/file-input";

setFileState(input, file, { progress: 0.4 });
setFileState(input, file, { state: "done" });
setFileState(input, file, { state: "error", message: "No room left" });
setFileState(input, file, null); // back to a plain row
```

`file` is the `File`, or its place in `input.files`. Without a message an error says "Couldn't upload", or the text of
`data-error-label` on the input. The bar is a `<progress>` named after the file, so a screen reader can tell how far
it is. A row written by hand, as on a server, gives it a value: `<progress class="progress file-input-progress" max="1"
value="0.4">`.

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-file-input-inset` | `3px` | The space between the button and the edges of the field. |
| `--ab-file-input-zone-border` | `--ab-color-border-strong` | The color of the dashed line. |
| `--ab-file-input-zone-icon` | `2.5rem` | The size of the picture in the zone. |
| `--ab-file-input-thumb` | `2.5rem` | The size of a preview in the list. |
| `--ab-file-input-color` | none | A color for the line and the button. The color classes set it |
| `--ab-file-input-text` | the color, deep enough to read | The line when the field has a color, and the button's text |
| `--ab-file-input-bg` | base 100 | The fill |
| `--ab-file-input-fg` | the quiet text color | The name of the chosen file |
| `--ab-file-input-border` | the strong border color | The line around it |
| `--ab-file-input-shadow` | the well shadow of the style | The depth of the field, when no look sets one |
| `--ab-file-input-height` | `--ab-control-height-md` | How tall it is. The size classes set it |
| `--ab-file-input-padding` | `--ab-control-padding-md` | The space inside the button and after it. The size classes set it |
| `--ab-file-input-font-size` | `--ab-control-text-md` | The size of the text. The size classes set it. On touch screens it never goes under 16 px, so phones don't zoom in |
| `--ab-file-input-target` | `24px`, `44px` for a finger | The least height that reacts to a press |
| `--ab-file-input-radius` | `--ab-radius-control` | The corners. The button follows them |

The remove buttons say "Remove" and the name of the file to screen readers. On a page in another language, give the
field the word to use: `data-remove-label="حذف"`.

## How it moves

| Moment | What you see |
|---|---|
| Hover over the field | Its button gets a little deeper (`--ab-duration-fast`) |
| Files are dragged over the zone | It lights up and comes forward a little, on the snappy spring |
| A file joins the list | Its row fades in and rises into place, on the smooth spring |

With reduced motion everything changes at once.

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-file-input-button-depth`, `--ab-file-input-button-face`, `--ab-file-input-button-fill`, `--ab-file-input-button-ink`, `--ab-file-input-button-ink-shadow`, `--ab-file-input-button-radius`, `--ab-file-input-button-tracking`, `--ab-file-input-button-weight` | Unset | The button: its shadow, painted face, fill color, letter color, letter shadow, corners, letter spacing and font weight |
| `--ab-file-input-focus-motion`, `--ab-file-input-press-motion` | Unset | The file input: its motion when focused and motion when pressed |
| `--ab-file-input-item-depth`, `--ab-file-input-item-face`, `--ab-file-input-item-fill` | Unset | The item: its shadow, painted face and fill color |
| `--ab-file-input-thumb-depth`, `--ab-file-input-thumb-fill` | Unset | The thumb: its shadow and fill color |
| `--ab-file-input-zone-depth`, `--ab-file-input-zone-fill` | Unset | The zone: its shadow and fill color |

## Do and don't

| Do | Don't |
|---|---|
| Say which files work and how big they may be, and set `accept`: "PNG or JPG, up to 5 MB". | Turn a file away without saying why. |
| Use the drop zone when adding files is the main task of the page. | Use a big zone for an optional attachment. The plain field is enough. |

## Accessibility

- Give the field a label: a `<label for>`, the zone's own text, or `aria-label`.
- The field keeps the focus ring. In a zone with the script, where the field is out of sight, the whole zone shows
  it.
- Each × button names the file it removes. After a removal the focus moves to the next ×, or back to the field when
  the list is empty, so the keyboard never gets lost.
- Previews are decoration (`alt=""`): the name is right next to them.
- Each × is a 44 px target on touch screens.
- A disabled field fades the zone and takes no drops.

## Direction

The button sits at the start of the field: on the left in left-to-right text, on the right in right-to-left. In the
list, the preview is at the start and the × at the end. A file name and a size each read in their own direction, so
an English "2.4 MB" stays whole on a Persian page.

## Standard and glass

The field has the look of an input in both appearances. The zone and the list are drawn with see-through grays, so
they sit on any surface, glass included.
