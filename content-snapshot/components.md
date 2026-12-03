---
id: "components"
route: "/docs/components/"
title: "Components"
description: "Find the markup, classes, behaviors, and stylesheets for every Abgin component."
kind: "catalog"
category: "Components"
order: 3
sourcePath: "docs/components/README.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
---
# Components

Abgin includes 31 required components and nine optional components. The catalog lists the base classes, modifiers,
behavior requirements, and surface roles.
Each component page shows recommended markup and explains its keyboard behavior, accessibility, direction, and
appearance. For shared rules, see the [component standard](../spec/COMPONENT_STANDARD.md).
The [runnable catalog](../../examples/documentation/README.md) shows the components in complete pages.

Import `@abgin/css/abgin.css` for the default catalog with Glass CSS or `@abgin/css/standard.css` for the default
Standard catalog. To import a single component, include the tokens and base styles.

```css
@import "@abgin/css/layers.css";
@import "@abgin/css/tokens.css";
@import "@abgin/css/base.css";
@import "@abgin/css/components/card.css";
```

For selective glass styles, add `@abgin/css/glass/base.css` and the matching `@abgin/css/glass/<component>.css` where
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
| [Field](field.md) | `field` | size, inline layout | none | none |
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
| [Card](card.md) | `card` | size, variant (soft, outline) | none | container |
| [Divider](divider.md) | `divider` | none | none | none |
| [Table](table.md) | `table` | size, zebra rows | none | container |

### Navigation

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Breadcrumbs](breadcrumbs.md) | `breadcrumbs` | size | none | none |
| [Menu](menu.md) | `menu` | size | optional | none |
| [Navbar](navbar.md) | `navbar` | size, floating and sticky layouts | none | bar |
| [Pagination](pagination.md) | `pagination` | size | none | none |
| [Tabs](tabs.md) | `tabs` | size, variant (soft, outline) | required | bar (list), control (indicator) |
| [Toolbar](toolbar.md) | `toolbar` | size | required | bar |

### Feedback

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Alert](alert.md) | `alert` | color, variant (soft, outline) | none | container |
| [Progress](progress.md) | `progress` | color, size | none | none |
| [Spinner](spinner.md) | `spinner` | size | none | none |
| [Toast](toast.md) | `toast` | color | required | overlay |

### Overlays

| Component | Base class | Modifier families | JavaScript | Surface role |
|---|---|---|---|---|
| [Drawer](drawer.md) | `drawer` | size, edge (inline end, block end) | optional | overlay |
| [Dropdown](dropdown.md) | `dropdown` | size | optional | overlay |
| [Modal](modal.md) | `modal` | size | optional | overlay |
| [Popover](popover.md) | `popover` | size | optional | overlay |
| [Tooltip](tooltip.md) | `tooltip` | none | required | overlay |

### Optional presentation components

| Component | Base classes | Selective stylesheet |
|---|---|---|
| [App bar](appbar.md) | `appbar` | `@abgin/css/components/appbar.css`, `@abgin/css/glass/appbar.css`, and `@abgin/ui/appbar` |
| [Application shell](shell.md) | `shell` | `@abgin/css/components/shell.css` |
| [Code](code.md) | `code-block`, `code-inline` | `@abgin/css/components/code.css` |
| [Icon](icon.md) | `icon` | `@abgin/css/components/icon.css`, with `@abgin/icons` for icon sets |
| [Keyboard key](kbd.md) | `kbd` | `@abgin/css/components/kbd.css` |
| [Grouped list](list.md) | `list` | `@abgin/css/components/list.css` |
| [Search field](search.md) | `search` | `@abgin/css/components/search.css`, `@abgin/css/glass/search.css` |
| [Segmented control](segmented.md) | `segmented` | `@abgin/css/components/segmented.css`, `@abgin/css/glass/segmented.css` |
| [Sheet](sheet.md) | `sheet` | `@abgin/css/components/sheet.css`, `@abgin/css/glass/sheet.css`, and `@abgin/ui/sheet` |
| [Tab bar](tabbar.md) | `tabbar-dock`, `tabbar` | `@abgin/css/components/tabbar.css`, `@abgin/css/glass/tabbar.css`, and `@abgin/ui/tabbar` |
| [Sidebar](sidebar.md) | `sidebar` | `@abgin/css/components/sidebar.css`, `@abgin/css/glass/sidebar.css`, and `@abgin/ui/sidebar` |

The [Prose stylesheet](../PROSE.md) styles scoped article content. The
[Clipboard behavior](../../packages/ui/README.md#clipboard) can be mounted on pages with copy buttons.

## Rules that hold for all of them

- **Markup.** Choose appearance with `data-appearance`, theme with `data-theme`, and direction with `dir` on an ancestor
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
