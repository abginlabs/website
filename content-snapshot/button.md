---
id: "button"
route: "/docs/components/button/"
title: "Button"
description: "Use <button> for an action and an <a href> with the same classes when the control leads to another page."
kind: "component"
category: "Components"
group: "Actions"
order: 4
sourcePath: "docs/components/button.md"
sourceRevision: "bc2d4db6a270a1452238d91c42ebdb4d9c4ba680"
frameworkVersion: "0.1.2"
releaseStatus: "stable"
componentId: "button"
optional: false
---
# Button

Use `<button>` for an action and an `<a href>` with the same classes when the control leads to another page.

```html
<button type="button" class="btn btn-primary">Save changes</button>
<a class="btn btn-outline" href="/plans">Compare plans</a>
<button type="button" class="btn btn-square" aria-label="Add"><svg aria-hidden="true">...</svg></button>
```

The [release card example](../../examples/documentation/reading.html#button) has a working navigation link styled as a primary button and a disabled Publish button.

## Classes

Element: `<button>`, `<a>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `btn` | Base class |
| `btn-primary`, `btn-secondary`, `btn-accent`, `btn-neutral`, `btn-info`, `btn-success`, `btn-warning`, `btn-error` | Semantic color |
| `btn-xs`, `btn-sm`, `btn-md`, `btn-lg`, `btn-xl` | Size; `md` is the default |
| `btn-soft` | Quiet fill |
| `btn-outline` | Border without a fill |
| `btn-ghost` | Neither fill nor border at rest |
| `btn-link` | Looks like a link |
| `btn-pill` | Capsule |
| `btn-square` | Equal sides, for icons |
| `btn-circle` | Circle, for icons |
| `btn-block` | Fills the available inline size |
| `btn-wide` | Larger minimum inline size |

## States

| State | Markup | Look |
|---|---|---|
| Disabled | `disabled` | Faded, no pointer response |
| Unavailable | `aria-disabled="true"` | Faded and still focusable. The application must suppress activation. |
| Pressed | `aria-pressed="true"` | Darker, with a ring |
| Busy | `aria-busy="true"` | A spinner before the label; in icon-only buttons in the place of the icon |

To prevent duplicate form submissions, have the form's `submit` handler ignore new submissions while a request is pending.
Set `aria-busy="true"` on the submit button during that request to show the spinner.

## Accessibility

- Set `type="button"` for an action that should leave its form untouched. The native default is `submit`.
- Give icon-only buttons an accessible name such as `aria-label`. A busy button keeps its name in the accessibility
  tree.
- Buttons have a minimum target size of 24 × 24 px, which increases to 44 × 44 px for coarse pointers.
- `btn-link` retains native button behavior when applied to a button. Use [`link`](link.md) for navigation within text.

## Direction

The label, icons, and the spinner follow the inline axis. Icons that point along it need the `mirror-rtl` utility.

## Standard and glass

A control surface (role `control`).

- Solid buttons use the semantic or neutral glass tint. `btn-soft` keeps its own fill, and `btn-outline` uses the
  neutral tint. The built-in glass fills target 4.5:1 label contrast.
- `btn-ghost` and `btn-link` have no material: on glass they need a surface behind them.
- Inside a glass surface a button draws no material of its own (no glass on glass); colored ones keep their tint, soft ones a wash.
- `<input type="submit" class="btn">` keeps the CSS material in every quality, because an input cannot host a layer.

## Limits

A bare text label breaks long words in viewports and containers below 30rem only. Put the label in an element
(`<span>Label</span>`) where it must break in narrow columns of wide pages.
