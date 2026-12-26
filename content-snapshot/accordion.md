---
id: "accordion"
route: "/docs/components/accordion/"
title: "Accordion"
description: "Use an accordion to group related sections that readers can expand individually. Native <details> elements supply the disclosure behavior."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 43
sourcePath: "docs/components/accordion.md"
sourceRevision: "76fb1a6c60b926caae525ac5d57ca011a01f93e3"
frameworkVersion: "0.5.2"
releaseStatus: "stable"
componentId: "accordion"
optional: false
---
# Accordion

Use an accordion to group related sections that readers can expand individually. Native `<details>` elements supply the
disclosure behavior.

**Any screen.**

```html
<div class="accordion">
  <details class="accordion-item" name="faq" open>
    <summary>What is included?</summary>
    <p>Everything in the list, and the support.</p>
  </details>
  <details class="accordion-item" name="faq">
    <summary>Can I cancel?</summary>
    <p>At any time.</p>
  </details>
</div>
```

[Try it in the playground](../../examples/documentation/playground.html?component=accordion), with every color, size,
and look, and its code for HTML, React, and Vue.

Open the [release questions example](../../examples/documentation/reading.html#accordion). The two disclosures share a `name`, so opening one closes the other in browsers that support named groups.

## Classes

Element: `<details name> with <summary>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `accordion` | Base class |
| `accordion-item` | One section, a `<details>` element |
| `accordion-xs`, `accordion-sm`, `accordion-md`, `accordion-lg`, `accordion-xl` | Size; `md` is the default |

## How it moves

| Moment | What you see |
|---|---|
| Open or close an item | The chevron turns over. The content shows or hides at once |
| Hover | The summary row tints under the pointer |
| Keyboard focus | A focus ring fades in |
| Disabled | Faded, and it doesn't open |

With reduced motion the chevron flips at once.

## Disabled

An item you can't open yet takes `aria-disabled="true"` on its summary. It fades, and it doesn't open from a click, a tap,
or Enter (Enter needs `@abgin/ui/auto`). It stays in the Tab order, so people can still find it.

```html
<details class="accordion-item">
  <summary aria-disabled="true">Export to PDF</summary>
  <p>Available on the Pro plan.</p>
</details>
```

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-accordion-padding-block` | `12px` | The space above and below each title, and under the open content |
| `--ab-accordion-padding-inline` | `16px` | The space at the start and end of titles and content |
| `--ab-accordion-font-size` | `--ab-text-md` | The size of the text. The size classes set it |
| `--ab-accordion-radius` | `--ab-radius-control` | The corners |

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-accordion-item-depth`, `--ab-accordion-item-line` | Unset | The item: its shadow and line |

## Do and don't

| Do | Don't |
|---|---|
| Write titles people can scan, like "Shipping and returns". | Hide what everyone needs, such as a price or an error, inside a closed panel. |
| Give the items one `name` when only one should be open at a time. | Put an accordion inside another accordion. |
| Open the first item when most people will need it. | Fold up a few lines of text that fit on the screen anyway. |

## Accessibility

- The browser exposes disclosure semantics for `<details>` and `<summary>`. Focus the summary and press Enter or Space
  to toggle the section.
- A heading such as `<summary><h3>What is included?</h3></summary>` uses the summary’s text size.
- An inset focus ring stays visible where adjacent sections touch.

## Direction

The chevron is at the inline end. It points down and up, so it does not mirror.

## Standard and glass

The accordion is opaque in both appearances. Controls inside it can render their own glass surfaces.

## Limits

- Browsers that support `<details name>` keep one item in the named group open at a time. Other browsers allow several
  open items.
- Sections open and close immediately.
