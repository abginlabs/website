---
id: "link"
route: "/docs/components/link/"
title: "Link"
description: "Use a link for navigation within a sentence or paragraph."
kind: "component"
category: "Components"
group: "Actions"
order: 6
sourcePath: "docs/components/link.md"
sourceRevision: "23792e7b4db4ccd6ee22dc3194f717eaf56fb970"
frameworkVersion: "0.1.0"
releaseStatus: "private development candidate"
componentId: "link"
optional: false
---
# Link

Use a link for navigation within a sentence or paragraph.

```html
<p>Read the <a class="link" href="/terms">terms</a>.</p>
```

Follow the [release summary link](../../examples/documentation/reading.html#link) to see inline navigation alongside ordinary text.

## Classes

Element: `<a>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `link` | Base class |
| `link-primary`, `link-secondary`, `link-accent`, `link-neutral`, `link-info`, `link-success`, `link-warning`, `link-error` | Semantic color |

The default color is primary.

## Accessibility

- The underline identifies a link independently of color and thickens on hover.
- The built-in themes blend link colors toward the text color to target 4.5:1 against their base colors.
- For actions use `<button class="btn btn-link">`.

## Direction

The underline and focus styles work the same way in LTR and RTL.

## Standard and glass

Links have no material of their own. The built-in glass text styles further adjust link colors on text-bearing surfaces.

## Unsupported

Sizes (a link has the size of its text), variants, and shapes.
