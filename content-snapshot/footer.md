---
id: "footer"
route: "/docs/components/footer/"
title: "Footer"
description: "Use a footer for the band at the end of a page: who made the site, links to the rest of it in a few short columns, and the small print, such as the copyright and the privacy policy."
kind: "component"
category: "Components"
group: "Data display and layout"
order: 56
sourcePath: "docs/components/footer.md"
sourceRevision: "43900a482e3ccee70c63caa02ccfa5bdbeba914c"
frameworkVersion: "0.5.1"
releaseStatus: "stable"
componentId: "footer"
optional: true
---
# Footer

Use a footer for the band at the end of a page: who made the site, links to the rest of it in a few short columns,
and the small print, such as the copyright and the privacy policy.

**Any screen.** The columns sit beside the name when there is room and wrap under it on a phone, with no breakpoint to
set.

```html
<footer class="footer">
  <div class="footer-brand">
    <a href="/">Cove</a>
    <p>Shared notes for small teams.</p>
  </div>
  <nav class="footer-nav" aria-label="Footer">
    <div>
      <h2 class="footer-title">Product</h2>
      <ul>
        <li><a href="/features">Features</a></li>
        <li><a href="/pricing">Pricing</a></li>
      </ul>
    </div>
    <div>
      <h2 class="footer-title">Company</h2>
      <ul>
        <li><a href="/about">About</a></li>
        <li><a href="/jobs">Jobs</a></li>
      </ul>
    </div>
  </nav>
  <div class="footer-bottom">
    <small>© 2026 Cove</small>
    <ul>
      <li><a href="/privacy">Privacy</a></li>
      <li><a href="/terms">Terms</a></li>
    </ul>
  </div>
</footer>
```

[Try it in the playground](../../examples/documentation/playground.html?component=footer), with every size and
option, and its code for HTML, React, and Vue.

The [landing starter](../../examples/documentation/landing.html#footer) ends with a footer: its name, one row of links,
and a switch between Standard and Glass on the last line.

## Classes

Element: a `<footer>`. JavaScript: none.

| Class | Meaning |
|---|---|
| `footer` | Base class. A band with a line above it, in quieter text. Links in it are quiet until you point at them |
| `footer-brand` | A part: the name of the site, first, and a line about it. The name stands out |
| `footer-nav` | A part: the `<nav>` of links. Each `<div>` in it is a column; a `<ul>` straight inside it is one row of links |
| `footer-title` | A part: the heading of a column |
| `footer-bottom` | A part: the last line, across the whole width, with the copyright and the legal links |
| `footer-center` | Everything on one centered column, for a small site |
| `footer-xs`, `footer-sm`, `footer-md`, `footer-lg`, `footer-xl` | The size of the text and the room around it; `md` is the default |

Links with a class of their own, such as a [button](button.md) or a `link`, keep their own look.

## Two kinds of footer

- **Columns**, `footer`: a site with a few sections. The name sits at the start, and the columns of links fill the rest
  of the line. Keep to four or five columns with a handful of links each.
- **Centered**, `footer footer-center`: a small site or a single page. The name, one row of links, and the small print,
  each on its own line.

## How it moves

| Moment | What you see |
|---|---|
| You point at a link | It turns to the color of the text and gets an underline |
| Anything else | A footer doesn't move |

## Customize it

| Token | Default | What it changes |
|---|---|---|
| `--ab-footer-font-size` | `--ab-text-sm` | The size of the text |
| `--ab-footer-padding` | `--ab-gap-section` × 1.25 (40px) | The room above. The room below is a quarter more |
| `--ab-footer-gap` | `--ab-gap-section` (32px) | The space between the name, the columns, and the last line |
| `--ab-footer-link-gap` | `--ab-gap-related` (8px) | The space between links |
| `--ab-footer-column` | `9rem` | The least width of a column of links. A long link makes it wider |
| `--ab-footer-brand-basis` | `16rem` | How wide the name and its line want to be |
| `--ab-footer-brand-measure` | `24rem` | The widest the name and its line get |
| `--ab-footer-bg` | `transparent` | The fill of the band. `--ab-color-base-200` gives it a shade of its own |
| `--ab-footer-fg` | `--ab-color-muted` | The color of the text and the links |
| `--ab-footer-strong` | `--ab-color-base-content` | The color of the name, the headings, and a link you point at |
| `--ab-footer-border` | a hairline in `--ab-color-border` | The line above the footer and above its last line. `none` takes it away |

A footer with a shade of its own, across the whole page:

```css
.site-footer {
  --ab-footer-bg: var(--ab-color-base-200);
  --ab-footer-border: none;
  padding-inline: max(1rem, (100% - 72rem) / 2);
}
```

## Style slots

These are [Look Contract](../LOOK_CONTRACT.md) slots. Standard leaves them unset and draws its own look; a style
such as Clay or Skeuo sets them to draw its own.

| Token | Default | What it changes |
|---|---|---|
| `--ab-footer-bottom-depth` | Unset | The bottom: its shadow |
| `--ab-footer-depth` | Unset | The footer: its shadow |

## Do and don't

| Do | Don't |
|---|---|
| Keep the links people look for at the end of a page: help, contact, privacy, and terms. | Repeat every link of the site in the footer. |
| Give each column a short heading, such as Product or Company. | Leave a long column of links with no heading. |
| Name the nav, `aria-label="Footer"`, so it differs from the main navigation. | Use a second `<nav>` without a name. |

## Accessibility

- A `<footer>` that is not inside an `<article>`, `<section>`, or `<main>` is the page's content information landmark,
  so screen readers can jump to it. Keep one such footer on a page.
- Give the `footer-nav` a name with `aria-label`, so screen readers can tell it from the main navigation.
- Use real headings for `footer-title`, one level below the last heading of the page (often `<h2>`), and lists for the
  links, so screen readers say how many links a column holds.
- The quiet text keeps 4.5:1 against the page in both themes. A link you point at also gets an underline, so the change
  doesn't rest on color.

## Direction

Right to left, the name is on the right, the columns run to the left, and the small print starts on the right.

## Standard and glass

A footer looks the same in both appearances. It scrolls with the page, so it is part of the content, and glass is kept
for the bars and controls that float above it, as in iOS.

## Disabled

A footer has no disabled look. Leave out a link to a page people can't open.

## Unsupported

Colors, variants, and shapes. Set `--ab-footer-bg` for a band of its own color.

## Limits

- The columns wrap as a whole when there isn't room. A long column doesn't fold into a menu on a phone; for that, put
  each column in a `<details>` of your own.
- A footer doesn't stick to the bottom of a short page. Make the page a column with the main content set to grow, such
  as `body { display: flex; flex-direction: column; min-block-size: 100dvb }` and `main { flex: 1 }`.
