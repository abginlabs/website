---
id: "changelog"
route: "/changelog/"
title: "Changelog"
description: "See what is new in each version of Abgin, and what to change when you upgrade."
kind: "changelog"
category: "Updates"
order: 108
sourcePath: "CHANGELOG.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
---
# Changelog

## [0.5.2] - 2026-12-26

A small release: glass that a script moves stays glass, and one theme has a new name. Coming from 0.5.1 you update the
versions, and search and replace `khazar` with `caspian` if you use that theme.

### Changed

- The theme Khazar is now called Caspian: `data-theme="khazar"` becomes `data-theme="caspian"`, `khazar-dark` becomes
  `caspian-dark`, and its files are `@abgin/css/themes/caspian.css` and `caspian.theme.json`. Its colors are the same.
  The old name is gone.
- The pages for the website say more: [spacing](docs/GROUPING.md) has a card that shows its own gaps while you
  change them, the glass engine has a lens over a video, and Move stands among the components.

### Fixed

- Glass that a script of your page moves in every frame no longer turns flat and stays flat, which happened on some page
  loads.
- `tooltip-open` is in the table of classes of the [tooltip](docs/components/tooltip.md).

## [0.5.1] - 2026-12-25

Glass that is ready when it scrolls into view, more designs for the widgets, and small mistakes that came up while the
documentation was written. Coming from 0.5.0 nothing is renamed or removed: update the versions and your pages work as
before. If a theme of yours sets `muted` or `border-strong`, those colors now also show on pages that load Glass.

### Added

- `--ab-style-mark-ink`: how much of the ink of colored text an icon, a dot, a check and big colored text take, for
  [people who write a style](docs/spec/DESIGN_TOKENS.md#colored-icons-and-big-text).

- Widgets come in more designs: 38 new ones for the eleven widgets that show numbers and charts, such as a counter on
  flaps, a donut, candles, a podium and a month of busy days. Each has a class and a small stylesheet of its own, so an
  app loads only the ones it uses. The page of each [widget](docs/widgets/README.md) shows its designs.
- In the widget generator you choose a design, and your words, numbers and colors go along.
- `@abgin/widgets/about` describes every widget for tools: its name, a sample of its HTML, what it needs and what can be
  set.
- `--ab-chart-side`: `0px` lets a line of a [chart](docs/components/chart.md) run from edge to edge. The script also
  writes `--ab-chart-from` on the parts of a split bar, for a shape of your own, such as a ring.

### Changed

- `chip-filter` has a margin of its own that takes back the room for its focus ring, so the first chip starts where the
  text around it does. A row you moved by hand to correct this can go back.
- The buttons of a group beside a field no longer shrink. The field takes the room that is left.

### Fixed

- Bent glass came late while a page scrolled, and joined buttons lost their glass. It is now ready one screen before you
  reach it, keeps its drawing when you scroll back, and stays on its buttons. On the first load it fades in over the
  plain look instead of jumping, and it is prepared while the photo loads.
- A theme's own `muted` and `border-strong` did nothing on a page that also loads the Glass stylesheet. Now only Glass
  works them out itself. The same for the quiet text of Skeuo, Clay and Jelly when `glass.css` loads after them.
- A theme with a field look took the material of a style around its region: Skeuo's gray fields in a Clay region.
- A theme made with `createTheme` kept the light scheme's share of the text color in dark mode, so its colored text,
  toggles and tabs were mixed a little wrong there.
- The quiet text and strong lines of a Standard region inside Neumorphism or Jelly were still mixed from the colors of that
  style.
- Colors you could hardly see. Icons and big text in `neutral` and `warning`, the line of `divider-neutral` and the edge
  of `card-neutral` show on a light page. In dark Clay, Jelly and Skeuo, timeline icons, page dots, the stripes of toasts
  and the check of a list keep their color. Colored list icons can be read in Skeuo. Icons, checks and big text reach
  3:1 in every style, light and dark.
- What comes later in `timeline` and `steps` has an edge that shows in every style, and `tile-outline` has its line in
  Neumorphism.
- In Clay, Jelly and Skeuo a `stat-plain` and a menu outside a panel no longer show the sheen of a panel, and
  `data-shape` on a button or a field works.
- Words that broke in two: a button beside a field in a `join`, and a short label beside its checkbox, radio or toggle
  in a row.
- Things too close to an edge or out of place: a form in a dropdown, a `kbd` in a menu, the magnifier of the command
  palette in Clay and Jelly, and code entries of seven and eight characters, which were wider than a phone.
- A card that is a link no longer underlines its words, and a color field no longer shows its code in capitals.
- A data table that can't be sorted has no empty row and no line on top on a phone.
- The guide of the list puts `role="radiogroup"` on the section around the list. On the `<ul>` it took away the list for
  screen readers. `tooltip-open` is in the list of classes.

## [0.5.0] - 2026-12-25

Coming from 0.4.1 nothing is renamed or removed: update the versions and your pages work as before. What changes is
mostly how things look, and it is listed under Changed and Fixed. Checkboxes, radios and toggles show their style's depth
on more pages, empty ones have a thin edge in Neumorphism, Clay, Skeuo and Jelly, and round boxes keep their content
clear of the corners. The two new packages, `@abgin/widgets` and `@abgin/move`, are yours to add when you want them.

### Added

- [`@abgin/widgets`](docs/widgets/README.md), a new package: phone-style widgets for admin panels and web apps. They
  take the style and the theme of the page, and `data-theme="tint"` with one color makes them colorful, in the material
  of each style. All widgets share one parent stylesheet and one parent script, and each adds a small file of its own,
  so a bundle holds only the widgets it uses. There are 33 to start with, for numbers and charts, for work, for time,
  and for pictures, people and buttons: [all widgets](docs/widgets/README.md). The package is new, and names may still
  change.
- A [widget generator](docs/widgets/README.md#make-one-without-writing-code) in the playground: pick a widget, change its
  words, colors, picture and shape while you see it, and copy the HTML.
- [`@abgin/move`](docs/move/README.md), a new package: objects that people move and resize freely inside an area, with a mouse, a finger, a
  pen or the keyboard, and five rules for when they meet. Snapping, right-click menus, arranging, dropping into folders
  and other areas, undo and redo, saving a layout as JSON, and windows with a dock are parts of their own, so an app
  takes only what it uses. Every word it says can be replaced, and the classes take the page's prefix. The package is
  new, and names may still change.
- [Chart](docs/components/chart.md) (`chart.css`, `@abgin/ui/chart`): bars, a line, a split bar and a heat grid, drawn
  from the numbers in `data-values`. Bars and lines stand on a scale of round numbers, and a chart moves to new numbers
  when they change. A screen reader reads it as a list, and the arrow keys go from number to number. `autoInit()` starts
  it. The [dashboard starter](examples/documentation/dashboard.html#chart) uses it.
- `--ab-corner-room` and `--ab-corner-max`, two settings for
  [the room at round corners](docs/spec/DESIGN_TOKENS.md#room-at-the-corners).
- The pages of the website live in [docs/pages](docs/pages/README.md) now, one small file for each component, and the
  website takes them from each release. Each page says the version it is written for.

### Changed

- What stands in a round corner keeps clear of its curve, in every style and theme. A card, stat, popover, drawer,
  dialog, sheet, list and widget pad at least 65% of their own corner radius, and none is rounder than 40px (48px for
  Clay's squircles). Menus, comboboxes, the command palette and small tables keep their rows and get a little less
  round, as a small accordion does in Neumorphism, Jelly and Clay. It shows most in Jelly, Clay and Neumorphism, and with `data-shape="round"`. In Standard and Glass
  the sheet has 24px inside, where it had 16px, and the smallest popovers and lists are a little less round.
  In a round list the first and the last row also have more room over and under them.
- The corners of a sheet and a list follow the theme's `radius.box` too, as cards and dialogs do.
- An empty checkbox, an empty radio and a toggle that is off have a thin edge in Neumorphism and Clay, and the checkbox
  and the radio in Skeuo, so they stand out from a card of the same tone at 3:1. Jelly's ring is a little stronger in
  dark themes. Checked, on, disabled and invalid look as before.
- On focus, a checkbox, a radio and a toggle keep their depth, or Glass's edge, inside the focus halo, as a button
  does. With `standard.css` alone they now get the halo that every other focused part has.

### Fixed

- Checkboxes, radios and toggles were flat in Neumorphism, Clay, Jelly and Skeuo on a page that loads one of these
  styles without Glass. They show their style's depth now.
- A card, a bar, a list, a field or an overlay with its own `data-theme`, inside a page in Clay, Jelly, Neumorphism or
  Skeuo, kept the page's surface colors. It takes its own theme's now, and in Skeuo it no longer turns into the
  chassis.
- In Clay, Jelly and Skeuo a `list-plain` took the panel's sheen or plate. It sits on the page now, as its name says.
- In Firefox, the Skeuo knob has its knurl and its turned rings again, and the ticks of the Skeuo fader, the segments of the
  Skeuo meter and of a held button, the grip of the Skeuo toggle and the full line under each box of an underlined code
  entry are all there again. Chrome and Safari look as before.
- The Skeuo meter shows the stripes of its fair and poor parts under its sheen, so color is not the only sign there
  either.
- The name of a step breaks between words, and no longer in the middle of one, when there is little room.
- Chrome no longer paints yellow dots at the round corners of a Jelly list.
- In Windows contrast themes, a `meter-circle` showed the browser's own bar across its ring.
- A page changes much faster in Chrome. One rule of the data table made it style the whole page again for each element
  that came or went, also on pages without a table. In our test page of 2,000 elements that took 150 ms, and takes
  2 ms now.

## [0.4.1] - 2026-12-24

### Fixed

- `npm create @abgin@latest my-app` works again. In 0.4.0 it stopped with "could not determine executable to run":
  `@abgin/create` had two commands and none named `create`, which npm looks for when a package has more than one.
  `abgin-theme` and `create-abgin` stay as they were.
- The release notes say where each style comes from: Standard with `@abgin/css`, the other five with
  `@abgin/styles`.

## [0.4.0] - 2026-12-24

Coming from 0.3.0, read the breaking changes below; the [release notes](docs/RELEASE_NOTES.md#upgrading) have them as a
table of search and replace.

### One switch for styles

- **Breaking:** the attribute that picks a style is `data-style` now, in place of `data-design`
  (`<html data-style="clay">`), with no old name kept. With a class prefix it is `data-ab-style`. In JavaScript,
  `configure({ style })` and `resolve().style` take the place of `design`. `data-material` stays as it is: it picks
  how thick Glass's glass is. This is the first step of [the Look Contract](docs/LOOK_CONTRACT.md).
- **Breaking:** Glass is a style of `@abgin/styles` now, like the other five: `@import "@abgin/styles/glass.css"`, and
  `@abgin/styles/glass/*.css` for its component files. `@abgin/css` holds Standard only: `@abgin/css` is
  `standard.css`, and its `abgin.css`, `glass.css` and `glass/*.css` are gone. The all-in-one `@abgin/abgin` still
  ships `abgin.css` and `glass.css`, and Glass's script is still `@abgin/glass`.
- **Breaking:** the styles share one engine: `start()` from `@abgin/styles/engine`, in place of
  `@abgin/styles/clay/engine`, `jelly/engine`, `neumorphism/engine` and `skeuo/engine`.
- A style now fills named slots that the components read ([the Look Contract](docs/LOOK_CONTRACT.md)), so a new
  component gets the material of its role in every style, and [writing a style](docs/WRITING_A_STYLE.md) is one guide.
  Clay, Jelly and Skeuo keep their colors in a theme of their own, and every ready-made theme reads with every style.
- `selectCss` takes only the styles and themes your pages set, and `selection.unread` lists the places it can't read.
  `fixed: "clay"` bakes one style into an app that never switches, in smaller files
  ([one style for the whole app](docs/STYLES.md#one-style-for-the-whole-app)).

### Themes

- A theme is one small JSON file: a name and one color is enough, and Abgin works out the rest so that every text
  reads. It can also set the other colors, the corners, the border, the depth, the fonts, the look of the fields and
  how one style differs. `@abgin/css/theme.schema.json` checks it as you type. Turn it into CSS with
  `npx -p @abgin/create abgin-theme`, with `buildTheme()` from `@abgin/create/theme` in a build, with
  `applyTheme()` from `@abgin/css/theme-file` in a browser, or with the Tailwind plugin's `themeFile`. See
  [make your own theme](docs/THEMES.md).
- Twenty ready-made color themes with Persian names, light and dark, each a theme file in
  `@abgin/css/themes/*.theme.json` and listed in `@abgin/css/themes.json`: the built-in colors are Abgineh, and the
  others include Sadaf, Zarin, Lajevard, Mahtab (a near-white) and Nilufar. A theme file can start from one with
  `extends`.
- A theme builder in the playground: change what you see and get the theme file, as a Simple file with only what you
  changed or an Advanced one with every option. Shuffle deals a whole theme from a mood.
- People's own colors come in and go out as `oklch()`, hex or `rgb()`. Abgin works in `oklch()` inside and writes
  `oklch()` unless you ask for hex or `rgb()`. Abgin's own files, tokens and shipped CSS are all `oklch()`, and the
  build fails on any other color.
- Neumorphism takes its light from the theme, and Clay, Jelly and Skeuo take their light from the page's color instead
  of white. A very dark page is lifted a little in Neumorphism, so raised things still show.

### More from the components you have

- A modal can cover the whole screen (`modal-full`), or only on a phone (`modal-full-phone`). `modal-body` scrolls
  on its own between a title and actions that stay in place, and the backdrop covers the whole window.
- A drawer can come from the top (`drawer-block-start`), so from all four sides. A medium sheet grows and shrinks
  without a drag.
- Breadcrumbs take icons, a Home icon alone, another separator (`breadcrumbs-slash`, `breadcrumbs-dot`) and the end
  side (`breadcrumbs-end`).
- The floating button opens four more ways, with `fab-openings.css`: a quarter circle, a half circle, a row and a
  button that grows into a panel (`fab-quarter`, `fab-half`, `fab-row`, `fab-morph`). Its actions can show their
  words, and a second press closes the dial.
- Spinner kinds in `spinner-kinds.css`: dots, bars, pulse, orbit and morph. A progress without a value runs a rounded
  piece that eases in and out.
- The status says more: words beside it, a pill, five sizes and the colors, and five motions in `status-motion.css`.
  The countdown counts down to a moment, and with `data-countdown-after="up"` goes on counting the time since, in the
  reader's own time.
- The light and dark switch can also follow the device: light, dark and system.
- Scroll bars take the theme's colors, thin and rounded, with `--ab-scrollbar-color`, `--ab-scrollbar-thickness` and
  `--ab-scrollbar-radius`; the thumb keeps 3:1 on every surface.
- A stepper is as wide as its widest value and draws its − and + in the middle of their keys. A meter's fair and poor
  parts carry stripes, so color is never the only sign.

### Text, size and reach

- No text is under 11 px (`--ab-text-min`) at any size of any component, in every style, and a control's target is
  at least 24 px, 44 px on a touch screen. A finger reaches a chip's remove button.
- The label of a button, a chip, a tab, a key and the other one-line parts is centered by its letters: trimmed to its
  capitals and its baseline, so it sits in the middle in any font. A browser without `text-box` keeps the look it had.
- Text typed in a field sits in the middle of its line, a field takes the page's font and then the theme's, and the
  field you type in stays above a phone's keyboard, in dialogs and sheets too.
- Glass draws with at most two device pixels per CSS pixel, unless a surface asks for `ultra`: past two a blurred
  backdrop looks no sharper and costs much more.
- A busy button keeps its name, and a busy button and a new field error are announced to screen readers. A form keeps
  what people typed after an error. In a dialog, Delete is red words on a soft fill, not the filled main button.

### Buttons

- More inside a button, in `button-extra.css`: a second line (`btn-sub`), a count (`btn-count`), a dot for something
  new (`btn-dot`), a key that does the same (`btn-kbd`, hidden on a touch screen), a mark for a link that opens a new
  tab (`btn-external`), and a dashed line for a button that adds something (`btn-dash`). In a narrow bar `btn-fold`
  folds the label away and the button turns square around its icon. See [the page](docs/components/button-extra.md).
- `@abgin/ui/tooltip` shows the name of a folded button, and of an icon-only one with an `aria-label`, on hover and focus.
- `@abgin/ui/button` shows that a button is working, then a tick or a cross, at the button's own size, and a progress
  fill for an upload, drawn by `button-extra.css`. A form with `data-busy-on-submit` is sent once until you say how
  it went. See
  [feedback while work runs](docs/components/button.md#feedback-while-work-runs).
- A split button (`btn-split`, `btn-split-toggle`): the main action, and a narrow button at its end that opens a menu
  of other ways to do it. Its arrow turns over while the menu is open.
- Careful actions in `@abgin/ui/button`: hold a `btn-hold` button with `data-hold` to confirm, as a progress fill
  grows behind its words, or press a `data-press-twice` button twice. Both send `abgin:confirm`, and a hold let go
  early takes a second press too. Each style gives the hold its own fill and motion; `data-hold-sound` adds a click.
  What a button says at each moment goes in `btn-say`. See [careful actions](docs/components/button-extra.md#careful-actions).
- A copy button of `@abgin/ui/clipboard` with `btn-copy` turns its icon into a tick and says it copied.
- One button everywhere: the buttons inside other components are buttons now (`btn`), so they take every style
  and every feature of the button. The arrows of the calendar and the carousel, the toggle of a table row, and the
  buttons of the sheet header and the app bar. `sheet-button` and `appbar-button` are gone, with their tokens
  `--ab-sheet-button-bg`, `--ab-sheet-button-shadow`, `--ab-appbar-button-size` and `--ab-carousel-bg`, and the
  carousel's glass file. A component keeps a look of its own only for what is not a button by role, such as a day, a
  tab or a menu item.

### Swap and the light and dark switch

- A swap (`swap.css`): two pieces in one place, such as a menu icon and a close icon, play and pause, or "Follow" and
  "Following", and one turns into the other when the button they sit in changes. It reads `aria-pressed`,
  `aria-expanded` or a checkbox, needs no script, and keeps the button's name and size. Any icon set works. Each style
  moves it its own way: Standard turns the pieces, Glass brings them in and out of focus with a band of light, Clay
  and Jelly squash and spring them, Neumorphism sinks and raises them, and Skeuo rolls them on a drum and lights a
  lamp. See [the page](docs/components/swap.md).
- `swap-theme` sets a sun below the edge while a moon rises, for the light and dark switch.
- `@abgin/ui/theme-switch`: a button or a checkbox with `data-theme-switch` switches between the light and the dark
  theme of its family (`clay` and `clay-dark`), of the page or of one region. It follows the system until you choose,
  remembers the choice, and sends `abgin:theme`. `restoreTheme()`, or the short script on the swap page, puts the
  choice on the page before its first frame.
- The playground draws its icons with the free Hugeicons set, through `@abgin/icons`.

### Eight new parts

- A look switcher (`look-switch.css`, `@abgin/styles/look`): visitors choose the style, the colors, and light, dark,
  or the device's setting. It offers only what the page loaded, remembers the choice, and sends `abgin:look`.
  `restoreLook()` puts the remembered look on the page before it is drawn. See [the page](docs/components/look-switch.md).
- A chat (`chat.css`): a conversation in bubbles, with who wrote what, the time, and someone typing. See
  [the page](docs/components/chat.md).
- Filter chips: `chip-filter` keeps a row of radio button chips on one line, scrolling sideways, with a check on the
  chosen one, and `chip-reset` takes the row back. No script. See [the page](docs/components/chip.md#a-row-of-filters).
- A speed dial: a floating button with `popovertarget` opens a `fab-dial` of a few `fab-action` buttons above it,
  and its `fab-icon` turns a plus into a cross. No script. See [the page](docs/components/fab.md#a-speed-dial).
- A status dot (`status.css`): online, away, busy, or offline, by shape as well as color, alone or on a picture. See
  [the page](docs/components/status.md).
- A countdown (`countdown.css`, `@abgin/ui/countdown`): the time left until a moment, its digits rolling, the
  numbers read in words, and `abgin:countdown-end` at zero; `autoInit()` starts it. See [the page](docs/components/countdown.md).
- A mega menu: a `navbar-mega` item opens a wide panel of pages in groups under the bar, from `navbar-mega.css`, so a
  plain bar doesn't carry it. No script. See
  [the page](docs/components/navbar-mega.md).
- Image shapes (`cutout.css`): a picture cut to a circle, a squircle, a flower, an arch, and more. See
  [the page](docs/components/cutout.md).

### Tooltip

- A tooltip has an arrow that is part of its box and points at the middle of its control, on any side:
  `data-placement` takes `block-start`, `block-end`, `inline-start` or `inline-end` and `start`, `center` or `end`.
  It flips and shifts to stay on screen, in both directions, and the arrow follows.
- It shows at once. `data-delay`, `data-close-delay`, `--ab-tooltip-delay` and `--ab-tooltip-close-delay` ask for a wait.
- `tooltip-open` keeps one shown, several at once, without motion as the page loads.
- Each style opens it its own way: Glass comes into focus, Neumorphism rises out of the surface, Clay and Jelly pop
  out of the arrow, Skeuo flickers on like a backlit label. With reduced motion it is just there. See
  [the page](docs/components/tooltip.md).
- Content beside its control (`inline-start`, `inline-end`) is placed by the script where the browser would put it in
  the wrong place, as Firefox does today.

### Inputs

- A new component, `input-group`, puts things inside a field: an icon, a unit, a currency, a country code, a button, a
  spinner or a check. All of it has one border and one focus ring, in every style. The label can stand inside the field and
  move up. See [the page](docs/components/input-group.md).
- With `@abgin/ui/input-group` a button shows a password, clears a field or copies it, a counter counts, and a textarea
  grows with its text. `@abgin/ui/input-rules` ticks off what a password needs while people type.
- `field-validate` shows an error only once a field is wrong, and `@abgin/ui/field` writes it in your words.
  `field-optional` is a quiet "Optional" for a label.
- `@abgin/ui/input-format` writes numbers, money, dates, times, phones, cards and postcodes the way people read them
  while they type, in the marks and calendar of the language, and the form still gets the plain value. `data-mask` is a
  pattern of your own. Persian and Arabic digits are read everywhere. Without the script the field is the browser's own.
  See [typing with a format](docs/components/input-group.md#typing-with-a-format).
- Fields have eight looks: `field-box` (the default), `field-filled`, `field-outline`, `field-underline`, `field-ghost`,
  `field-solo`, `field-solo-filled` and `field-solo-inverted`. One class on a control, a group, a `.field` or a whole
  form gives every field in it the look: inputs, textareas, selects, comboboxes, searches, steppers, file inputs, code
  entry and input groups. Each style draws them in its own material. See [the looks](docs/components/field.md#looks).
- A field lights up from the point where it was touched, its label glides up (into a gap in the edge in
  `field-outline`), and a field left with a wrong value gives one short nudge. With reduced motion only colors fade.
- The combobox chooses too: around a `<select>` it is a select you can search, with groups, pictures, a second line,
  and the match marked; around a `<select multiple>` it shows chips, counts what doesn't fit, and has Select all,
  Clear, and a limit; around an `<input data-tags>` it makes tags. `data-strict` takes only a value from the list, and
  `data-options="server"` asks your application for options with one event, `abgin:options`. On a phone the options
  open as a sheet. Without the script each is the browser's own control. See [choosing](docs/components/combobox.md).
- A new component, `date-field`, is a date, a range or a time you can type, with a button that opens the calendar, two
  months for a range, or a list of times beside the field, and a sheet on a phone. It has quick choices such as Last 7
  days, Today and Clear, and days you cannot pick: weekends where the language has them, and holidays. It follows the
  language of the page, the Persian calendar too. Without the script the inputs are the browser's own. See
  [the page](docs/components/date-field.md).
- A new component, `color-field`, is a color you can pick, or type and paste as a code such as `#f80`, with presets
  from a row of color wells. See [the page](docs/components/color-field.md).
- `range-pair` puts two handles on one track, for a value from and to, with the values over them. `toggle-icons` puts
  a mark in a switch. A file input shows how far each file is, once it is done, or what went wrong, with
  `setFileState`; the upload stays your app's. `data-groups` writes a code in groups, such as 482 913, and
  `stepper-unit` puts a unit inside a stepper.
- Whatever stands inside a field, such as a button, a chip, a swatch or the keys of a stepper, keeps the same room from
  its edges and its line, in every look and size.
- The calendar takes two inputs for a range, shows up to three months with `data-months`, and takes days away with
  `data-disabled-days` and `data-disabled-dates`.
- On a Persian or Arabic page, a combobox writes its counts in the digits of the language, and two initials no longer
  join into one word.
- Breaking: `input-outline`, `input-ghost`, `select-outline`, `select-ghost`, `textarea-outline`, `textarea-ghost`,
  `file-input-outline` and `file-input-ghost` are gone. Use `field-outline` or `field-ghost` on the control instead.

### Data table

- A new component, `data-table`, for rows people work with. It sorts, chooses rows, searches, filters, pages, opens rows,
  and keeps columns and totals in view, on the plain table in your HTML. On a phone each row becomes a small block. With
  `data-rows="server"` it asks your application for rows with one event, `abgin:rows`. Each part is used only where you put
  it in: see [the page](docs/components/data-table.md).
- In a data table, people choose which columns show from a menu, drag the end of a title to make a column wider, and sort
  by several columns with Shift. Rows can stand in groups with a title that stays in view and their sums. The table tells
  your application what people chose with `abgin:columns`.
- A page with dozens of data tables opens at once. The tables measured one after the other, which could hold up a page for a
  minute. The page numbers now also follow when a table gets narrower.
- The stripes of `table-zebra` count only the rows that show, and a chosen row keeps its color on every line in Clay,
  Jelly, Neumorphism and Skeuo too.

### Spacing

- The space between things has five names: `--ab-gap-tight`, `-related`, `-group`, `-section` and `-page`. Every
  component and the four styles use them in place of their own numbers, so most components move by 2 to 8 pixels:
  icons sit closer to their labels, and the groups in a card stand further apart. The gaps follow `data-density`, also
  in lists, app bars, sheets and tab bars, where they did not before. `--ab-gap-scale` changes all of them at once.
- The sizes of `stack` are the five names, in order: `stack-xs` is `tight` and `stack-xl` is `page`. The larger ones
  are wider than before.
- Forms: the fields of one group stand 16 px apart, not 6, so a label reads with its own field. Choices in a group stand
  8 px apart. Put groups in a `stack stack-lg` to keep them 32 px from each other.
- The title of a group of fields is a step larger and bolder than the labels in it.
- Bars: groups in a toolbar stand 16 px apart where no line parts them, and the title of a sidebar section stands near
  its own items.
- A navbar narrower than 40rem, where its links become a menu, puts its logo, its menu button and its end 8 px apart
  instead of 16, so they keep to one row on a phone. Wider bars are as they were.
- Dialogs: the title and the text under it stand together, apart from the buttons. In an action sheet, Cancel
  (`value="cancel"`) stands apart from the choices.
- Cards: a paragraph right under the title stands half as far from it as the other parts do. Heroes: the buttons stand
  twice as far from the words as the title does from the lead.

### Same job, same look

- One rule for "chosen" in every component and style: a small thing fills with the color, a bigger one gets a ring of
  it, a row a line at its start, and one of a few side by side takes the color in its label. The table is in
  [the component standard](docs/spec/COMPONENT_STANDARD.md#25-states).
- A pressed button has a wash and a ring of its color, primary when it has none, in place of gray and black.
- The selected label of a segmented control and of tabs takes the color, and so do the current link of a navbar and its
  line (`--ab-navbar-current`). In dark themes the thumb of a segmented control is lighter than its track, not darker.
- The current row of a tree and a sidebar has a line at its start, as in a menu.
- The chosen day of a calendar is a solid circle. `--ab-calendar-soft` is gone.
- Read-only text fields lie flat inside a dashed line in every style. In Neumorphism, Clay, Jelly and Skeuo they looked
  like any other field. Disabled fields are flat there too.
- Neumorphism: a checkbox, radio, chip and page number that is on fills with its color, where only its depth and its
  label told it before. A chosen tile and a pressed button have the ring. The knob of a toggle that is off is gray, so
  you can see where it stands, and a disabled button keeps its shape.
- Clay and Jelly: a chosen chip fills with its color. Skeuo: a chosen chip and tile have the ring of light every lit key
  has.

### Styles

- The four styles of `@abgin/styles` are no longer a preview, and the format of a [pack](docs/PACKS.md) is stable.
  [Styles](docs/STYLES.md#what-you-can-count-on) says which names you can count on, and how to put your brand color into
  Clay, Jelly and Skeuo, which have colors of their own.
- Words on small colored pieces read well in every style, in light and dark: badges, chips, avatars, icon tiles, the count
  on a tab bar and chosen labels. Some colors of Clay and Jelly are a little deeper for it, the highlight of Jelly
  stays above the letters on small pieces, and in dark, colored text takes more of the light text color.
- A tab bar with a material (`data-material`) keeps readable labels in Clay, Jelly and Skeuo.
- A picture in a list row has no square plate behind it, and an app bar is not painted as a band of its own.
- The styles work with `standard.css` too. Before, their light had no direction there, and faces and shadows were missing.
- In dark themes the chosen label of a segmented control is a little lighter.
- Clay, Jelly and Skeuo now know a named dark theme (`mybrand-dark`) as dark, for the share of ink in colored text.
- A Standard or Glass region inside a style keeps the colors, shadows and corners of a theme of your own. It took the
  built-in themes' before. The theme maker writes the values the styles change a second time, so make your theme again
  with `@abgin/css/theme` or the theme builder to get this. Plain text in the region takes the theme's color too.
- With the dark theme and a style on one element, a Standard region inside has dark shadows again, not light ones.
- Skeuo, Clay and Jelly paint the round box of a dialog, not the square around it: no more light corners.
- In Jelly, the light pooled at the bottom of a button and its lighter lower end start under the letters, in any
  font, so light words on a dark button keep 4.5:1. The pool sits a little lower than before.

### Text classes and the type of each style

- An optional stylesheet, `@abgin/css/type.css` ([Text classes](docs/TYPE.md)), gives the eleven named text styles a
  class each, from `type-large-title` to `type-caption-2`, with `type-lead`, `type-muted` and `type-label`. Put
  `type-headings` on a part of the page and its `h1` to `h6` take the styles; it works with `prose` in either
  order. The full package exports it as `@abgin/abgin/type.css`, and the Tailwind plugin adds each class you use.
- Each style sets its own type, through `--ab-style-type-*` settings
  ([the type of each style](docs/spec/DESIGN_TOKENS.md#the-type-of-each-style)): Glass's running text is a step heavier
  over its moving background, Neumorphism's titles are lighter with more room, Clay's and Jelly's titles are heavier,
  and Skeuo's titles are in the system's serif, with small-capital labels. A theme's own font still wins.
- The empty state's title and the alert dialog's title follow the style's title weight and line height. In
  Neumorphism they are a few pixels taller, in Jelly a few pixels shorter.
- Text in Arabic script has no letter spacing in the text classes, in any style.
- The titles inside components follow the style's type too: dialogs and sheets, cards, empty states, heroes, app bars,
  the calendar, the data table, the timeline, toasts and the headings of groups, through one shared title
  (`shared/title.css`).
- `screen-grouped` lays a screen out as grouped lists and cards on a tinted ground, as a phone's settings do, in light
  and dark.

### Components inside components

- A component that needs something Abgin already has now uses that component, so it takes its look in every style. To
  move, change the markup:
  - The badge of a tab bar item is an indicator: `<span class="indicator-item tabbar-badge">`. The tokens
    `--ab-tabbar-badge-*` are gone; the indicator's own tokens size and color it.
  - The dot on a button is an indicator: `<span class="indicator-item btn-dot"></span>`. `--ab-btn-dot-color` and
    `--ab-btn-dot-ring` are gone.
  - The key on a button is a key cap: `<kbd class="kbd btn-kbd">`, and a key in a command row is a
    `<kbd class="kbd command-kbd">`.
  - `@abgin/ui/combobox` writes the picture of an option as an `avatar` (`combobox-picture`); the `combobox-avatar`
    part is gone.
  - `@abgin/ui/file-input` writes the upload bar as a `progress` and the remove button as a `btn`;
    `--ab-file-input-progress` is gone. "Load more" under a combobox select is a `btn`.
  - An empty `search-clear` button draws the clear mark itself, so it needs no SVG inside.
  - `@abgin/ui/input-rules` writes the strength bar over the rules as a `progress` (`input-strength`), in the color
    of danger, warning or success; the input group requires the progress. Name it with `data-strength`.
    `--ab-private-input-group-part` is gone.
- The marks that have no element of their own are drawn once, in `packages/css/src/shared`: the busy ring, the
  chevron that turns, the check, the cross, the clear mark, the magnifier and the grabber of a sheet. Each part keeps
  its size; the chevrons share one stroke, and the checks one drawing. A busy button can hold any spinner kind, as
  `<span class="spinner spinner-dots btn-spinner">`, which it sizes to its text.
- `node tools/check-drawings.ts`, part of the lint, refuses a mark drawn by hand in a component or a style. The few that
  belong to their part are listed, each with the reason, in `tools/drawing-exceptions.json`.
- A small select or combobox keeps the tight gap between its text and its arrow.

### The light keeps still

- **Breaking:** the light of the page no longer moves by itself. In Neumorphism, Clay, Jelly and Skeuo it followed the
  mouse as soon as the style's engine started, and that made pages slow: each step of the light restyled every element on
  the page. Now `--ab-light-follow` is `none` in every style and the light stays at the top left. Turn it on with
  `start(region, { follow: "pointer" })` or `engine.light.follow("pointer")`
  ([a moving light](docs/STYLES.md#a-moving-light)).
- When it is on, it costs much less: it writes one property, only when the angle changed enough to see, and on a big page
  it takes one step when the mouse comes to rest. `--ab-light-x` and `--ab-light-y` are gone, and so are `x` and `y` in
  `LightState`: nothing used them.
- `createLight()` from `@abgin/styles/light` follows nothing until you tell it to.
- New apps from `npm create @abgin` in Neumorphism and Skeuo have no style script: all it did was move the light.

### Surfaces and lines

- Lines have three jobs, each with one look: `--ab-color-separator` between the things of one group,
  `--ab-color-border` at the edge of a group, and `--ab-connector-color` with `--ab-connector-width` for a line that
  joins things. The lines of steps, timelines and tree guides are now one color and 2px; before they had two weights
  and two grays. Clay, Jelly, Neumorphism and Skeuo set each line once, so theirs match too, and show in dark.
- Surfaces are a ladder of four levels: page, region, raised, overlay. In Standard a region is a tint, a raised thing has
  a line, and only what floats has a shadow. Cards, tiles and stats lose their small shadow; accordions and tables
  lose their outline and take the tint of a list. New: `--ab-color-region` and the `--ab-surface-region-fill`,
  `-edge` and `-shadow` slots, which a style sets once for all three.
- In Glass, a menu, a tree or a calendar on the page itself lies on a region, so its rows can be read over a picture.
  Inside a card, a sidebar or any other surface it stays bare. New sheets: `glass/menu.css`, `glass/tree.css` and
  `glass/calendar.css`.
- Text starts on one edge: titles in a list where only some rows have an icon, the names in a menu with marks, and the
  hint or error under the text of its field. Separators in a list end where the content of the row ends.
- Vertical steps with one-line names show the line that joins them. There was no room for it.
- In Glass, text that lies on the page itself stays readable over a busy picture: it has a soft halo in the page's color,
  and quiet text is darker there. The new `text-halo` utility does the same for your own text. The check of a finished
  step keeps its color over a picture, too.

### One main action, and groups that move together

- The rule: one button filled with a color in each dialog, card, form, or screen. The landing starter's bar has a soft
  button now, because the hero has the main one.
- The items of a menu come in one after another, all within 320 ms. The new `--ab-motion-stagger` token sets the step.
- When a toast appears or goes, the others move as one instead of jumping.
- New in `@abgin/core/motion`: `enterTogether`, `leaveTogether`, and `moveTogether` for lists of your own. With reduced
  motion only a short fade stays.
- Pages with many components start faster: the class prefix is read once, not once per component. Tabs, toolbars, trees
  and carousels measure together and then change the page together, and a closed command palette measures nothing. A page
  with every component in it opens in 4 seconds instead of 28.

### Starters and docs

- `npm create @abgin` asks for a look after the starter: Standard, Glass, Neumorphism, Clay, Jelly or Skeuo, or takes
  `--style clay`. The app opens in it, with the stylesheet, the script and the font it needs. A brand color from `--color`
  goes into the styles that have colors of their own, too, a little deeper where white letters need it. From code: `style` in `createApp()`, and `styles()`.
- The starters and the examples use the named gaps. The phone app's lists stand out from the page again.
- New guide: [How Abgin groups things](docs/GROUPING.md).

## [0.3.0] - 2026-12-21

Nothing to rename since 0.2.0. Coming from 0.1.2, make the renames of 0.2.0 below first.

### Styles (preview)

- New package `@abgin/styles`, a preview: four looks that redraw the components, Neumorphism, Clay, Jelly and
  Skeuo. Each is one stylesheet (`@abgin/styles/clay.css`) or one file per component, with an optional engine for
  the moving light and the drag and press motion (`@abgin/styles/clay/engine`). Clay and Jelly can use Nunito,
  an opt-in font file (`@abgin/styles/fonts/nunito.css`). Jelly's opaque mode is `data-transparency="reduced"`.
  See [Styles](docs/STYLES.md).
- `selectCss` from `@abgin/css/select` takes a `designs` option: the packs of another package, such as
  `@abgin/styles/styles.json`, whose files it writes by their full import path.
- The Tailwind plugin takes the styles by name, like Glass: `languages: clay`, or several, such as
  `languages: glass, clay`. It draws the same as `@abgin/css` with the style's file.
- The styles take the class prefix: the Tailwind plugin's `prefix`, or the prefix transform, writes `.ab-btn` and
  `data-ab-design` in them too, and the engines read the prefix from the CSS, as the behaviors do.
- A Standard region inside a style looks and moves as it does on its own: the style stops at its edge, and the
  colors, motion and typeface go back to Standard's. The same goes for Glass, or another style, inside it.

### Motion

- A design language can move in its own way: a motion profile on its region sets its springs
  (`--ab-spring-snappy`, `smooth` and `bouncy`, each with its response, damping, curve and duration), how deep a press
  sinks (`--ab-press-depth`), how much it squeezes (`--ab-press-squish`), how far a dragged knob stretches
  (`--ab-drag-stretch`), and what the light of the page follows (`--ab-light-follow`). Standard keeps its springs and
  none of the rest. See [write a design language](docs/PACKS.md#5-give-it-its-own-motion).
- A moving light: the one light of the page, `--ab-light-angle`, can follow the pointer or the tilt of a phone. A
  style's engine moves it when the profile asks; `engine.light.follow("none")` keeps it still, for a switch people can
  turn off. Reduced motion keeps it still.

### Components

- New opt-in [Knob](docs/components/knob.md): a range input that `@abgin/ui/knob` turns into a dial you drag, in
  five sizes. Without the script it is a plain slider.
- New opt-in [Tile](docs/components/tile.md): a square with a picture and a short label, to press or to choose. A
  chosen tile without a color takes the ring in the color of its picture.
- A button can hold a round bead at its end for an arrow or an icon (`btn-bead`), and a range can stand up
  (`range-vertical`).
- Hover now darkens a color in its own hue, so a pale fill no longer turns gray or green when you point at it.
- Tabs: after a press, the mark rests on all of the tab. It was measured while the tab was still pressed small, and
  stayed a little over a pixel short on each side.
- The command palette and the combobox scroll only their list as you move through it, never the page, and
  `data-shortcut="none"` leaves the palette's shortcut to the page. Escape closes the modal on top, also when a dialog
  shown in place opened after it. A segmented control gives a long label the room it needs.
- A row marked with the arrow keys while the command palette is still opening lands whole in its list.
- Phones no longer draw the browser's gray tap box over a button, chip, link or toggle; keyboard focus keeps its ring.

### Browsers

- The browser tests now run in Chrome, Edge, Firefox and WebKit, and the fixes they called for are in.
- Safari: the segmented control's thumb slides again instead of jumping.

### Size

- Size budgets were raised for the new pieces (the knob, the bead, the vertical range, long segment labels) and for
  the styles' nesting, each about 2.5% above its new size; the reasons are in
  [quality strategy](docs/spec/QUALITY_STRATEGY.md). A new budget covers the Tailwind output with Clay on.

## [0.2.0] - 2026-12-20

### Breaking changes

Abgin is still at 0.x, so this release changes a few names. Each one is a search and replace:

- `data-appearance` is now `data-design`, in your markup and in prefixed builds (`data-ab-appearance` is now
  `data-ab-design`). There is no alias.
- In `@abgin/core/config`, the `appearance` option of `configure()` and the `appearance` field of `resolve()` are now
  `design`, and so is the `"appearance"` member of `Dimension`. The `Appearance` type is now `Design`, and
  `APPEARANCES` is now `BUILT_IN_DESIGNS`.
- `--ab-optics-light-angle` is now `--ab-light-angle`, the one light of the whole page.
- `selectCss({ glass })` from `@abgin/css/select` is now `selectCss({ languages })`: leave it out for every built-in
  language, or pass `[]` for Standard only. `@abgin/css/classes.json` is now version 2: the `glass` flag of each component is gone, and a `designs` map lists the languages and their patches.
- The Tailwind plugin option `glass: true` is now `languages: glass`.
- `--ab-sidebar-padding` is gone. Nothing read it, so no page changes.

### Design languages

- One attribute, `data-design`, now switches the whole design language, for the page or for any part of it. Standard
  and Glass are the first two. Components no longer know about Glass: they read a short list of surface tokens that
  each language fills in ([design languages](docs/DESIGN_LANGUAGES.md), D-113).
- Glass is now a pack: one stylesheet over those tokens, with small patches for the few components that really look
  different in it. Nothing changes in how it looks.
- Anyone can write a pack: one stylesheet and a small JSON manifest. A conformance test checks every slot, contrast in
  light and dark, reduced transparency, and forced colors ([write a design language](docs/PACKS.md)). The format is
  experimental in this release and becomes stable in the next.
- New dials: `data-shape` (`square`, `soft`, `regular`, `round`) makes corners sharper or rounder, and `data-density`
  (`compact`, `regular`, `roomy`) makes controls and gaps smaller or larger. They work in every language and in any part
  of a page, and `configure({ shape, density })` sets them. Pills and circles keep their shape.
- Themes from `@abgin/css/theme` and the theme builder set the same two dials, `--ab-roundness` and `--ab-density`.
- Text fields, the search field, the segmented control, and the stepper now share one surface role, the well, so a
  language can press them into the page.
- New showcase in the repository: Standard and Glass side by side around the same small app. Run `pnpm run showcase`.
- Standard grows by 265 bytes (Brotli) for all of this.

### Components, motion, and tools

- Every component that takes colors now names its default color, and every component that skips the colors or the sizes
  says why ([standard, sections 2.1 and 2.8](docs/spec/COMPONENT_STANDARD.md#28-colors-and-sizes-for-every-component), D-107).
  `@abgin/css/components.json` publishes both as `defaults` and `exceptions`, and the tests fail when a component has
  neither the classes nor a reason.
- Wrote down how components move ([standard, section 5.1](docs/spec/COMPONENT_STANDARD.md#51-motion)): one kind of motion
  per moment, movement with `transform` and `opacity`, and every time and curve from the motion tokens. The tests now check
  this for every stylesheet. Busy indicators share the new `--ab-duration-loop` token, so the spinning icon turns as fast
  as the spinner (800 ms instead of 1 s).
- Added iOS-like text styles, from `large-title` to `caption-2`, as `--ab-type-<style>-size`, `-leading`, `-weight`, and
  `-tracking` tokens ([design tokens](docs/spec/DESIGN_TOKENS.md#text-styles)).
- Wrote down the touch rules every component follows: target sizes, safe areas, press feedback, no double-tap zoom, `dvh`,
  and an alternative to every drag ([standard, section 5.2](docs/spec/COMPONENT_STANDARD.md#52-touch)).
- The browser tests now check every color, size, and variant of every component in both appearances, both themes, and both
  directions: each one must change what it draws, the default color must look like no color class, the eight colors must
  look different, and sizes must grow from `xs` to `xl`. A unit test also stops new raw lengths and times from creeping into
  the stylesheets; the 182 that are left can only go down.
- That color, size, and variant test now runs in WebKit too, the engine behind Safari (D-108). Run
  `pnpm run browsers:install` once to get it. It is not a Safari test: releases are still checked on a real iPhone.
- The toggle now moves like the switch on an iPhone. Hold it and the knob stretches toward where it will go; in Glass it
  also turns into a clear lens over the track. With the new optional `@abgin/ui/toggle` you can drag the knob, a flick
  decides early, and a quick second tap turns it around mid-way without losing speed. Without the script it still slides
  and stretches. Add `switch` to the input for the haptic tick in Safari on iPhone ([toggle](docs/components/toggle.md)).
- Checkboxes and radio buttons give a little when pressed and spring back, and their mark springs in. In Glass, the range
  thumb turns into a clear lens while you drag it, like the toggle's knob; `--ab-range-lens-scale` sets how much it grows.
  `@abgin/ui/auto` now listens for touches, which Safari on iPhone needs before it shows any press.
- In Glass, a button with glass of its own lights up from the middle when you press it, as iPhone glass lights up under
  your finger. Ghost and link buttons, and buttons inside a glass bar, stay as they were. Tabs give way a little when pressed, and with `@abgin/ui/tabs` their
  mark stretches toward the tab you pick and then catches up, like the segmented control
  ([button](docs/components/button.md), [tabs](docs/components/tabs.md)).
- New optional display text, for one big thing on a screen such as a clock or a number. In Glass its letters turn into
  glass, like the clock on a phone's lock screen: the picture or page behind shows through them, blurred and brighter,
  with a rim of light. It needs no script and works over anything in Chrome, Edge, and Safari; Firefox gets letters
  that brighten what is behind them. It stays real text, and turns solid with reduced transparency, more contrast, or
  forced colors. It is an inline block, as wide as its letters, so that Safari keeps the glass inside them
  ([display text](docs/components/display-text.md)).
- Menus and popovers grow out of the button that opened them, on a spring, and shrink back toward it when they close, as on
  iOS. They grow from the side they open on, also when there was no room and they flipped above the button. Tooltips swell
  a little instead of sliding. With `@abgin/ui/dropdown`, `popover`, or `tooltip` the panel grows out of the middle of its
  control. Firefox can't keep a closing panel on top of the page yet, so there it disappears at once
  ([dropdown](docs/components/dropdown.md#how-it-moves), [popover](docs/components/popover.md#how-it-moves),
  [tooltip](docs/components/tooltip.md#how-it-moves)).
- Thirteen components that were missing colors or sizes now have them, so every component takes the eight colors and
  the five sizes, or says why not ([standard, section 2.8](docs/spec/COMPONENT_STANDARD.md#28-colors-and-sizes-for-every-component)).
  - Colors for the current item, in your brand color by default: tabs, tab bar (the iOS tint), sidebar, menu, and
    pagination.
  - Colors with no default: spinner (it keeps the text color, as on iOS, so it fits inside any button), divider, tooltip (a
    solid tag of that color, in Glass too), and card (a callout: a colored border, a soft fill, or an outline).
  - Sizes from `xs` to `xl`: alert, toast, tooltip, keyboard key (it had only `sm` and `lg`), and list, as row densities.
    A plain alert and a plain list still take the size of the text around them.
  - The label of the current tab in a tab bar, and a colored spinner, are darkened just enough to stand out from the page,
    so a yellow tab is still readable.
- New optional stepper: a − and a + button around a number, for small counts like tickets or guests. The value lives in an
  `<input type="number">`, so `min`, `max`, `step`, forms, and the arrow keys work as usual. With `@abgin/ui/stepper` the
  buttons step it, and holding one keeps stepping, slowly at first and then faster, as on a phone. A mouse steps when you
  press and a touch when you lift your finger, so a page that scrolls under your thumb changes nothing. At either end of
  the range that button fades and stops, the focus stays in the input, and screen readers hear the new value. Leave the
  input out and point the buttons at one elsewhere for the iOS look, two buttons parted by a thin line. In Glass the
  capsule is a glass bar ([stepper](docs/components/stepper.md)).
- New picker (`picker`, `picker-wheel`, `picker-item`, `picker-label`): wheels you turn to choose a value, like setting
  an alarm on iPhone. Each wheel is a group of radio buttons, so a form sends its value, and it scrolls and snaps without
  a script. Where the browser can link an animation to scrolling, the rows lean back on a drum as they turn away.
  `@abgin/ui/picker` checks the row that stops on the band, turns a wheel to the row you click or reach with the arrow
  keys, lets a mouse drag a wheel, and moves past rows you can't choose, such as the 31st in a short month. In a wide
  form it stops at about the width of a phone ([picker](docs/components/picker.md)).
- New calendar (`calendar`): a month of days to pick a date from, as in Calendar on iPhone. It is drawn from an
  `<input type="date">`, which keeps the value for the form and is what people get without a script.
  `@abgin/ui/calendar` draws the month in the language and calendar of the page, so a Persian page gets the Persian
  calendar and a week that starts on Saturday, while the value stays a plain `yyyy-mm-dd`. Today is in the color, the
  chosen day in a soft circle, days outside `min` and `max` in gray, and the keys move a day, a week, a month, or a year
  ([calendar](docs/components/calendar.md)).
- New screen (`screen`, `screen-back`, `screen-zoom`): the screens of an app in one page, each a `<section>` with an
  id that a link to `#its-id` opens. Without a script the address picks the screen and the back button goes back.
  `@abgin/ui/screen` moves between them as on iPhone: a new screen slides in over the one before it, which drifts and
  darkens, back slides it away, a swipe from the start edge follows the finger, a `screen-zoom` card grows into its
  screen, and tab bar links switch with a fade. Reduced motion fades every change. The history keeps the way back and
  where each screen was scrolled, so the back button, a reload, and a shared link all work
  ([screen](docs/components/screen.md)).
- In an app of several screens, each app bar follows the large title of its own screen.
- New sample app in the examples: Fern, a plant care app for phones made only from Abgin components
  ([sample-app.html](examples/documentation/sample-app.html)). It has a Today screen with the plants that need water,
  a grid of plant cards that grow into their plant, and Settings, with a tab bar, large titles, grouped lists, swipe
  actions, a context menu, an action sheet, an alert, sheets with a picker and a calendar, toggles, steppers, chips, and
  glass text. It works in Standard and Glass, light and dark, and in English or Persian, right to left.
- An avatar in a list row's leading tile now takes the size of the tile and keeps its own circle and color, and an
  indicator on it is no longer cut off ([list](docs/components/list.md#icon-tiles)).
- New component playground in the examples ([playground.html](examples/documentation/playground.html)). Pick any of
  the 57 components and change its color, size, variant, shape, and state, switch between Standard and Glass, light and
  dark, left to right and right to left, and a phone or a wide screen. The code below it is written from what the
  preview shows, for plain HTML, React, and Vue, ready to copy. The token table lists every custom property of the
  component with its default; type a value and the preview changes, and the CSS tab shows what to add to your
  stylesheet. Every component page links to it, and the docs website can embed it
  ([how](docs/website-handoff/documentation-consumption-guide.md#embed-the-playground-on-component-pages)).
- The browser tests now run the automated accessibility checks on every component in the playground, in eight looks and
  in each of its states. They found that a disabled calendar faded without saying so: `@abgin/ui/calendar` now marks it
  `aria-disabled="true"` as well ([calendar](docs/components/calendar.md#disabled)).
- The playground keeps its look, theme, direction, and width in the address, so a copied link opens the same view.
- Every component page now has a "Customize it" table with every token of the component, its default, and what it
  changes. 240 tokens were missing before; a unit test now fails when a page leaves one out.
- `--ab-file-input-fg` now changes the color of the file name. It did nothing before, because the field set its text
  color directly.
- Every component page now has a "Do and don't" section: short pairs of advice on when to use the component, how to
  word it, and what to use instead. A unit test checks that each page has one.
- The sidebar preview in the playground no longer scrolls by 12px. The sidebar's top margin went through the page and
  made it taller than the frame; the browser tests now check that no preview scrolls inside its frame. Token defaults in
  the "Customize it" tables are all written as code now (`12px`, not 12 px).
- New theme builder in the examples ([theme-builder.html](examples/documentation/theme-builder.html)). Pick your brand
  colors, the grays, corners, density, glass, and motion, and watch the whole kit change in light and dark, in Standard
  and Glass. Every color is checked for contrast as you go, and the theme comes out as CSS to load after Abgin, or as
  the JavaScript that makes it ([make your own theme](docs/THEMES.md)).
- New `@abgin/css/theme`: `createTheme` makes a complete light and dark theme from a few choices, and `themeCss` writes
  it. It works out what your colors need (their text colors, a dark version, the glass floors, and how much text color
  colored text mixes in) the same way the build does for the built-in themes, which now use it too (D-110).
- Glass and the vivid material now read every share of the text color from the theme, so a theme of your own changes
  them as well. Before, shares that were the same in both built-in themes were written into the rules.
- The theme builder names every row of options (Grays, Density, Glass, Motion), its reset button says "Use built-in",
  and the corners show a percentage. Its browser tests now run in WebKit too.
- Two new starter pages in the examples, built only from Abgin components: a dashboard
  ([dashboard.html](examples/documentation/dashboard.html)) with figures, a sales chart, best sellers, and a table of
  orders you can search, page through, and change from a menu on each row; and a landing page
  ([landing.html](examples/documentation/landing.html)) with a hero, features, steps, stories, prices that switch
  between monthly and yearly, questions, and a sign-up form. Both work in Standard and Glass, light and dark, and fit a
  phone. With Fern, they are the starters for new apps.
- Text hidden with `visually-hidden` inside a `table-scroll` no longer makes the page wider on a phone. The scroller is
  positioned now, so the hidden text stays inside it.
- In a shell on a narrow screen, the slide-in sidebar no longer shows its collapse button. The panel closes instead of
  folding into a rail, so the button had nothing to do there.
- New `@abgin/create`: start a new app with `npm create @abgin@latest my-app`. It asks for a starter (the Fern phone
  app, the dashboard, or the landing page), writes a small Vite project, and says what to type next. `--color` starts
  the app with your brand color, made into a theme by `@abgin/css/theme`. Each starter is built from its example page,
  so a new app starts from a page the browser tests check (D-111). It is a new npm package: the maintainer publishes a
  placeholder by hand once before the release that includes it ([releasing](docs/RELEASING.md)).
- Glass letters that bend the picture: over a picture marked `data-backdrop-source`, the Optical engine now draws display
  text as thick glass in the shape of its own letters. The edges of every stroke bend the picture inward, the middle
  shows it as it is, and a highlight catches the top edges, in every script, Persian and Arabic included. The letters
  stay real text and the markup doesn't change. The engine has a new surface role, `text`, and backends get the letters
  as `BackendSurface.text` (D-112, [display text](docs/components/display-text.md#letters-that-bend-the-picture-optical)).
- New footer (`footer`, `footer-brand`, `footer-nav`, `footer-title`, `footer-bottom`, `footer-center`): the band at
  the end of a page, with the site's name, columns of links, and the small print on the last line. The columns sit at
  the far end beside the name and wrap under it on a phone; a list straight inside the nav is one row of links. Links
  are quiet until you point at them, and links and lists with a class of their own keep their look. A footer has no
  glass: it scrolls with the page, so it is content, and glass is for what floats above it. The landing starter ends
  with a footer. With it, every component in the catalog is implemented ([footer](docs/components/footer.md)).
- New hero (`hero`, `hero-content`, `hero-title`, `hero-lead`, `hero-actions`, `hero-media`): the big opening section
  of a page, with a title, a line or two about it, its main buttons, and a picture. The text and the picture sit side
  by side when there is room and one above the other on a phone, with no breakpoint to set. `hero-center` makes one
  centered column; `hero-cover` lays the text over a picture that fills the section, on a shade, and the picture moves
  a little slower than the page as you scroll past. The sizes set the title and the room around it. The landing
  starter opens with a hero ([hero](docs/components/hero.md)).
- New command palette (`command`, `command-input`, `command-list`, `command-group`, `command-item`, `command-empty`):
  type a few letters to reach any page or action, like Spotlight on a Mac. It is a `<dialog>` of links and buttons; the
  new `@abgin/ui/command` makes its field search them, ignoring case and accents, marks the best match so Enter runs it,
  moves the mark with the arrow keys while the keyboard stays in the field, and opens it with ⌘K or Ctrl+K from anywhere
  (other keys with `aria-keyshortcuts`). A row runs as a click would, after the palette closes, so it can open another
  dialog. In Glass the palette is a panel of glass. The overlays example has one for the page
  ([command palette](docs/components/command.md)).
- New tree view (`tree`, `tree-item`, `tree-lines`): folders that open and close, with the current file marked, as in
  the Files sidebar on iPad. Folders are `<details>` and files are links or buttons, so it works without a script; the
  chevrons turn and the rows of an opening folder fade in. The optional `@abgin/ui/tree` makes a long tree one Tab stop,
  with the keys of a file list: Up and Down, Right to open a folder and go in, Left to close it and go up, and typing
  the first letters of a name. `tree-lines` draws a line beside each open folder's rows. The navigation example lists
  the files of a release this way ([tree view](docs/components/tree.md)).
- New Glass check for real phones (`apps/playground/device-check.html`). Press Start and it scrolls a small app in
  Standard, in Glass, in Glass without blur, and with the optical engine at full and at automatic quality, then says in
  plain words how smooth each was and whether automatic quality stepped down in time. A cloud machine can't stand in for
  a weak phone, so releases are now checked this way on a low-end Android phone and an older iPhone
  ([checking a real device](docs/spec/RENDERING_STRATEGY.md#checking-a-real-device)). The optical scene of the
  performance lab no longer needs `OffscreenCanvas`, which Safari before 16.4 lacks.
- New pull to refresh (`refresh`, `refresh-indicator`): pull the top of a list down to check for new things, as in
  Mail on iPhone. While the area has `aria-busy="true"`, the content moves down to make room and a spinner of eight
  spokes turns above it, so the CSS works with any script. The optional `@abgin/ui/refresh` adds the pull itself: the
  content follows the finger, harder the further it goes, the spokes appear one by one, and past the spinner's height
  it sends an `abgin:refresh` event. Hand your work to `event.detail.waitUntil()` and the spinner stops when it is
  done. Pulling only works on touch screens, so keep a Refresh button for a mouse; `startRefresh()` runs the same
  update from it. The Trips example checks for new trips this way ([pull to refresh](docs/components/refresh.md)).
- New carousel (`carousel`, `carousel-track`, `carousel-item`, `carousel-previous`, `carousel-next`,
  `carousel-center`): a row of things you swipe through sideways, such as featured apps, photos, or a shelf of cards,
  that stops at each item as on iPhone. It scrolls with a finger, a trackpad, or the arrow keys without a script.
  `--ab-carousel-size` makes items narrower so the next one peeks in, and `carousel-center` stops each in the middle.
  The optional `@abgin/ui/carousel` adds previous and next buttons for a mouse, glass ones in Glass, that glide a page
  at a time and fade out at the ends. The highlights in the navigation example are a carousel now, with the page
  control under it ([carousel](docs/components/carousel.md)).
- New code entry (`code-entry`): a box for each character of a short code, such as the six digits a text message
  sends when you sign in. It is one ordinary field inside a `<div class="code-entry">`, so typing, deleting, pasting,
  and the code the phone offers from a message all work, and a screen reader hears one field. `maxlength` sets how many
  boxes, from 4 to 8. The optional `@abgin/ui/code-entry` rings the box the next character goes in and blinks a caret
  in its middle, as on iPhone; a refused code turns the boxes red and shakes them once. The data entry example has a
  "Confirm it's you" form ([code entry](docs/components/code-entry.md)).
- New color well (`color-well`, `color-well-group`): pick a color, as on iOS. On `<input type="color">` it is a round
  well with a rainbow ring around the color picked so far, and a tap opens the system's picker. On radio buttons it
  makes swatches, a few ready colors, where a color class or `--ab-color-well-color` gives each its color and the
  chosen one gets a ring. The settings example has profile colors in the account sheet, and the theme builder uses a
  well beside each color ([color well](docs/components/color-well.md)).
- New floating action button (`fab`, `fab-start`): the one main action of a screen, such as New note, in a button that
  floats over the page in the bottom corner. Add `fab` to a button; the button classes give it its color, size, and
  round shape. It keeps clear of the screen's safe areas, rises above a fixed tab bar, lifts off the page with a shadow,
  and pops in when it appears. The dashboard starter shows a New order button at phone width
  ([floating action button](docs/components/fab.md)).
- New stack (`stack`, `stack-horizontal`, `stack-layered`, `stack-spacer`): things in a column, a row, or on top of
  each other, with even space between them, like the stacks of SwiftUI. A row centers things on the line and wraps when
  there isn't room; layers put every child in the same place, such as a caption over a photo. A `stack-spacer` takes the
  room that is left and pushes what follows to the far end. `stack-start`, `stack-center`, and `stack-end` line things
  up, and the sizes set the space between, from 4 to 32 px. The landing starter uses stacks for its buttons and plan
  names ([stack](docs/components/stack.md)).
- New timeline (`timeline`, `timeline-icon`): what happened, and when, in order, such as the history of an order or a
  release. An `<ol>` where each item is an event with a dot on a line: a `<time>` shows first, small and gray, a
  `<strong>` or a heading names the event, and a `<p>` adds quiet words. `aria-current="time"` marks now with a ring,
  and the events after it get hollow dots and a dashed line. A `timeline-icon` takes the place of a dot, and a color
  class on one item colors that event alone. The reading example has a release history
  ([timeline](docs/components/timeline.md)).
- New statistic (`stat`, `stat-plain`): a few key figures at a glance, such as revenue, orders, and new customers. A
  `<dl>` with a `<div>` for each figure: the `<dt>` names it, the first `<dd>` is the number, and any other `<dd>` is a
  note. No classes inside. The figures share one surface with thin lines between them, and wrap onto more rows on a
  phone without leaving a stray line at an edge. `stat-plain` leaves the surface out. The dashboard starter's four
  figures use it now ([statistic](docs/components/stat.md)).
- New meter (`meter`, `meter-circle`): how much of something there is, such as storage or a battery. On a `<meter>`
  it is a bar that keeps its color in the good region and turns amber and red in the fair and poor ones, from the
  meter's `low`, `high`, and `optimum`. `meter-circle` makes a ring with round ends, like the rings of Apple Watch, on a
  `<meter>` or on a `<progress>` for a download; without a value, a progress ring turns. Chrome and Edge read the
  value of the ring in CSS; the new `@abgin/ui/meter` passes it on in Firefox and Safari, as `--ab-meter-value`. The
  dashboard starter's best sellers are meters now ([meter](docs/components/meter.md)).
- New steps (`steps`, `steps-vertical`): where someone is in a task of a few parts, such as a checkout. An `<ol>` with
  `aria-current="step"` on the current step is all it takes: the steps before it show a check and the line between them
  fills, the current one takes the color with a soft ring, and the rest wait in gray. A link in a step makes the whole
  step a link, and `steps-vertical` stacks them with the name beside each circle ([steps](docs/components/steps.md)).
- New rating (`rating`): stars to pick from, or stars that show a score. Put radio buttons in a `<fieldset
  class="rating">`, one per star: the chosen star and the ones before it fill, a mouse lights them up before the click,
  and a form sends the value without a script. `<meter class="rating" value="4.5" max="5">` shows a score, with part of
  a star for a half. Gold by default, with the other colors and sizes xs to xl; empty stars are outlined, as on iPhone
  ([rating](docs/components/rating.md)).
- New file input (`file-input`, `file-input-zone`): a field with a soft button inside that opens the file picker, in
  the colors, sizes, and looks of an input. For a bigger target, put it in a dashed zone that a click anywhere opens and
  that takes dropped files, without a script. `@abgin/ui/file-input` lets a drop land anywhere in the zone, lights it
  up while files are dragged over it, and lists the chosen files under it: a preview of a picture or the type of
  another file, the name, the size in the page's language, and a button that takes the file out
  ([file input](docs/components/file-input.md)).
- New combobox (`combobox`): a text field that suggests what to type, from a list that gets shorter as you type. The
  suggestions are a plain `<datalist>`, so the browser's own popup works without a script. `@abgin/ui/combobox` shows
  them in a list in the look of the page instead, in Standard or Glass: it matches anywhere in a word, ignoring capitals
  and accents, the arrow keys move through it, and Enter or a tap fills the field while the focus stays there. Change
  the datalist at any time, for example with results from a server, and the list follows. The data entry example uses
  it to add watchers ([combobox](docs/components/combobox.md)).
- New empty state (`empty-state`): what a list, a search, or a screen shows when it has nothing yet, like "No
  Results" on iPhone. A big gray picture, a short title, a line that says what to do, and maybe a button, in the middle
  of the space, fading in as it appears. Each line takes its direction from its own text, so an English search reads
  right on a Persian page. The tab bar example shows it when a search finds no mixes
  ([empty state](docs/components/empty-state.md)).
- New indicator (`indicator`, `indicator-item`): a count or a dot on the corner of an icon, a tab, or an avatar, like
  the red count on an app icon or the green dot of someone who is online on iPhone. It is red unless you pick a color,
  a longer count grows toward the start, and it pops in on a spring when it appears. `indicator-circle` moves it onto
  the edge of an avatar, and `indicator-bottom` and `indicator-start` move it to another corner. The avatar page now
  points to it for a presence dot ([indicator](docs/components/indicator.md)).
- New chip (`chip`, `chip-remove`, `chip-group`): a small capsule for a filter you turn on and off, a choice among a
  few, or a value you can remove, like the filter capsules and search tokens on iPhone. Put a checkbox or a radio button
  inside the label and it works with no script and sends its value with the form; `aria-pressed` on a button works too.
  Off it is a soft gray, on it fills with its color, and a press squeezes it a little. An empty `chip-remove` draws a
  cross, and a picture or avatar at the start hugs the edge. `chip-soft` and `chip-outline` give two quieter looks
  ([chip](docs/components/chip.md)).
- New skeleton (`skeleton`, `skeleton-circle`): gray shapes that hold the place of content while it loads, so nothing
  jumps when it arrives. An empty one is a line-tall bar, placeholder text inside one turns into a bar for each line,
  and one around a picture keeps its size. It fades slowly while it waits, stays still with reduced motion, and its
  gray is see-through, so it works on glass ([skeleton](docs/components/skeleton.md)).
- New avatar (`avatar`, `avatar-group`): a person's picture in a circle, or their initials on a soft gray when there is
  no picture, as in Contacts on iPhone. A color class tints the initials circle, the sizes match buttons, and
  `avatar-square` rounds the corners for a team or an app. `avatar-group` stacks a few avatars, each tucked under the one before it, with a gap
  cut out between them so that it shows whatever is behind
  ([avatar](docs/components/avatar.md)).
- New page control (`page-control`, `page-control-dot`): the row of dots under pages you swipe through, as under the
  screenshots of an app in the App Store. Each dot is a link to its page, so a click scrolls there without a script.
  `@abgin/ui/page-control` lights the dot of the page on show as you swipe, glides to a page without changing the
  address, and makes the dots one Tab stop with the arrow keys. With more than nine dots, the row of dots follows the lit
  one and shrinks toward its ends, as on iOS ([page control](docs/components/page-control.md)).
- New context menu (`context-menu`): the menu a right click or a long press opens on an item, as on a Mac and on
  iPhone. Name it with `data-context-menu` on the item. `@abgin/ui/context-menu` opens it at the pointer, or under the
  item for a long press, Shift+F10, or the menu key, keeps it inside the window, and gives it the keys of a menu. The
  long press is its own, so it works on iPhone too, and the item sinks a little while you hold it
  ([context menu](docs/components/context-menu.md)).
- New swipe actions (`swipe`, `swipe-actions`): swipe a row to the side and a few buttons appear behind it, at its
  end, its start, or both, as in Mail on iPhone. The row scrolls sideways and snaps, so a finger, a trackpad, and the
  Tab key open it without a script. `@abgin/ui/swipe` adds a mouse drag, keeps one row open at a time, and closes it
  with a tap, Escape, or an action ([swipe actions](docs/components/swipe.md)).
- New `sheet-actions`, for the action sheet of a phone: a few choices about something the person just did, rising
  from the bottom. Its title and message are small and quiet, and each choice is a capsule across the sheet. On a wide
  screen it is a small card in the middle, as wide as `--ab-sheet-wide` ([sheet](docs/components/sheet.md#action-sheets)).
- New `modal-alert`, for a short question with two or three answers, like the alerts on a phone. Add it to a modal
  with `role="alertdialog"`: the box gets narrow and round, the text starts at the reading edge, and the buttons become
  capsules across its width, side by side when two fit and one above the other when there are more. It pops in from a
  little larger instead of rising. The new `--ab-modal-rise` token sets how far any modal rises as it opens
  ([modal](docs/components/modal.md#alerts)).
- Fixed: the `hidden` attribute did nothing on 37 components, such as a card, a button, or an empty state, because
  their own `display` won over the browser's. It now always hides, from the base styles. `hidden="until-found"` keeps
  the browser's own way of hiding, so find in page can still open it.
- Fixed: in Glass with less transparency, outline buttons stayed see-through over pictures and were hard to read. They now
  get the page color as their fill, as the rest of the glass turns solid ([button](docs/components/button.md)).
- Fixed: a busy button with an icon showed the spinner next to the icon, squeezed into icon-only buttons when the icon
  stylesheet was loaded. The spinner now takes the place of the icons. A bare SVG in a button, without a `width`, is now
  drawn at icon size instead of filling the button.
- The selection of a segmented control and of a tab bar stretches toward the item you pick, its leading edge first, and
  then catches up, instead of sliding stiffly. Holding the selected segment presses its thumb in a little, as on iOS. In
  Glass both turn into a clear lens while they move or while you hold them, and grow past the bar for a moment;
  `--ab-segmented-lens-scale` and `--ab-tabbar-lens-scale` set how much
  ([segmented control](docs/components/segmented.md), [tab bar](docs/components/tabbar.md)).
- Every component you can use now has a disabled state, with `disabled` or `aria-disabled="true"`. They all fade by the
  same new `--ab-state-disabled-opacity` token (0.5) instead of four different amounts. Accordion items, tab bar tabs, the
  search field, sheet buttons, and inline field labels didn't have one before. A disabled control no longer answers
  hover, presses, or the glass lens. An unavailable link or summary can't be followed or opened by the pointer, and with
  `@abgin/ui/auto` not by Enter either. Menu and pagination items fade instead of turning gray, and sidebar items fade
  instead of looking muted.
- Focus rings now fade in and grow out from the edge over 120 ms in every component, instead of appearing at once.
  Optical glass treats outline changes as paint, so a focused surface keeps its glass while the ring fades in.
- New `--ab-lens-scale`, `--ab-lens-opacity`, and `--ab-lens-highlight` tokens tune the glass lens,
  `--ab-toggle-lens-scale` how big the toggle's lens gets (it grows past the track so you see it around your thumb), and
  `--ab-toggle-stretch` how far the knob stretches ([design tokens](docs/spec/DESIGN_TOKENS.md#lens)).
- The spring solver and the drag math moved from the Glass engine to `@abgin/core/motion` (D-109), so component scripts
  move exactly like Optical glass. `readSpring()` reads the same spring tokens the stylesheets use.
- Use successful CI for the tagged commit during npm release so the test suite runs once.
- Update the public Quick Start to install from npm and keep its exact package pin in sync with release version updates.

## [0.1.2] - 2026-12-03

- Published all seven Abgin packages from the GitHub Release workflow using npm Trusted Publishing.
- Wait for npm to make newly published packages available before verifying and promoting a release.
- Add one command to align the package versions and exact example dependency pins for a release.
- Align the standalone package's workspace name with the published `@abgin/abgin` name and report its version from its manifest.

## [0.1.0] - 2026-12-03

- Published the initial npm release manually, including `@abgin/abgin` and `@abgin/icons`.

- Added an opt-in [Sheet](docs/components/sheet.md) (D-106): the iOS card that slides up, floats at half height,
  grows when pulled up and closes when pulled down with `@abgin/ui/sheet`, and is glass while it floats.
- Added an opt-in [Grouped list](docs/components/list.md), the rows of an iOS settings screen: icon tiles, values,
  chevrons, checkmarks, and separators that start where the text starts.
- Added an opt-in [Search field](docs/components/search.md): a capsule with an icon and a clear button that
  appears with text and clears the field without a script.
- Added an opt-in [App bar](docs/components/appbar.md), the navigation bar of an app screen as on iOS: floating
  round buttons and button groups, a large title that hands over to the small one, and a soft scroll edge.
- Added an opt-in [Tab bar](docs/components/tabbar.md): a floating capsule with a sliding lens, a round search
  button, an accessory, and `@abgin/ui/tabbar`, which minimizes it on scroll as on iOS.
- Added the opt-in `vivid` glass material (`@abgin/css/glass/vivid.css`, D-105): see-through bars in the CSS quality,
  with legibility floors derived over the softened backdrop and labels in the full text color.
- Added an opt-in [Segmented control](docs/components/segmented.md): a radio group with a sliding thumb, in CSS
  alone, with a glass track and lens in the Glass appearance.
- Added an opt-in [Application shell](docs/components/shell.md) that places a sidebar, the content, and an outline,
  keeps them in view while scrolling, and turns the sidebar into a slide-in panel on narrow screens without JavaScript.
- Added an opt-in [Sidebar](docs/components/sidebar.md) with a header, main action, sections, badges, groups, and a
  collapsible icon rail, in Standard and Glass. `@abgin/ui/sidebar` toggles and remembers the rail and shows its labels
  as tooltips.
- Added an opt-in [Icon](docs/components/icon.md) component that sizes, colors, and aligns icons from any set, and
  the dependency-free `@abgin/icons` package, which renders Hugeicons, Font Awesome, Lucide, or your own SVG files
  as accessible markup at build time.
- Fixed temporary low-contrast text in tabs, buttons, and text fields during theme and appearance changes.
- Fixed outdated optical Glass pixels when opening a disclosure moved a nearby surface.
- Fixed optical Glass layers staying visible when a descendant change adds tint or scrim to its Background.
- Menu styles now show the expanded and collapsed states of [native navigation groups](docs/components/menu.md#expandable-navigation).
- Optical Glass can sample a [declared Background image or picture](docs/BACKGROUND.md#using-the-image-with-optical-glass)
  when its visible crop covers the surface and its paint can be verified.
- Added an opt-in [Background stylesheet](docs/BACKGROUND.md) for themed scenes, responsive decorative images,
  and readability overlays.
- Added opt-in [Code](docs/components/code.md), [Kbd](docs/components/kbd.md), and [Prose](docs/PROSE.md) styles
  for examples, keyboard hints, and long-form content.
- Added [Clipboard behavior](packages/ui/README.md#clipboard) for copying explicit text from native buttons
  with accessible result feedback.
- Documented a [Quick Start using the private candidate](docs/INSTALLATION.md#quick-start-with-the-private-candidate)
  and added [runnable component examples](examples/documentation/README.md), including keyboard, validation, and Glass fallback scenarios.
- Updated the [release-readiness summary](docs/RELEASE_READINESS.md) to record the completed implementation review
  and the remaining requirements for public release.

## 0.1.0 candidate

- Standard CSS for 31 components, built-in Light and Dark themes, system theme selection, logical layout, and per-component CSS imports.
- Optional CSS Glass and on-demand WebGL 2 rendering for eligible declared sources, with accessibility preferences and fallback behavior.
- Optional keyboard, focus, and lifecycle behaviors for navigation and overlays, plus automatic mounting for changing DOM.
- Tailwind CSS 4 integration, a standalone browser distribution, and examples for common client and server frameworks.

The reviewed candidate had six packages. See the [versioning and migration policy](docs/RELEASING.md).
