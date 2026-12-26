---
id: "components"
route: "/docs/components/"
title: "Components"
description: "Find the markup, classes, behaviors, and stylesheets for every Abgin component."
kind: "catalog"
category: "Components"
order: 11
sourcePath: "docs/components/README.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
---
# Components

Abgin includes 31 required components and 56 optional components. The catalog lists the base classes, modifiers,
behavior requirements, and surface roles.
Each component page shows recommended markup and explains its keyboard behavior, accessibility, direction, and
appearance. It opens with where the component fits: **Any screen**, or **Best on phones**, with what to use on a desktop
instead. For shared rules, see the [component standard](../spec/COMPONENT_STANDARD.md), and
[How Abgin groups things](../GROUPING.md) for laying out a page with them.
The [runnable catalog](../../examples/documentation/README.md) shows the components in complete pages.

Import `@abgin/css/standard.css` for the default Standard catalog, and `@abgin/styles/glass.css` after it for Glass.
To import a single component, include the tokens and base styles.

```css
@import "@abgin/css/layers.css";
@import "@abgin/css/tokens.css";
@import "@abgin/css/base.css";
@import "@abgin/css/components/card.css";
```

For selective glass styles, add `@abgin/styles/glass/base.css` and the matching `@abgin/styles/glass/<component>.css` where
the component provides one. `@abgin/css/select` finds the required files from markup. The published component registry
is `@abgin/css/components.json`.

### Actions

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Button](button.md) | `btn` | color, size, variant (soft, outline, ghost, link), shape (pill, square, circle), layout (block, wide) | none | control |
| [Button group](join.md) | `join` | size, vertical layout | none | none |
| [Link](link.md) | `link` | color | none | none |

### Form controls

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Checkbox](checkbox.md) | `checkbox` | color, size | none | control (CSS only) |
| [Field](field.md) | `field` | size, inline layout, errors that show by themselves | `@abgin/ui/field`, optional | none |
| [Input](input.md) | `input` | color, size, variant (outline, ghost) | none | container |
| [Radio](radio.md) | `radio` | color, size | none | control (CSS only) |
| [Range](range.md) | `range` | color, size | none | control (CSS only) |
| [Select](select.md) | `select` | color, size, variant (outline, ghost) | none | container |
| [Textarea](textarea.md) | `textarea` | color, size, variant (outline, ghost) | none | container |
| [Toggle](toggle.md) | `toggle` | color, size | none | control (CSS only) |

### Data display and layout

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Accordion](accordion.md) | `accordion` | size | none | container |
| [Badge](badge.md) | `badge` | color, size, variant (soft, outline) | none | none |
| [Card](card.md) | `card` | color, size, variant (soft, outline) | none | container |
| [Divider](divider.md) | `divider` | color | none | none |
| [Table](table.md) | `table` | size, zebra rows | none | container |

### Navigation

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Breadcrumbs](breadcrumbs.md) | `breadcrumbs` | size | none | none |
| [Menu](menu.md) | `menu` | color, size | optional | none |
| [Navbar](navbar.md) | `navbar` | size, floating and sticky layouts | none | bar |
| [Pagination](pagination.md) | `pagination` | color, size | none | none |
| [Tabs](tabs.md) | `tabs` | color, size, variant (soft, outline) | required | bar (list), control (indicator) |
| [Toolbar](toolbar.md) | `toolbar` | size | required | bar |

### Feedback

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Alert](alert.md) | `alert` | color, size, variant (soft, outline) | none | container |
| [Progress](progress.md) | `progress` | color, size | none | none |
| [Spinner](spinner.md) | `spinner` | color, size | none | none |
| [Toast](toast.md) | `toast` | color, size | required | overlay |

### Overlays

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Drawer](drawer.md) | `drawer` | size, edge (inline end, block end) | optional | overlay |
| [Dropdown](dropdown.md) | `dropdown` | size | optional | overlay |
| [Modal](modal.md) | `modal` | size | optional | overlay |
| [Popover](popover.md) | `popover` | size | optional | overlay |
| [Tooltip](tooltip.md) | `tooltip` | color, size | required | overlay |

### Optional presentation components

| Component | Base classes | Selective stylesheet |
|---|---|---|
| [App bar](appbar.md) | `appbar` | `@abgin/css/components/appbar.css`, `@abgin/styles/glass/appbar.css`, and `@abgin/ui/appbar` |
| [Application shell](shell.md) | `shell` | `@abgin/css/components/shell.css` |
| [Avatar](avatar.md) | `avatar`, `avatar-group` | `@abgin/css/components/avatar.css` |
| [Button extras](button-extra.md) | `btn-label`, `btn-sub`, `btn-fold`, `btn-count`, `btn-dot`, `btn-kbd`, `btn-external`, `btn-dash` | `@abgin/css/components/button-extra.css`, and `@abgin/ui/tooltip` for the name of a folded button |
| [Calendar](calendar.md) | `calendar` | `@abgin/css/components/calendar.css`, and `@abgin/ui/calendar`, which draws the month |
| [Carousel](carousel.md) | `carousel` | `@abgin/css/components/carousel.css`, and `@abgin/ui/carousel` for the previous and next buttons, which are [buttons](button.md) |
| [Chart](chart.md) | `chart` | `@abgin/css/components/chart.css`, and `@abgin/ui/chart`, which draws the numbers; with `@abgin/ui/tooltip` they show under the mouse |
| [Chat](chat.md) | `chat` | `@abgin/css/components/chat.css`, with [avatars](avatar.md) for the pictures |
| [Chip](chip.md) | `chip`, `chip-group` | `@abgin/css/components/chip.css`, and `@abgin/ui/chip-filter` for a row of filters |
| [Code](code.md) | `code-block`, `code-inline` | `@abgin/css/components/code.css` |
| [Combobox](combobox.md) | `combobox` | `@abgin/css/components/combobox.css`, `@abgin/styles/glass/combobox.css`, and `@abgin/ui/combobox` for a list in the look of the page |
| [Code entry](code-entry.md) | `code-entry` | `@abgin/css/components/code-entry.css`, and `@abgin/ui/code-entry` to ring the box the next digit goes in |
| [Color field](color-field.md) | `color-field` | `@abgin/css/components/color-field.css`, `@abgin/styles/glass/color-field.css`, and `@abgin/ui/color-field` to keep the swatch and the code in step |
| [Color well](color-well.md) | `color-well` | `@abgin/css/components/color-well.css` |
| [Context menu](context-menu.md) | `context-menu` | `@abgin/css/components/context-menu.css`, `@abgin/styles/glass/context-menu.css`, and `@abgin/ui/context-menu` |
| [Countdown](countdown.md) | `countdown` | `@abgin/css/components/countdown.css`, and `@abgin/ui/countdown` to count |
| [Data table](data-table.md) | `data-table` | `@abgin/css/components/data-table.css`, and `@abgin/ui/data-table` to sort, choose, search, and page |
| [Date field](date-field.md) | `date-field` | `@abgin/css/components/date-field.css`, `@abgin/styles/glass/date-field.css`, and `@abgin/ui/date-field` for a calendar or a list of times beside the field |
| [Display text](display-text.md) | `display-text` | `@abgin/css/components/display-text.css`, `@abgin/styles/glass/display-text.css` |
| [Empty state](empty-state.md) | `empty-state` | `@abgin/css/components/empty-state.css` |
| [Floating action button](fab.md) | `fab` | `@abgin/css/components/fab.css` |
| [FAB openings](fab-openings.md) | `fab-quarter`, `fab-half`, `fab-row`, `fab-morph` | `@abgin/css/components/fab-openings.css` |
| [File input](file-input.md) | `file-input`, `file-input-zone` | `@abgin/css/components/file-input.css`, and `@abgin/ui/file-input` to list the chosen files |
| [Footer](footer.md) | `footer` | `@abgin/css/components/footer.css` |
| [Hero](hero.md) | `hero` | `@abgin/css/components/hero.css` |
| [Image shapes](cutout.md) | `cutout` | `@abgin/css/components/cutout.css` |
| [Icon](icon.md) | `icon` | `@abgin/css/components/icon.css`, with `@abgin/icons` for icon sets |
| [Indicator](indicator.md) | `indicator` | `@abgin/css/components/indicator.css` |
| [Input group](input-group.md) | `input-group`, with `input` | `@abgin/css/components/input-group.css`, `@abgin/styles/glass/input-group.css`, `@abgin/ui/input-group` for the buttons and the counter, and `@abgin/ui/input-rules` for password rules |
| [Keyboard key](kbd.md) | `kbd` | `@abgin/css/components/kbd.css` |
| [Grouped list](list.md) | `list` | `@abgin/css/components/list.css` |
| [Look switcher](look-switch.md) | `look-switch` | `@abgin/css/components/look-switch.css`, with [chips](chip.md) and a [swap](swap.md), and `@abgin/styles/look` to switch |
| [Mega menu](navbar-mega.md) | `navbar-mega` | `@abgin/css/components/navbar-mega.css`, in a [navbar](navbar.md) |
| [Meter](meter.md) | `meter` | `@abgin/css/components/meter.css`, and `@abgin/ui/meter` for the ring in Firefox and Safari |
| [Page control](page-control.md) | `page-control` | `@abgin/css/components/page-control.css`, and `@abgin/ui/page-control` to light the dot of the page on show |
| [Pull to refresh](refresh.md) | `refresh` | `@abgin/css/components/refresh.css`, and `@abgin/ui/refresh` for the pull |
| [Rating](rating.md) | `rating` | `@abgin/css/components/rating.css` |
| [Picker](picker.md) | `picker` | `@abgin/css/components/picker.css`, and `@abgin/ui/picker` for the value on the band |
| [Screen](screen.md) | `screen` | `@abgin/css/components/screen.css`, and `@abgin/ui/screen` for the iOS motion between screens |
| [Search field](search.md) | `search` | `@abgin/css/components/search.css`, `@abgin/styles/glass/search.css` |
| [Segmented control](segmented.md) | `segmented` | `@abgin/css/components/segmented.css`, `@abgin/styles/glass/segmented.css` |
| [Skeleton](skeleton.md) | `skeleton` | `@abgin/css/components/skeleton.css` |
| [Spinner kinds](spinner-kinds.md) | `spinner-dots`, `spinner-bars`, `spinner-pulse`, `spinner-orbit`, `spinner-morph` | `@abgin/css/components/spinner-kinds.css` |
| [Stack](stack.md) | `stack` | `@abgin/css/components/stack.css` |
| [Statistic](stat.md) | `stat` | `@abgin/css/components/stat.css` |
| [Status dot](status.md) | `status` | `@abgin/css/components/status.css`, with an [indicator](indicator.md) on a picture |
| [Status motions](status-motion.md) | `status-ping`, `status-pulse`, `status-bounce`, `status-blink`, `status-live` | `@abgin/css/components/status-motion.css` |
| [Steps](steps.md) | `steps` | `@abgin/css/components/steps.css` |
| [Stepper](stepper.md) | `stepper` | `@abgin/css/components/stepper.css`, `@abgin/styles/glass/stepper.css`, and `@abgin/ui/stepper` |
| [Swap](swap.md) | `swap`, `swap-theme` | `@abgin/css/components/swap.css`, `@abgin/styles/glass/swap.css` for the light that crosses it, and `@abgin/ui/theme-switch` for the light and dark switch |
| [Swipe actions](swipe.md) | `swipe` | `@abgin/css/components/swipe.css`, and `@abgin/ui/swipe` for a mouse drag |
| [Command palette](command.md) | `command` | `@abgin/css/components/command.css`, `@abgin/styles/glass/command.css`, and `@abgin/ui/command` to search |
| [Tile](tile.md) | `tile`, `tile-group` | `@abgin/css/components/tile.css` |
| [Knob](knob.md) | `knob` | `@abgin/css/components/knob.css`, and `@abgin/ui/knob` to draw the dial and turn it |
| [Timeline](timeline.md) | `timeline` | `@abgin/css/components/timeline.css` |
| [Tree view](tree.md) | `tree` | `@abgin/css/components/tree.css`, and `@abgin/ui/tree` for the arrow keys |
| [Sheet](sheet.md) | `sheet` | `@abgin/css/components/sheet.css`, `@abgin/styles/glass/sheet.css`, and `@abgin/ui/sheet` |
| [Tab bar](tabbar.md) | `tabbar-dock`, `tabbar` | `@abgin/css/components/tabbar.css`, `@abgin/styles/glass/tabbar.css`, and `@abgin/ui/tabbar` |
| [Sidebar](sidebar.md) | `sidebar` | `@abgin/css/components/sidebar.css`, `@abgin/styles/glass/sidebar.css`, and `@abgin/ui/sidebar` |

The [Prose stylesheet](../PROSE.md) styles scoped article content. The
[Clipboard behavior](../../packages/ui/README.md#clipboard) can be mounted on pages with copy buttons.

## Rules that hold for all of them

- **Markup.** Choose the design with `data-style`, theme with `data-theme`, and direction with `dir` on an ancestor
  or component. Use the same classes in every configuration.
- **Modifiers.** Pick one supported modifier per family. Supported modifiers compose in any order.
- **Colors.** The semantic colors are `primary`, `secondary`, `accent`, `neutral`, `info`, `success`, `warning`, and
  `error`. Built-in text colors target 4.5:1 against the theme’s base colors.
- **Sizes.** The shared control heights for `xs`, `sm`, `md`, `lg`, and `xl` are 24, 32, 40, 48, and 56 px.
- **States.** Use the native or ARIA attributes appropriate to the element, including `disabled`, `readonly`,
  `required`, `aria-invalid`, `aria-busy`, `aria-pressed`, and `aria-selected`.
- **Tokens.** Set component tokens such as `--ab-btn-bg` and `--ab-card-radius` on one element or a subtree.
- **Glass.** Controls and raised surfaces can use glass material. Content containers such as cards, tables, fields,
  alerts, and accordions keep their normal fills. Checkboxes, radios, toggles, and ranges use CSS material because
  native inputs cannot host layers.
- **JavaScript.** Import behaviors by component from `@abgin/ui/<component>`. Optional behaviors add to what the browser
  provides. Mount overlay behaviors on the document, for example `modal.mount(document)`, and mount `tabs` and `toolbar`
  on their own elements. `@abgin/ui/auto` mounts those behaviors and loads modules as the page needs them.

```js
import { autoInit } from "@abgin/ui/auto";
import { createScope } from "@abgin/core/lifecycle";

autoInit(createScope());
```

The [Tailwind plugin](../../packages/tailwind/README.md) follows this component catalog. The
[framework examples](../../examples/README.md) use the same classes and public behavior modules across environments.
