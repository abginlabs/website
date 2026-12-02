---
id: "accordion"
route: "/docs/components/accordion/"
title: "Accordion"
description: "Use an accordion to group related sections that readers can expand individually. Native <details> elements supply the disclosure behavior."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 15
sourcePath: "docs/components/accordion.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "accordion"
optional: false
---
# Accordion

Use an accordion to group related sections that readers can expand individually. Native `<details>` elements supply the
disclosure behavior.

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

Open the [release questions example](../../examples/documentation/reading.html#accordion). The two disclosures share a `name`, so opening one closes the other in browsers that support named groups.

## Classes

Element: `<details name> with <summary>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `accordion` | Base class |
| `accordion-item` | One section, a `<details>` element |
| `accordion-xs`, `accordion-sm`, `accordion-md`, `accordion-lg`, `accordion-xl` | Size; `md` is the default |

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
